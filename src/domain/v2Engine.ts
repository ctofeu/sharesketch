import type { FlowDirection } from './types';
import {
  getAllV2Children,
  getAllV2Parents,
  getAllV2Spousals,
  type DirectedTransfer,
  type InformativeParentNetSummary,
  type ParentPartyId,
  type V2CalculationResult,
  type V2ChildCalculation,
  type V2ChildParentBreakdown,
  type V2ParentTotals,
  type V2ScenarioPayload,
  type V2SpousalClaimResult,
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
 * Deterministically settles multi-parent delta balances (`sum(deltas) === 0`)
 * into at most `|P| - 1` directed transfers (positive delta pays negative delta).
 */
export function settleParentDeltas(
  deltas: Readonly<Record<string, number>>,
  childId?: string,
): DirectedTransfer[] {
  const payers = Object.entries(deltas)
    .filter(([, d]) => d >= BALANCED_EPSILON)
    .map(([id, amount]) => ({ id, remaining: amount }))
    .sort((a, b) => b.remaining - a.remaining || a.id.localeCompare(b.id));

  const receivers = Object.entries(deltas)
    .filter(([, d]) => d <= -BALANCED_EPSILON)
    .map(([id, amount]) => ({ id, remaining: -amount }))
    .sort((a, b) => b.remaining - a.remaining || a.id.localeCompare(b.id));

  const transfers: DirectedTransfer[] = [];
  let p = 0;
  let r = 0;

  while (p < payers.length && r < receivers.length) {
    const amount = Math.min(payers[p].remaining, receivers[r].remaining);
    if (amount >= BALANCED_EPSILON) {
      transfers.push(makeTransfer(payers[p].id, receivers[r].id, 'child', amount, childId));
    }
    payers[p].remaining -= amount;
    receivers[r].remaining -= amount;
    if (payers[p].remaining < BALANCED_EPSILON) p++;
    if (receivers[r].remaining < BALANCED_EPSILON) r++;
  }

  return transfers;
}

function pairKey(id1: string, id2: string): string {
  return id1 < id2 ? `${id1}|${id2}` : `${id2}|${id1}`;
}

/**
 * Pure two-stage V2 calculation engine supporting 1..N children AND 2..N parents:
 * - Patchwork: each child specifies its own participating parent subset (`parentShares`).
 *   Inter-parent netting is strictly pairwise (never merges `A<->B` with `A<->C`).
 * - 3+ Co-Parenting: generalizes `delta_p = contribution_p - totalDemand * careShare_p`
 *   and settles minimally via `settleParentDeltas`.
 * - Direct-to-child: emits one transfer per participating parent directly to `child.id`.
 * - Optional spousal support: runs on post-child bases (`netAnnual - sum(all child contributions)`);
 *   NEVER nets transfers addressed to `child_k` against spousal support.
 */
export function calculateScenarioV2(payload: V2ScenarioPayload): V2CalculationResult {
  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const totalContribByParent: Record<string, number> = {};
  const childCountByParent: Record<string, number> = {};
  for (const p of allParents) {
    totalContribByParent[p.id] = 0;
    childCountByParent[p.id] = 0;
  }

  const allChildren = getAllV2Children(payload);
  const perChild: V2ChildCalculation[] = [];
  const directChildTransfers: DirectedTransfer[] = [];
  const pairSignedFlows = new Map<string, { low: string; high: string; signed: number }>();

  let totalDemand = 0;
  let hasBetweenParents = false;
  let hasDirect = false;
  let hasNonStandardParents = false;

  const addPairFlow = (from: string, to: string, amount: number) => {
    const key = pairKey(from, to);
    const [low, high] = from < to ? [from, to] : [to, from];
    const existing = pairSignedFlows.get(key) ?? { low, high, signed: 0 };
    // Positive = low -> high, negative = high -> low
    existing.signed += from === low ? amount : -amount;
    pairSignedFlows.set(key, existing);
  };

  for (const child of allChildren) {
    const isStandardAB =
      child.parentIds.length === 2 &&
      child.parentIds.includes('parent_a') &&
      child.parentIds.includes('parent_b');

    if (!isStandardAB) hasNonStandardParents = true;

    const parentBreakdown: Record<string, V2ChildParentBreakdown> = {};
    const childTransfers: DirectedTransfer[] = [];
    let childDirection: FlowDirection | 'direct_to_child' | 'multi_parent';
    let childDeltaA = 0;
    let childTotalDemand = 0;
    let childContribA = 0;
    let childContribB = 0;
    let childExpA = 0;
    let childExpB = 0;
    let childCareA = child.parentShares.parent_a ?? 0;
    let childCareB = child.parentShares.parent_b ?? 0;

    if (isStandardAB) {
      const pctA = child.parentPcts.parent_a ?? payload.parents.a.pct;
      const pctB = child.parentPcts.parent_b ?? payload.parents.b.pct;
      const netA = payload.parents.a.netAnnual;
      const netB = payload.parents.b.netAnnual;
      const rawCareA = child.parentShares.parent_a ?? child.careShareA;
      const careA = normalizeZero(rawCareA);
      const careB = normalizeZero(1 - rawCareA);
      const contributionA = normalizeZero(netA * (pctA / 100));
      const contributionB = normalizeZero(netB * (pctB / 100));
      const totalDemand = normalizeZero(contributionA + contributionB);
      const expectedByCareA = normalizeZero(totalDemand * rawCareA);
      const expectedByCareB = normalizeZero(totalDemand * careB);
      const rawDeltaA = contributionA - expectedByCareA;
      const deltaA = Math.abs(rawDeltaA) < BALANCED_EPSILON ? 0 : rawDeltaA;
      const annualTransfer = Math.abs(deltaA);
      const direction: FlowDirection =
        deltaA === 0 ? 'balanced' : deltaA > 0 ? 'a_to_b' : 'b_to_a';
      const v1 = {
        contributionA,
        contributionB,
        totalDemand,
        careShareA: careA,
        careShareB: careB,
        expectedByCareA,
        expectedByCareB,
        deltaA,
        direction,
        annualTransfer,
      };
      const v1Input = { parents: { a: { pct: pctA }, b: { pct: pctB } } };

      childContribA = v1.contributionA;
      childContribB = v1.contributionB;
      childTotalDemand = v1.totalDemand;
      childExpA = v1.expectedByCareA;
      childExpB = v1.expectedByCareB;
      childCareA = v1.careShareA;
      childCareB = v1.careShareB;

      totalContribByParent.parent_a += v1.contributionA;
      totalContribByParent.parent_b += v1.contributionB;
      childCountByParent.parent_a += 1;
      childCountByParent.parent_b += 1;

      parentBreakdown.parent_a = {
        pct: v1Input.parents.a.pct,
        contribution: v1.contributionA,
        careShare: v1.careShareA,
        expectedByCare: v1.expectedByCareA,
        delta: child.payoutMode === 'direct_to_child' ? 0 : v1.deltaA,
      };
      parentBreakdown.parent_b = {
        pct: v1Input.parents.b.pct,
        contribution: v1.contributionB,
        careShare: v1.careShareB,
        expectedByCare: v1.expectedByCareB,
        delta: child.payoutMode === 'direct_to_child' ? 0 : normalizeZero(-v1.deltaA),
      };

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
        if (v1.direction === 'a_to_b') {
          const t = makeTransfer('parent_a', 'parent_b', 'child', v1.annualTransfer, child.id);
          childTransfers.push(t);
          addPairFlow('parent_a', 'parent_b', v1.annualTransfer);
        } else if (v1.direction === 'b_to_a') {
          const t = makeTransfer('parent_b', 'parent_a', 'child', v1.annualTransfer, child.id);
          childTransfers.push(t);
          addPairFlow('parent_b', 'parent_a', v1.annualTransfer);
        }
      }
    } else {
      // Multi-parent (3+ co-parenting) or patchwork 2-parent subset (e.g. parent_a + parent_c)
      const contribs: Record<string, number> = {};
      for (const pid of child.parentIds) {
        const parent = parentMap.get(pid);
        const net = parent?.netAnnual ?? 0;
        const pct = child.parentPcts[pid] ?? parent?.pct ?? 0;
        if (!Number.isFinite(net) || net < 0) {
          throw new RangeError(`${pid}.netAnnual must be a finite number >= 0.`);
        }
        if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
          throw new RangeError(`${pid}.pct must be a finite number in [0, 100].`);
        }
        const c = normalizeZero(net * (pct / 100));
        contribs[pid] = c;
        childTotalDemand += c;
        totalContribByParent[pid] = (totalContribByParent[pid] ?? 0) + c;
        childCountByParent[pid] = (childCountByParent[pid] ?? 0) + 1;
      }
      childTotalDemand = normalizeZero(childTotalDemand);
      childContribA = contribs.parent_a ?? 0;
      childContribB = contribs.parent_b ?? 0;

      const deltas: Record<string, number> = {};
      for (const pid of child.parentIds) {
        const share = child.parentShares[pid] ?? 0;
        const exp = normalizeZero(childTotalDemand * share);
        const delta = child.payoutMode === 'direct_to_child' ? 0 : normalizeZero(contribs[pid] - exp);
        deltas[pid] = delta;
        parentBreakdown[pid] = {
          pct: child.parentPcts[pid] ?? parentMap.get(pid)?.pct ?? 0,
          contribution: contribs[pid],
          careShare: share,
          expectedByCare: exp,
          delta,
        };
      }
      childExpA = parentBreakdown.parent_a?.expectedByCare ?? 0;
      childExpB = parentBreakdown.parent_b?.expectedByCare ?? 0;
      childDeltaA = parentBreakdown.parent_a?.delta ?? 0;

      if (child.payoutMode === 'direct_to_child') {
        hasDirect = true;
        childDirection = 'direct_to_child';
        for (const pid of child.parentIds) {
          if (contribs[pid] >= BALANCED_EPSILON) {
            const t = makeTransfer(pid, child.id, 'child', contribs[pid], child.id);
            childTransfers.push(t);
            directChildTransfers.push(t);
          }
        }
      } else {
        hasBetweenParents = true;
        const settled = settleParentDeltas(deltas, child.id);
        for (const t of settled) {
          childTransfers.push(t);
          addPairFlow(t.from, t.to, t.annualAmount);
        }
        childDirection = child.parentIds.length > 2 ? 'multi_parent' : settled.length === 0 ? 'balanced' : 'multi_parent';
      }
    }

    totalDemand += childTotalDemand;
    perChild.push({
      childId: child.id,
      ...(child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
      payoutMode: child.payoutMode,
      pctA: child.pctA,
      pctB: child.pctB,
      contributionA: childContribA,
      contributionB: childContribB,
      totalDemand: childTotalDemand,
      careShareA: childCareA,
      careShareB: childCareB,
      expectedByCareA: childExpA,
      expectedByCareB: childExpB,
      deltaA: childDeltaA,
      direction: childDirection,
      transfers: childTransfers,
      parentBreakdown,
    });
  }

  totalDemand = normalizeZero(totalDemand);

  // Pairwise-netted inter-parent transfers (preserves patchwork separation!)
  const interParentTransfers: DirectedTransfer[] = [];
  for (const [, entry] of [...pairSignedFlows.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (Math.abs(entry.signed) >= BALANCED_EPSILON) {
      const from = entry.signed > 0 ? entry.low : entry.high;
      const to = entry.signed > 0 ? entry.high : entry.low;
      interParentTransfers.push(makeTransfer(from, to, 'child', Math.abs(entry.signed)));
    }
  }

  const childTransfersAll: DirectedTransfer[] = [
    ...interParentTransfers,
    ...directChildTransfers,
  ];

  const cashOutByParent: Record<string, number> = {};
  const cashInByParent: Record<string, number> = {};
  for (const p of allParents) {
    cashOutByParent[p.id] = 0;
    cashInByParent[p.id] = 0;
  }
  for (const t of childTransfersAll) {
    if (t.from in cashOutByParent) {
      cashOutByParent[t.from] += t.annualAmount;
    }
    if (parentMap.has(t.to)) {
      cashInByParent[t.to] = (cashInByParent[t.to] ?? 0) + t.annualAmount;
    }
  }

  // Build parentTotals across all parents
  const parentTotals: Record<string, V2ParentTotals> = {};
  for (const p of allParents) {
    const contrib = normalizeZero(totalContribByParent[p.id] ?? 0);
    const totalCashOutgoing = normalizeZero(cashOutByParent[p.id] ?? 0);
    const totalCashIncoming = normalizeZero(cashInByParent[p.id] ?? 0);
    parentTotals[p.id] = {
      netAnnual: p.netAnnual,
      totalChildContribution: contrib,
      postChildBase: normalizeZero(Math.max(0, p.netAnnual - contrib)),
      childCount: childCountByParent[p.id] ?? 0,
      totalCashOutgoing,
      totalCashIncoming,
      netCashFlow: normalizeZero(totalCashIncoming - totalCashOutgoing),
    };
  }

  const totalContributionA = parentTotals.parent_a.totalChildContribution;
  const totalContributionB = parentTotals.parent_b.totalChildContribution;

  const abPair = pairSignedFlows.get(pairKey('parent_a', 'parent_b'));
  const betweenParentsDeltaA = abPair ? normalizeZero(abPair.signed) : 0; // parent_a < parent_b -> positive is a->b
  const betweenParentsTransfer =
    interParentTransfers.find(
      (t) =>
        (t.from === 'parent_a' && t.to === 'parent_b') ||
        (t.from === 'parent_b' && t.to === 'parent_a'),
    ) ?? null;

  let aggregateDirection: FlowDirection | 'direct_to_child' | 'mixed' | 'multi_parent';
  if (hasBetweenParents && hasDirect) {
    aggregateDirection = 'mixed';
  } else if (hasDirect) {
    aggregateDirection = 'direct_to_child';
  } else if (hasNonStandardParents) {
    aggregateDirection = interParentTransfers.length === 0 ? 'balanced' : 'multi_parent';
  } else if (Math.abs(betweenParentsDeltaA) < BALANCED_EPSILON) {
    aggregateDirection = 'balanced';
  } else {
    aggregateDirection = betweenParentsDeltaA > 0 ? 'a_to_b' : 'b_to_a';
  }

  const primary = perChild[0];
  const expectedByCareA =
    perChild.length === 1
      ? primary.expectedByCareA
      : normalizeZero(
          perChild.reduce(
            (sum, c) => sum + (c.payoutMode === 'between_parents' ? c.expectedByCareA : 0),
            0,
          ),
        );
  const expectedByCareB =
    perChild.length === 1
      ? primary.expectedByCareB
      : normalizeZero(
          perChild.reduce(
            (sum, c) => sum + (c.payoutMode === 'between_parents' ? c.expectedByCareB : 0),
            0,
          ),
        );

  // Stage 2: Optional spousal support (0..N claims, each using post-child bases across ALL children)
  const allSpousals = getAllV2Spousals(payload);
  const spousalClaims: V2SpousalClaimResult[] = [];
  const spousalTransfers: DirectedTransfer[] = [];

  for (const sp of allSpousals) {
    const [sFirst, sSecond] = sp.spouseIds;
    const baseFirst = parentTotals[sFirst]?.postChildBase ?? 0;
    const baseSecond = parentTotals[sSecond]?.postChildBase ?? 0;

    let transfer: DirectedTransfer | null = null;
    let direction: FlowDirection = 'balanced';

    if (sp.mode === 'manual') {
      const amount = sp.manualAnnual ?? 0;
      if (!Number.isFinite(amount) || amount < 0) {
        throw new RangeError(`spousal.manualAnnual must be a finite number >= 0, received ${amount}.`);
      }
      const payer = sp.manualPayer === sSecond ? sSecond : sFirst;
      const receiver = payer === sFirst ? sSecond : sFirst;
      if (amount >= BALANCED_EPSILON) {
        transfer = makeTransfer(payer, receiver, 'spousal', amount);
        direction = payer === sFirst ? 'a_to_b' : 'b_to_a';
        spousalTransfers.push(transfer);
      }
    } else {
      const pct = sp.diffPct ?? 0;
      if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
        throw new RangeError(`spousal.diffPct must be a finite number in [0, 100], received ${pct}.`);
      }
      const diff = baseFirst - baseSecond;
      const annual = Math.abs(diff) * (pct / 100);
      if (annual >= BALANCED_EPSILON) {
        const payer = diff > 0 ? sFirst : sSecond;
        const receiver = payer === sFirst ? sSecond : sFirst;
        transfer = makeTransfer(payer, receiver, 'spousal', annual);
        direction = payer === sFirst ? 'a_to_b' : 'b_to_a';
        spousalTransfers.push(transfer);
      }
    }

    spousalClaims.push({
      id: sp.id,
      mode: sp.mode,
      spouseIds: sp.spouseIds,
      postChildBaseA: baseFirst,
      postChildBaseB: baseSecond,
      direction,
      transfer,
    });
  }

  const allTransfers: DirectedTransfer[] = [
    ...childTransfersAll,
    ...spousalTransfers,
  ];

  // Informative summaries grouped strictly per distinct spouse pair that also shares a between_parents child
  const spousalByPair = new Map<
    string,
    { pair: [string, string]; signedSpousal: number }
  >();
  for (const claim of spousalClaims) {
    const [sFirst, sSecond] = claim.spouseIds;
    const key = pairKey(sFirst, sSecond);
    const existing = spousalByPair.get(key) ?? {
      pair: [sFirst, sSecond],
      signedSpousal: 0,
    };
    if (claim.transfer) {
      existing.signedSpousal +=
        claim.transfer.from === existing.pair[0]
          ? claim.transfer.annualAmount
          : -claim.transfer.annualAmount;
    }
    spousalByPair.set(key, existing);
  }

  const parentNetSummaries: InformativeParentNetSummary[] = [];
  for (const [key, entry] of [...spousalByPair.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const [sFirst, sSecond] = entry.pair;
    const hasSpousePairChildClaim = perChild.some(
      (c) =>
        c.payoutMode === 'between_parents' &&
        c.parentBreakdown[sFirst] !== undefined &&
        c.parentBreakdown[sSecond] !== undefined,
    );
    if (!hasSpousePairChildClaim) continue;

    const pairEntry = pairSignedFlows.get(key);
    const signedChild = pairEntry
      ? normalizeZero(pairEntry.low === sFirst ? pairEntry.signed : -pairEntry.signed)
      : 0;
    const signedTotal = signedChild + entry.signedSpousal;
    const isStandardPair = sFirst === 'parent_a' && sSecond === 'parent_b';

    if (Math.abs(signedTotal) < BALANCED_EPSILON) {
      parentNetSummaries.push({
        direction: 'balanced',
        annualNet: 0,
        monthlyNet: 0,
        informativeOnly: true,
        ...(!isStandardPair ? { pairIds: [sFirst, sSecond] } : {}),
      });
    } else {
      const absNet = Math.abs(signedTotal);
      parentNetSummaries.push({
        direction: signedTotal > 0 ? 'a_to_b' : 'b_to_a',
        annualNet: absNet,
        monthlyNet: absNet / 12,
        informativeOnly: true,
        ...(!isStandardPair ? { pairIds: [sFirst, sSecond] } : {}),
      });
    }
  }

  const firstSpousal = spousalClaims[0];
  const spousalEnabled = spousalClaims.length > 0;
  const topPayoutMode = hasDirect && !hasBetweenParents ? 'direct_to_child' : 'between_parents';

  return {
    modelId: payload.modelId,
    payoutMode: topPayoutMode,
    parentTotals,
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
      interParentTransfers,
      directChildTransfers,
    },
    spousalSupport: {
      enabled: spousalEnabled,
      ...(firstSpousal ? { mode: firstSpousal.mode } : {}),
      spouseIds: firstSpousal ? firstSpousal.spouseIds : ['parent_a', 'parent_b'],
      postChildBaseA: firstSpousal ? firstSpousal.postChildBaseA : parentTotals.parent_a.postChildBase,
      postChildBaseB: firstSpousal ? firstSpousal.postChildBaseB : parentTotals.parent_b.postChildBase,
      direction: firstSpousal ? firstSpousal.direction : 'balanced',
      transfer: firstSpousal ? firstSpousal.transfer : null,
      claims: spousalClaims,
      transfers: spousalTransfers,
    },
    transfers: allTransfers,
    parentNetSummary: parentNetSummaries[0] ?? null,
    parentNetSummaries,
  };
}
