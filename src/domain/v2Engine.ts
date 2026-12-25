import { calculateGenericV1 } from './engine';
import type { FlowDirection, V1ScenarioPayload } from './types';
import {
  getAllV2Children,
  type DirectedTransfer,
  type InformativeParentNetSummary,
  type ParentPartyId,
  type V2CalculationResult,
  type V2ChildCalculation,
  type V2ScenarioPayload,
} from './v2Types';

const BALANCED_EPSILON = 1e-9;

function normalizeZero(value: number): number {
  return Math.abs(value) < BALANCED_EPSILON ? 0 : value;
}

function makeTransfer(
  from: ParentPartyId,
  to: string,
  category: 'child' | 'spousal',
  annualAmount: number,
  childId?: string,
): DirectedTransfer {
  const safeAnnual = normalizeZero(annualAmount);
  const transfer: DirectedTransfer = {
    from,
    to,
    category,
    annualAmount: safeAnnual,
    monthlyAmount: safeAnnual === 0 ? 0 : safeAnnual / 12,
  };
  if (childId !== undefined) {
    transfer.childId = childId;
  }
  return transfer;
}

/**
 * Pure two-stage V2 calculation engine supporting 1..N children (`child_1..N`):
 * - Stage 1 (child support):
 *   - Per child, reuses `calculateGenericV1` unchanged.
 *   - `'between_parents'` children aggregate into a single `parent_a <-> parent_b` transfer.
 *   - `'direct_to_child'` children emit separate transfers (`parent_a -> child.id`,
 *     `parent_b -> child.id`) and ignore `careShareA`.
 * - Stage 2 (optional spousal support):
 *   - Uses post-child income bases (`netAnnual - sum(all child contributions)`).
 *   - Strictly separated; NEVER nets transfers addressed to `child_k` against spousal support.
 */
