import { parseBirthDate } from './birthDate';
import { getManifestCurrencyForCountry } from './countryRegistry';
import type { RulesetContext, V2RulesetCalculationResult } from './rulesetAdapter';
import {
  getAllV2Children,
  getAllV2Parents,
  getAllV2Spousals,
  type NormalizedV2Child,
  type V2ChildCalculation,
  type V2ChildEntry,
  type V2ExtraParent,
  type V2ParentInput,
  type V2ParentTotals,
  type V2ScenarioPayload,
} from './v2Types';

function compareNatural(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

export function isSingleParentChild(child: NormalizedV2Child): boolean {
  return child.parentIds.length === 1;
}

export function isChildAgeAtLeastTen(child: NormalizedV2Child, referenceYear: number): boolean {
  if (child.birth) {
    const parsed = parseBirthDate(child.birth);
    if (parsed) {
      return Math.max(0, referenceYear - parsed.year) >= 10;
    }
  }
  return child.ageBracket === '10-18' || child.ageBracket === '19+';
}

function modelSplitsObligationsByAge(modelId: V2ScenarioPayload['modelId']): boolean {
  return modelId === 'at_v1' || modelId === 'li_v1';
}

function buildObligationChildCalc(child: NormalizedV2Child): V2ChildCalculation {
  const solePid = child.parentIds[0];
  return {
    childId: child.id,
    ...(child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
    payoutMode: child.payoutMode,
    obligationOnly: true,
    pctA: 0,
    pctB: 0,
    contributionA: 0,
    contributionB: 0,
    totalDemand: 0,
    careShareA: solePid === 'parent_a' ? 1 : 0,
    careShareB: solePid === 'parent_b' ? 1 : 0,
    expectedByCareA: 0,
    expectedByCareB: 0,
    deltaA: 0,
    direction: 'balanced',
    transfers: [],
    parentBreakdown: {
      [solePid]: {
        pct: 0,
        contribution: 0,
        careShare: 1,
        expectedByCare: 0,
        delta: 0,
      },
    },
  };
}

function isStandardAB(child: NormalizedV2Child): boolean {
  return (
    child.parentIds.length === 2 &&
    child.parentIds.includes('parent_a') &&
    child.parentIds.includes('parent_b')
  );
}

function toRootChild(
  child: NormalizedV2Child,
  fallbackC: V2ScenarioPayload['child']['c'],
  fallbackCp: V2ScenarioPayload['child']['cp'],
): V2ScenarioPayload['child'] {
  const stdAB = isStandardAB(child);
  const extraPcts: Record<string, number> = {};
  for (const [pid, pct] of Object.entries(child.parentPcts)) {
    if (pid !== 'parent_a' && pid !== 'parent_b') extraPcts[pid] = pct;
  }
  const cVal = child.c ?? fallbackC;
  const cpVal = child.cp ?? fallbackCp;
  return {
    id: child.id,
    careShareA: child.parentShares.parent_a ?? child.careShareA,
    ...(child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
    ...(child.birth !== undefined ? { birth: child.birth } : {}),
    ...(child.payoutMode === 'direct_to_child' ? { payoutMode: 'direct_to_child' } : {}),
    ...(!stdAB ? { parentShares: { ...child.parentShares } } : {}),
    ...(Object.keys(extraPcts).length > 0 ? { parentPcts: extraPcts } : {}),
    ...(child.ownIncomeAnnual !== undefined ? { ownIncomeAnnual: child.ownIncomeAnnual } : {}),
    ...(child.childcareCostAnnual !== undefined
      ? { childcareCostAnnual: child.childcareCostAnnual }
      : {}),
    ...(child.specialNeedsAnnual !== undefined
      ? { specialNeedsAnnual: child.specialNeedsAnnual }
      : {}),
    ...(child.benefitRecipient !== undefined ? { benefitRecipient: child.benefitRecipient } : {}),
    ...(child.taxCreditRecipient !== undefined
      ? { taxCreditRecipient: child.taxCreditRecipient }
      : {}),
    ...(cVal !== undefined ? { c: cVal } : {}),
    ...(cpVal !== undefined ? { cp: cpVal } : {}),
  };
}

function toChildEntry(child: NormalizedV2Child): V2ChildEntry {
  const stdAB = isStandardAB(child);
  const extraPcts: Record<string, number> = {};
  for (const [pid, pct] of Object.entries(child.parentPcts)) {
    if (pid !== 'parent_a' && pid !== 'parent_b') extraPcts[pid] = pct;
  }
  return {
    id: child.id,
    careShareA: child.parentShares.parent_a ?? child.careShareA,
    pctA: child.parentPcts.parent_a ?? 0,
    pctB: child.parentPcts.parent_b ?? 0,
    ...(child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
    ...(child.birth !== undefined ? { birth: child.birth } : {}),
    ...(child.payoutMode === 'direct_to_child' ? { payoutMode: 'direct_to_child' } : {}),
    ...(!stdAB ? { parentShares: { ...child.parentShares } } : {}),
    ...(Object.keys(extraPcts).length > 0 ? { parentPcts: extraPcts } : {}),
    ...(child.ownIncomeAnnual !== undefined ? { ownIncomeAnnual: child.ownIncomeAnnual } : {}),
    ...(child.childcareCostAnnual !== undefined
      ? { childcareCostAnnual: child.childcareCostAnnual }
      : {}),
    ...(child.specialNeedsAnnual !== undefined
      ? { specialNeedsAnnual: child.specialNeedsAnnual }
      : {}),
    ...(child.benefitRecipient !== undefined ? { benefitRecipient: child.benefitRecipient } : {}),
    ...(child.taxCreditRecipient !== undefined
      ? { taxCreditRecipient: child.taxCreditRecipient }
      : {}),
    ...(child.c !== undefined ? { c: child.c } : {}),
    ...(child.cp !== undefined ? { cp: child.cp } : {}),
  };
}

function applyExtraObligations<T extends V2ParentInput>(
  parent: T,
  extraUnder10: number,
  extra10Plus: number,
  splitByAge: boolean,
): T {
  const baseUnder10 = parent.otherChildObligations ?? 0;
  const base10Plus = parent.otherChildObligations10Plus ?? 0;
  const totalUnder10 = Math.min(
    20,
    baseUnder10 + (splitByAge ? extraUnder10 : extraUnder10 + extra10Plus),
  );
  const total10Plus = splitByAge
    ? Math.min(20, base10Plus + extra10Plus)
    : base10Plus;
  return {
    ...parent,
    ...(totalUnder10 > 0 ? { otherChildObligations: totalUnder10 } : {}),
    ...(total10Plus > 0 ? { otherChildObligations10Plus: total10Plus } : {}),
  };
}

/**
 * Centrally resolves 1-parent obligation-only children before invoking any ruleset adapter.
 * Zero changes are required across the 39 national rulesets:
 * - 1-parent children generate no child-support transfer (`obligationOnly: true`).
 * - Their counts (and age bucket `< 10` vs `10+` in AT/LI) feed into the sole parent's
 *   existing `otherChildObligations` / `otherChildObligations10Plus` counters.
 */
export function calculateWithSingleParentSupport(
  payload: V2ScenarioPayload,
  context: RulesetContext | undefined,
  runner: (p: V2ScenarioPayload, ctx?: RulesetContext) => V2RulesetCalculationResult,
): V2RulesetCalculationResult {
  const allChildren = getAllV2Children(payload);
  const singleChildren = allChildren.filter(isSingleParentChild);
  if (singleChildren.length === 0) {
    return runner(payload, context);
  }

  const activeChildren = allChildren.filter((c) => !isSingleParentChild(c));
  const splitByAge = modelSplitsObligationsByAge(payload.modelId);
  const under10ByParent = new Map<string, number>();
  const age10PlusByParent = new Map<string, number>();
  const singleCountByParent = new Map<string, number>();

  for (const ch of singleChildren) {
    const pid = ch.parentIds[0];
    singleCountByParent.set(pid, (singleCountByParent.get(pid) ?? 0) + 1);
    if (isChildAgeAtLeastTen(ch, payload.year)) {
      age10PlusByParent.set(pid, (age10PlusByParent.get(pid) ?? 0) + 1);
    } else {
      under10ByParent.set(pid, (under10ByParent.get(pid) ?? 0) + 1);
    }
  }

  const obligationCalcs = singleChildren.map(buildObligationChildCalc);

  const augmentParents = (
    overridePctA?: number,
    overridePctB?: number,
  ): {
    a: V2ParentInput;
    b: V2ParentInput;
    extraParents?: V2ExtraParent[];
  } => {
    const aBase: V2ParentInput =
      overridePctA !== undefined
        ? { ...payload.parents.a, pct: overridePctA }
        : { ...payload.parents.a };
    const bBase: V2ParentInput =
      overridePctB !== undefined
        ? { ...payload.parents.b, pct: overridePctB }
        : { ...payload.parents.b };
    const a = applyExtraObligations(
      aBase,
      under10ByParent.get('parent_a') ?? 0,
      age10PlusByParent.get('parent_a') ?? 0,
      splitByAge,
    );
    const b = applyExtraObligations(
      bBase,
      under10ByParent.get('parent_b') ?? 0,
      age10PlusByParent.get('parent_b') ?? 0,
      splitByAge,
    );
    const extraParents = payload.extraParents?.map((ep) =>
      applyExtraObligations(
        { ...ep },
        under10ByParent.get(ep.id) ?? 0,
        age10PlusByParent.get(ep.id) ?? 0,
        splitByAge,
      ),
    );
    return {
      a,
      b,
      ...(extraParents && extraParents.length > 0 ? { extraParents } : {}),
    };
  };

  if (activeChildren.length === 0) {
    const hasSpousal = getAllV2Spousals(payload).length > 0;
    const allParents = getAllV2Parents(payload);
    const parentTotals: Record<string, V2ParentTotals> = {};
    for (const p of allParents) {
      parentTotals[p.id] = {
        netAnnual: p.netAnnual,
        totalChildContribution: 0,
        postChildBase: p.netAnnual,
        childCount: singleCountByParent.get(p.id) ?? 0,
        totalCashOutgoing: 0,
        totalCashIncoming: 0,
        netCashFlow: 0,
      };
    }

    if (hasSpousal) {
      const aug = augmentParents(0, 0);
      const dummyPayload: V2ScenarioPayload = {
        ...payload,
        child: {
          id: '__obligation_dummy__',
          careShareA: 0.5,
          ...(payload.child.c !== undefined ? { c: payload.child.c } : {}),
          ...(payload.child.cp !== undefined ? { cp: payload.child.cp } : {}),
        },
        children: undefined,
        parents: { a: aug.a, b: aug.b },
        extraParents: aug.extraParents,
      };
      const spRes = runner(dummyPayload, context);
      const mergedTotals: Record<string, V2ParentTotals> = {};
      for (const [pid, tot] of Object.entries(spRes.parentTotals)) {
        mergedTotals[pid] = {
          ...tot,
          childCount: singleCountByParent.get(pid) ?? 0,
          totalChildContribution: 0,
          postChildBase: tot.netAnnual,
          totalCashOutgoing: 0,
          totalCashIncoming: 0,
          netCashFlow: 0,
        };
      }
      return {
        ...spRes,
        parentTotals: mergedTotals,
        childSupport: {
          contributionA: 0,
          contributionB: 0,
          totalDemand: 0,
          careShareA: 0.5,
          careShareB: 0.5,
          expectedByCareA: 0,
          expectedByCareB: 0,
          deltaA: 0,
          direction: 'balanced',
          betweenParentsTransfer: null,
          transfers: [],
          interParentTransfers: [],
          directChildTransfers: [],
          perChild: [...obligationCalcs].sort((x, y) => compareNatural(x.childId, y.childId)),
        },
      };
    }

    return {
      modelId: payload.modelId,
      payoutMode: 'between_parents',
      parentTotals,
      currency: payload.currency ?? getManifestCurrencyForCountry(payload.child.c) ?? 'EUR',
      warnings: [],
      trace: [],
      childSupport: {
        contributionA: 0,
        contributionB: 0,
        totalDemand: 0,
        careShareA: 0.5,
        careShareB: 0.5,
        expectedByCareA: 0,
        expectedByCareB: 0,
        deltaA: 0,
        direction: 'balanced',
        betweenParentsTransfer: null,
        transfers: [],
        interParentTransfers: [],
        directChildTransfers: [],
        perChild: [...obligationCalcs].sort((x, y) => compareNatural(x.childId, y.childId)),
      },
      spousalSupport: {
        enabled: false,
        spouseIds: ['parent_a', 'parent_b'],
        postChildBaseA: payload.parents.a.netAnnual,
        postChildBaseB: payload.parents.b.netAnnual,
        direction: 'balanced',
        transfer: null,
        transfers: [],
        claims: [],
      },
      transfers: [],
      parentNetSummary: null,
      parentNetSummaries: [],
    };
  }

  const firstActive = activeChildren[0];
  const aug = augmentParents(
    firstActive.parentPcts.parent_a ?? payload.parents.a.pct,
    firstActive.parentPcts.parent_b ?? payload.parents.b.pct,
  );
  const restActive = activeChildren.slice(1).map(toChildEntry);

  const effectivePayload: V2ScenarioPayload = {
    v: 2,
    modelId: payload.modelId,
    year: payload.year,
    ...(payload.currency !== undefined ? { currency: payload.currency } : {}),
    ...(payload.childBenefitsPoolMode === true ? { childBenefitsPoolMode: true } : {}),
    child: toRootChild(firstActive, payload.child.c, payload.child.cp),
    ...(restActive.length > 0 ? { children: restActive } : {}),
    parents: { a: aug.a, b: aug.b },
    ...(aug.extraParents ? { extraParents: aug.extraParents } : {}),
    ...(payload.spousal !== undefined ? { spousal: payload.spousal } : {}),
    ...(payload.extraSpousals !== undefined && payload.extraSpousals.length > 0
      ? { extraSpousals: payload.extraSpousals }
      : {}),
  };

  const base = runner(effectivePayload, context);
  const mergedTotals: Record<string, V2ParentTotals> = {};
  for (const [pid, tot] of Object.entries(base.parentTotals)) {
    mergedTotals[pid] = {
      ...tot,
      childCount: tot.childCount + (singleCountByParent.get(pid) ?? 0),
    };
  }

  const mergedPerChild = [...base.childSupport.perChild, ...obligationCalcs].sort((x, y) =>
    compareNatural(x.childId, y.childId),
  );

  return {
    ...base,
    parentTotals: mergedTotals,
    childSupport: {
      ...base.childSupport,
      perChild: mergedPerChild,
    },
  };
}
