import { parseBirthDate } from '../birthDate';
import type { AgeBracket, FlowDirection } from '../types';
import { settleParentDeltas } from '../v2Engine';
import {
  getAllV2Spousals,
  type CurrencyCode,
  type DirectedTransfer,
  type InformativeParentNetSummary,
  type NormalizedV2Child,
  type SpousalSketchCode,
  type V2ChildCalculation,
  type V2ChildParentBreakdown,
  type V2ExtraParent,
  type V2ParentTotals,
  type V2ScenarioPayload,
  type V2SpousalClaimResult,
} from '../v2Types';
import type { RulesetModelId, RulesetShortfallInfo, RulesetTraceStep, RulesetWarning } from '../rulesetAdapter';

export const RULESET_EPSILON = 1e-9;

export function normZero(value: number): number {
  return Math.abs(value) < RULESET_EPSILON || Object.is(value, -0) ? 0 : value;
}

export function makeDirectedTransfer(
  from: string,
  to: string,
  category: 'child' | 'spousal',
  annualAmount: number,
  childId?: string,
): DirectedTransfer {
  const safeAnnual = normZero(Math.max(0, annualAmount));
  const out: DirectedTransfer = {
    from,
    to,
    category,
    annualAmount: safeAnnual,
    monthlyAmount: safeAnnual === 0 ? 0 : safeAnnual / 12,
  };
  if (childId !== undefined) out.childId = childId;
  return out;
}

export function pairKey(id1: string, id2: string): string {
  return id1 < id2 ? `${id1}|${id2}` : `${id2}|${id1}`;
}

export interface AgeSegment<T extends string> {
  tier: T;
  age: number;
  weight: number; // fraction of reference year (summing to 1)
}

export interface ResolvedChildAge<T extends string> {
  segments: AgeSegment<T>[];
  representativeAge: number;
  coarseMapping: boolean;
  midYearTransition: boolean;
  switchMonth?: number;
}

export function resolveChildAgeSegments<T extends string>(
  child: NormalizedV2Child,
  referenceYear: number,
  classifyAge: (age: number) => T,
  fallbackFromBracket: (bracket: AgeBracket | undefined) => { tier: T; age: number; coarse: boolean },
): ResolvedChildAge<T> {
  if (child.birth) {
    const parsed = parseBirthDate(child.birth);
    if (parsed) {
      const ageEnd = Math.max(0, referenceYear - parsed.year);
      const ageStart = parsed.month !== undefined && parsed.month > 1 ? Math.max(0, ageEnd - 1) : ageEnd;
      const tierStart = classifyAge(ageStart);
      const tierEnd = classifyAge(ageEnd);
      if (tierStart !== tierEnd && parsed.month !== undefined) {
        const before = (parsed.month - 1) / 12;
        const after = (13 - parsed.month) / 12;
        return {
          segments: [
            { tier: tierStart, age: ageStart, weight: before },
            { tier: tierEnd, age: ageEnd, weight: after },
          ],
          representativeAge: ageEnd,
          coarseMapping: false,
          midYearTransition: true,
          switchMonth: parsed.month,
        };
      }
      return {
        segments: [{ tier: tierEnd, age: ageEnd, weight: 1 }],
        representativeAge: ageEnd,
        coarseMapping: false,
        midYearTransition: false,
      };
    }
  }

  const fb = fallbackFromBracket(child.ageBracket);
  return {
    segments: [{ tier: fb.tier, age: fb.age, weight: 1 }],
    representativeAge: fb.age,
    coarseMapping: fb.coarse,
    midYearTransition: false,
  };
}

