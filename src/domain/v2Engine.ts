import { calculateGenericV1 } from './engine';
import type { FlowDirection, V1ScenarioPayload } from './types';
import type {
  ChildPayoutMode,
  DirectedTransfer,
  InformativeParentNetSummary,
  ParentPartyId,
  V2CalculationResult,
  V2ScenarioPayload,
} from './v2Types';

const BALANCED_EPSILON = 1e-9;

function normalizeZero(value: number): number {
  return Math.abs(value) < BALANCED_EPSILON ? 0 : value;
}

function makeTransfer(
  from: ParentPartyId,
  to: ParentPartyId | 'child_1',
  category: 'child' | 'spousal',
  annualAmount: number,
): DirectedTransfer {
  const safeAnnual = normalizeZero(annualAmount);
  return {
    from,
    to,
    category,
    annualAmount: safeAnnual,
    monthlyAmount: safeAnnual === 0 ? 0 : safeAnnual / 12,
  };
}

/**
 * Pure two-stage V2 calculation engine (per `specs/v2-ruleset-adapter.md` Section 4):
 * - Stage 1 (child support):
 *   - `'between_parents'`: identical to `generic_v1` (`parent_a <-> parent_b`).
 *   - `'direct_to_child'`: emits up to two independent transfers (`parent_a -> child_1`,
 *     `parent_b -> child_1`); care-share split is inactive.
 * - Stage 2 (optional spousal support):
 *   - Runs strictly separately on post-child income bases (`netAnnual - contribution`).
 *   - Never nets transfers addressed to `child_1` against `parent_a <-> parent_b` spousal support.
 */
export function calculateScenarioV2(payload: V2ScenarioPayload): V2CalculationResult {
  const payoutMode: ChildPayoutMode = payload.child.payoutMode ?? 'between_parents';

  // Reuse V1 calculation unchanged for Stage 1 math & bounds validation
  const v1Input: V1ScenarioPayload = {
    v: 1,
    modelId: 'generic_v1',
    year: payload.year,
    child: {
      id: payload.child.id,
      careShareA: payload.child.careShareA,
    },
    parents: {
      a: { ...payload.parents.a },
      b: { ...payload.parents.b },
    },
  };
  const v1 = calculateGenericV1(v1Input);

  // Stage 1: Child support
  const childTransfers: DirectedTransfer[] = [];
  let childDirection: FlowDirection | 'direct_to_child';
  let childDeltaA = 0;

  if (payoutMode === 'direct_to_child') {
    childDirection = 'direct_to_child';
    childDeltaA = 0;
    if (v1.contributionA >= BALANCED_EPSILON) {
      childTransfers.push(makeTransfer('parent_a', 'child_1', 'child', v1.contributionA));
    }
    if (v1.contributionB >= BALANCED_EPSILON) {
      childTransfers.push(makeTransfer('parent_b', 'child_1', 'child', v1.contributionB));
    }
  } else {
    childDirection = v1.direction;
    childDeltaA = v1.deltaA;
    if (v1.direction === 'a_to_b') {
      childTransfers.push(makeTransfer('parent_a', 'parent_b', 'child', v1.annualTransfer));
    } else if (v1.direction === 'b_to_a') {
      childTransfers.push(makeTransfer('parent_b', 'parent_a', 'child', v1.annualTransfer));
    }
  }

  // Stage 2: Optional spousal support (uses post-child income bases)
  const postChildBaseA = normalizeZero(Math.max(0, payload.parents.a.netAnnual - v1.contributionA));
  const postChildBaseB = normalizeZero(Math.max(0, payload.parents.b.netAnnual - v1.contributionB));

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
    ...childTransfers,
    ...(spousalTransfer ? [spousalTransfer] : []),
  ];

  // Strict netting rule: informative net summary ONLY when both claims run between parent_a <-> parent_b
  let parentNetSummary: InformativeParentNetSummary | null = null;
  if (payoutMode === 'between_parents' && spousalEnabled) {
    const signedChild = v1.deltaA; // >0: a->b, <0: b->a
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

  return {
    modelId: payload.modelId,
    payoutMode,
    childSupport: {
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