export function calculateScenarioV2(payload: V2ScenarioPayload): V2CalculationResult {
  const allChildren = getAllV2Children(payload);
  const perChild: V2ChildCalculation[] = [];
  const directChildTransfers: DirectedTransfer[] = [];

  let totalContributionA = 0;
  let totalContributionB = 0;
  let totalDemand = 0;
  let betweenParentsDeltaA = 0;
  let hasBetweenParents = false;
  let hasDirect = false;

  for (const child of allChildren) {
    const v1Input: V1ScenarioPayload = {
      v: 1,
      modelId: 'generic_v1',
      year: payload.year,
      child: {
        id: child.id,
        careShareA: child.careShareA,
      },
      parents: {
        a: { netAnnual: payload.parents.a.netAnnual, pct: child.pctA },
        b: { netAnnual: payload.parents.b.netAnnual, pct: child.pctB },
      },
    };
    const v1 = calculateGenericV1(v1Input);

    totalContributionA += v1.contributionA;
    totalContributionB += v1.contributionB;
    totalDemand += v1.totalDemand;

    const childTransfers: DirectedTransfer[] = [];
    let childDirection: FlowDirection | 'direct_to_child';
    let childDeltaA = 0;

    if (child.payoutMode === 'direct_to_child') {
      hasDirect = true;
      childDirection = 'direct_to_child';
      childDeltaA = 0;
      if (v1.contributionA >= BALANCED_EPSILON) {
        const tA = makeTransfer('parent_a', child.id, 'child', v1.contributionA, child.id);
        childTransfers.push(tA);
        directChildTransfers.push(tA);
      }
      if (v1.contributionB >= BALANCED_EPSILON) {
        const tB = makeTransfer('parent_b', child.id, 'child', v1.contributionB, child.id);
        childTransfers.push(tB);
        directChildTransfers.push(tB);
      }
    } else {
      hasBetweenParents = true;
      childDirection = v1.direction;
      childDeltaA = v1.deltaA;
      betweenParentsDeltaA += v1.deltaA;
      if (v1.direction === 'a_to_b') {
        childTransfers.push(makeTransfer('parent_a', 'parent_b', 'child', v1.annualTransfer, child.id));
      } else if (v1.direction === 'b_to_a') {
        childTransfers.push(makeTransfer('parent_b', 'parent_a', 'child', v1.annualTransfer, child.id));
      }
    }

    perChild.push({
      childId: child.id,
      ...(child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
      payoutMode: child.payoutMode,
      pctA: child.pctA,
      pctB: child.pctB,
      contributionA: v1.contributionA,
      contributionB: v1.contributionB,
      totalDemand: v1.totalDemand,
      careShareA: v1.careShareA,
      careShareB: v1.careShareB,
      expectedByCareA: v1.expectedByCareA,
      expectedByCareB: v1.expectedByCareB,
      deltaA: childDeltaA,
      direction: childDirection,
      transfers: childTransfers,
    });
  }

  totalContributionA = normalizeZero(totalContributionA);
  totalContributionB = normalizeZero(totalContributionB);
  totalDemand = normalizeZero(totalDemand);
  betweenParentsDeltaA = normalizeZero(betweenParentsDeltaA);

  let betweenParentsTransfer: DirectedTransfer | null = null;
  if (hasBetweenParents && Math.abs(betweenParentsDeltaA) >= BALANCED_EPSILON) {
    betweenParentsTransfer = makeTransfer(
      betweenParentsDeltaA > 0 ? 'parent_a' : 'parent_b',
      betweenParentsDeltaA > 0 ? 'parent_b' : 'parent_a',
      'child',
      Math.abs(betweenParentsDeltaA),
    );
  }

  let aggregateDirection: FlowDirection | 'direct_to_child' | 'mixed';
  if (hasBetweenParents && hasDirect) {
    aggregateDirection = 'mixed';
  } else if (hasDirect) {
    aggregateDirection = 'direct_to_child';
  } else if (Math.abs(betweenParentsDeltaA) < BALANCED_EPSILON) {
    aggregateDirection = 'balanced';
  } else {
    aggregateDirection = betweenParentsDeltaA > 0 ? 'a_to_b' : 'b_to_a';
  }

  const childTransfersAll: DirectedTransfer[] = [
    ...(betweenParentsTransfer ? [betweenParentsTransfer] : []),
    ...directChildTransfers,
  ];

  // For single-child compatibility, expose child_1 expectedByCare values
  const primary = perChild[0];
  const expectedByCareA =
    perChild.length === 1
      ? primary.expectedByCareA
      : normalizeZero(perChild.reduce((sum, c) => sum + (c.payoutMode === 'between_parents' ? c.expectedByCareA : 0), 0));
  const expectedByCareB =
    perChild.length === 1
      ? primary.expectedByCareB
      : normalizeZero(perChild.reduce((sum, c) => sum + (c.payoutMode === 'between_parents' ? c.expectedByCareB : 0), 0));

  // Stage 2: Optional spousal support (uses post-child income bases across ALL children)
  const postChildBaseA = normalizeZero(Math.max(0, payload.parents.a.netAnnual - totalContributionA));
  const postChildBaseB = normalizeZero(Math.max(0, payload.parents.b.netAnnual - totalContributionB));

  let spousalTransfer: DirectedTransfer | null = null;
  let spousalDirection: FlowDirection = 'balanced';
  const spousalInput = payload.spousal;
  const spousalEnabled = Boolean(spousalInput?.enabled);

  if (spousalEnabled && spousalInput) {
    if (spousalInput.mode === 'manual') {
      const amount = spousalInput.manualAnnual ?? 0;
      if (!Number.isFinite(amount) || amount < 0) {
        throw new RangeError(`spousal.manualAnnual must be a finite number >= 0, received ${amount}.`);
      }
      const payer: ParentPartyId = spousalInput.manualPayer ?? 'parent_a';
      const receiver: ParentPartyId = payer === 'parent_a' ? 'parent_b' : 'parent_a';
      if (amount >= BALANCED_EPSILON) {
        spousalTransfer = makeTransfer(payer, receiver, 'spousal', amount);
        spousalDirection = payer === 'parent_a' ? 'a_to_b' : 'b_to_a';
      }
    } else {
      const pct = spousalInput.diffPct ?? 0;
      if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
        throw new RangeError(`spousal.diffPct must be a finite number in [0, 100], received ${pct}.`);
      }
      const diff = postChildBaseA - postChildBaseB;
      const annual = Math.abs(diff) * (pct / 100);
      if (annual >= BALANCED_EPSILON) {
        const payer: ParentPartyId = diff > 0 ? 'parent_a' : 'parent_b';
        const receiver: ParentPartyId = payer === 'parent_a' ? 'parent_b' : 'parent_a';
        spousalTransfer = makeTransfer(payer, receiver, 'spousal', annual);
        spousalDirection = payer === 'parent_a' ? 'a_to_b' : 'b_to_a';
      }
    }
  }

  const allTransfers: DirectedTransfer[] = [
    ...childTransfersAll,
    ...(spousalTransfer ? [spousalTransfer] : []),
  ];

  // Strict netting rule: informative summary covers parent_a <-> parent_b claims ONLY
  let parentNetSummary: InformativeParentNetSummary | null = null;
  if (hasBetweenParents && spousalEnabled) {
    const signedChild = betweenParentsDeltaA; // >0: a->b, <0: b->a
    const signedSpousal = spousalTransfer
      ? spousalTransfer.from === 'parent_a'
        ? spousalTransfer.annualAmount
        : -spousalTransfer.annualAmount
      : 0;
    const signedTotal = signedChild + signedSpousal;
    if (Math.abs(signedTotal) < BALANCED_EPSILON) {
      parentNetSummary = {
        direction: 'balanced',
        annualNet: 0,
        monthlyNet: 0,
        informativeOnly: true,
      };
    } else {
      const absNet = Math.abs(signedTotal);
      parentNetSummary = {
        direction: signedTotal > 0 ? 'a_to_b' : 'b_to_a',
        annualNet: absNet,
        monthlyNet: absNet / 12,
        informativeOnly: true,
      };
    }
  }

  const topPayoutMode = hasDirect && !hasBetweenParents ? 'direct_to_child' : 'between_parents';

  return {
    modelId: payload.modelId,
    payoutMode: topPayoutMode,
    childSupport: {
      contributionA: totalContributionA,
      contributionB: totalContributionB,
      totalDemand,
      careShareA: primary.careShareA,
      careShareB: primary.careShareB,
      expectedByCareA,
      expectedByCareB,
      deltaA: betweenParentsDeltaA,
      direction: aggregateDirection,
      transfers: childTransfersAll,
      perChild,
      betweenParentsTransfer,
      directChildTransfers,
    },
    spousalSupport: {
      enabled: spousalEnabled,
      ...(spousalEnabled && spousalInput ? { mode: spousalInput.mode } : {}),
      postChildBaseA,
      postChildBaseB,
      direction: spousalDirection,
      transfer: spousalTransfer,
    },
    transfers: allTransfers,
    parentNetSummary,
  };
}