export function computeMultiParentFallbackChild(
  child: NormalizedV2Child,
  parentMap: ReadonlyMap<string, V2ExtraParent>,
): V2ChildCalculation {
  const contribs: Record<string, number> = {};
  let totalDemand = 0;
  for (const pid of child.parentIds) {
    const parent = parentMap.get(pid);
    const net = parent?.netAnnual ?? 0;
    const pct = child.parentPcts[pid] ?? parent?.pct ?? 0;
    const c = normZero(net * (pct / 100));
    contribs[pid] = c;
    totalDemand += c;
  }
  totalDemand = normZero(totalDemand);

  const parentBreakdown: Record<string, V2ChildParentBreakdown> = {};
  const deltas: Record<string, number> = {};
  for (const pid of child.parentIds) {
    const share = child.parentShares[pid] ?? 0;
    const exp = normZero(totalDemand * share);
    const delta = child.payoutMode === 'direct_to_child' ? 0 : normZero(contribs[pid] - exp);
    deltas[pid] = delta;
    parentBreakdown[pid] = {
      pct: child.parentPcts[pid] ?? parentMap.get(pid)?.pct ?? 0,
      contribution: contribs[pid],
      careShare: share,
      expectedByCare: exp,
      delta,
    };
  }

  const transfers =
    child.payoutMode === 'direct_to_child'
      ? child.parentIds
          .filter((pid) => contribs[pid] >= RULESET_EPSILON)
          .map((pid) => makeDirectedTransfer(pid, child.id, 'child', contribs[pid], child.id))
      : settleParentDeltas(deltas, child.id);

  return {
    childId: child.id,
    ...(child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
    payoutMode: child.payoutMode,
    pctA: child.pctA,
    pctB: child.pctB,
    contributionA: contribs.parent_a ?? 0,
    contributionB: contribs.parent_b ?? 0,
    totalDemand,
    careShareA: child.parentShares.parent_a ?? 0,
    careShareB: child.parentShares.parent_b ?? 0,
    expectedByCareA: parentBreakdown.parent_a?.expectedByCare ?? 0,
    expectedByCareB: parentBreakdown.parent_b?.expectedByCare ?? 0,
    deltaA: parentBreakdown.parent_a?.delta ?? 0,
    direction: child.payoutMode === 'direct_to_child' ? 'direct_to_child' : 'multi_parent',
    transfers,
    parentBreakdown,
  };
}

export interface AssembleRulesetInput {
  modelId: RulesetModelId;
  currency: CurrencyCode;
  payload: V2ScenarioPayload;
  allParents: readonly V2ExtraParent[];
  perChild: readonly V2ChildCalculation[];
  childCountByParent: Readonly<Record<string, number>>;
  contribByParent: Readonly<Record<string, number>>;
  warnings: readonly RulesetWarning[];
  trace: readonly RulesetTraceStep[];
  shortfalls?: readonly RulesetShortfallInfo[];
  computeSpousalAnnual: (
    spouseFirst: string,
    spouseSecond: string,
    baseFirst: number,
    baseSecond: number,
    diffPct: number,
  ) => { payer: string; annualAmount: number; sketchCode?: SpousalSketchCode };
}

export function assembleRulesetResult(input: AssembleRulesetInput) {
  const {
    modelId,
    currency,
    payload,
    allParents,
    perChild,
    childCountByParent,
    contribByParent,
    warnings,
    trace,
    shortfalls,
    computeSpousalAnnual,
  } = input;

  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const pairSignedFlows = new Map<string, { low: string; high: string; signed: number }>();
  const directChildTransfers: DirectedTransfer[] = [];
  let totalDemand = 0;
  let hasBetween = false;
  let hasDirect = false;
  let hasMulti = false;

  for (const child of perChild) {
    totalDemand += child.totalDemand;
    if (child.payoutMode === 'direct_to_child') {
      hasDirect = true;
      for (const t of child.transfers) directChildTransfers.push(t);
    } else {
      hasBetween = true;
      if (Object.keys(child.parentBreakdown).length > 2) hasMulti = true;
      for (const t of child.transfers) {
        const key = pairKey(t.from, t.to);
        const [low, high] = t.from < t.to ? [t.from, t.to] : [t.to, t.from];
        const existing = pairSignedFlows.get(key) ?? { low, high, signed: 0 };
        existing.signed += t.from === low ? t.annualAmount : -t.annualAmount;
        pairSignedFlows.set(key, existing);
      }
    }
  }

  const interParentTransfers: DirectedTransfer[] = [];
  for (const [, entry] of [...pairSignedFlows.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (Math.abs(entry.signed) >= RULESET_EPSILON) {
      const from = entry.signed > 0 ? entry.low : entry.high;
      const to = entry.signed > 0 ? entry.high : entry.low;
      interParentTransfers.push(makeDirectedTransfer(from, to, 'child', Math.abs(entry.signed)));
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
    if (t.from in cashOutByParent) cashOutByParent[t.from] += t.annualAmount;
    if (parentMap.has(t.to)) cashInByParent[t.to] = (cashInByParent[t.to] ?? 0) + t.annualAmount;
  }

  const parentTotals: Record<string, V2ParentTotals> = {};
  for (const p of allParents) {
    const contrib = normZero(contribByParent[p.id] ?? 0);
    const outAmt = normZero(cashOutByParent[p.id] ?? 0);
    const inAmt = normZero(cashInByParent[p.id] ?? 0);
    parentTotals[p.id] = {
      netAnnual: p.netAnnual,
      totalChildContribution: contrib,
      postChildBase: normZero(Math.max(0, p.netAnnual - contrib)),
      childCount: childCountByParent[p.id] ?? 0,
      totalCashOutgoing: outAmt,
      totalCashIncoming: inAmt,
      netCashFlow: normZero(inAmt - outAmt),
    };
  }

  const allSpousals = getAllV2Spousals(payload);
  const spousalClaims: V2SpousalClaimResult[] = [];
  const spousalTransfers: DirectedTransfer[] = [];

  for (const sp of allSpousals) {
    const [sFirst, sSecond] = sp.spouseIds;
    const baseFirst = parentTotals[sFirst]?.postChildBase ?? 0;
    const baseSecond = parentTotals[sSecond]?.postChildBase ?? 0;
    let transfer: DirectedTransfer | null = null;
    let direction: FlowDirection = 'balanced';
    let sketchCode: SpousalSketchCode | undefined;

    if (sp.mode === 'manual') {
      const amount = sp.manualAnnual ?? 0;
      const payer = sp.manualPayer === sSecond ? sSecond : sFirst;
      const receiver = payer === sFirst ? sSecond : sFirst;
      if (amount >= RULESET_EPSILON) {
        transfer = makeDirectedTransfer(payer, receiver, 'spousal', amount);
        direction = payer === sFirst ? 'a_to_b' : 'b_to_a';
        spousalTransfers.push(transfer);
      }
    } else {
      const calc = computeSpousalAnnual(sFirst, sSecond, baseFirst, baseSecond, sp.diffPct ?? 0);
      sketchCode = calc.sketchCode;
      if (calc.annualAmount >= RULESET_EPSILON) {
        const payer = calc.payer === sSecond ? sSecond : sFirst;
        const receiver = payer === sFirst ? sSecond : sFirst;
        transfer = makeDirectedTransfer(payer, receiver, 'spousal', calc.annualAmount);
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
      ...(sketchCode ? { sketchCode } : {}),
    });
  }

  const spousalByPair = new Map<string, { pair: [string, string]; signedSpousal: number }>();
  for (const claim of spousalClaims) {
    const [sFirst, sSecond] = claim.spouseIds;
    const key = pairKey(sFirst, sSecond);
    const existing = spousalByPair.get(key) ?? { pair: [sFirst, sSecond], signedSpousal: 0 };
    if (claim.transfer) {
      existing.signedSpousal +=
        claim.transfer.from === sFirst ? claim.transfer.annualAmount : -claim.transfer.annualAmount;
    }
    spousalByPair.set(key, existing);
  }

  const parentNetSummaries: InformativeParentNetSummary[] = [];
  for (const [key, entry] of [...spousalByPair.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const [sFirst, sSecond] = entry.pair;
    const hasChildClaim = perChild.some(
      (c) =>
        c.payoutMode === 'between_parents' &&
        c.parentBreakdown[sFirst] !== undefined &&
        c.parentBreakdown[sSecond] !== undefined,
    );
    if (!hasChildClaim) continue;
    const pairEntry = pairSignedFlows.get(key);
    const signedChild = pairEntry
      ? normZero(pairEntry.low === sFirst ? pairEntry.signed : -pairEntry.signed)
      : 0;
    const signedTotal = signedChild + entry.signedSpousal;
    const isStd = sFirst === 'parent_a' && sSecond === 'parent_b';
    parentNetSummaries.push({
      direction:
        Math.abs(signedTotal) < RULESET_EPSILON
          ? 'balanced'
          : signedTotal > 0
            ? 'a_to_b'
            : 'b_to_a',
      annualNet: Math.abs(signedTotal) < RULESET_EPSILON ? 0 : Math.abs(signedTotal),
      monthlyNet: Math.abs(signedTotal) < RULESET_EPSILON ? 0 : Math.abs(signedTotal) / 12,
      informativeOnly: true,
      ...(!isStd ? { pairIds: [sFirst, sSecond] } : {}),
    });
  }

  const abPair = pairSignedFlows.get(pairKey('parent_a', 'parent_b'));
  const deltaA = abPair ? normZero(abPair.signed) : 0;
  const betweenParentsTransfer =
    interParentTransfers.find(
      (t) =>
        (t.from === 'parent_a' && t.to === 'parent_b') ||
        (t.from === 'parent_b' && t.to === 'parent_a'),
    ) ?? null;

  let direction: FlowDirection | 'direct_to_child' | 'mixed' | 'multi_parent';
  if (hasBetween && hasDirect) direction = 'mixed';
  else if (hasDirect) direction = 'direct_to_child';
  else if (hasMulti) direction = interParentTransfers.length === 0 ? 'balanced' : 'multi_parent';
  else if (Math.abs(deltaA) < RULESET_EPSILON) direction = 'balanced';
  else direction = deltaA > 0 ? 'a_to_b' : 'b_to_a';

  const primary = perChild[0];
  const firstSpousal = spousalClaims[0];
  const effectiveCurrency = payload.currency ?? currency;

  return {
    modelId,
    currency: effectiveCurrency,
    payoutMode: (hasDirect && !hasBetween ? 'direct_to_child' : 'between_parents') as 'direct_to_child' | 'between_parents',
    parentTotals,
    childSupport: {
      contributionA: parentTotals.parent_a.totalChildContribution,
      contributionB: parentTotals.parent_b.totalChildContribution,
      totalDemand: normZero(totalDemand),
      careShareA: primary?.careShareA ?? 0,
      careShareB: primary?.careShareB ?? 0,
      expectedByCareA: perChild.reduce(
        (s, c) => s + (c.payoutMode === 'between_parents' ? c.expectedByCareA : 0),
        0,
      ),
      expectedByCareB: perChild.reduce(
        (s, c) => s + (c.payoutMode === 'between_parents' ? c.expectedByCareB : 0),
        0,
      ),
      deltaA,
      direction,
      transfers: childTransfersAll,
      perChild,
      betweenParentsTransfer,
      interParentTransfers,
      directChildTransfers,
    },
    spousalSupport: {
      enabled: spousalClaims.length > 0,
      ...(firstSpousal ? { mode: firstSpousal.mode } : {}),
      spouseIds: firstSpousal ? firstSpousal.spouseIds : (['parent_a', 'parent_b'] as const),
      postChildBaseA: firstSpousal ? firstSpousal.postChildBaseA : parentTotals.parent_a.postChildBase,
      postChildBaseB: firstSpousal ? firstSpousal.postChildBaseB : parentTotals.parent_b.postChildBase,
      direction: firstSpousal ? firstSpousal.direction : 'balanced',
      transfer: firstSpousal ? firstSpousal.transfer : null,
      claims: spousalClaims,
      transfers: spousalTransfers,
    },
    transfers: [...childTransfersAll, ...spousalTransfers],
    parentNetSummary: parentNetSummaries[0] ?? null,
    parentNetSummaries,
    warnings,
    trace,
    ...(shortfalls && shortfalls.length > 0 ? { shortfalls } : {}),
  };
}
