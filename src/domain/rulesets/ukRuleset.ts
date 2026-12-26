import {
  getAllV2Children,
  getAllV2Parents,
  type V2ChildCalculation,
  type V2ChildParentBreakdown,
  type V2ScenarioPayload,
} from '../v2Types';
import type {
  RulesetContext,
  RulesetTraceStep,
  RulesetWarning,
  V2RulesetAdapter,
  V2RulesetCalculationResult,
} from '../rulesetAdapter';
import {
  assembleRulesetResult,
  computeMultiParentFallbackChild,
  makeDirectedTransfer,
  normZero,
  RULESET_EPSILON,
} from './shared';
import {
  resolveUkSharedCareReduction,
  resolveUkTable,
  type UkYearTable,
} from './tables/ukTables';

function computeCmsPerChildAnnual(
  incomeAnnual: number,
  table: UkYearTable,
  qualifyingChildrenCount: number,
  relevantOtherChildren: number,
): { annualPerChild: number; capped: boolean } {
  const otherIdx = Math.max(0, Math.min(3, Math.round(relevantOtherChildren)));
  const deductionRate = table.relevantOtherChildDeduction[otherIdx];
  const adjustedAnnual = Math.max(0, incomeAnnual) * (1 - deductionRate);
  const rawWeekly = adjustedAnnual / 52;
  const capped = rawWeekly > table.maxWeeklyCap;
  const weekly = Math.min(table.maxWeeklyCap, rawWeekly);
  const qIdx = Math.max(0, Math.min(2, Math.round(qualifyingChildrenCount) - 1));

  let totalWeekly = 0;
  if (weekly < table.lowIncomeThresholdWeekly) {
    totalWeekly = weekly > 0 ? table.flatRateWeekly : 0;
  } else if (weekly < table.reducedThresholdWeekly) {
    // Smooth linear phase-in from flat rate to Basic rate at £200/wk
    const at200 = table.reducedThresholdWeekly * table.basicPctByChildren[qIdx];
    const t =
      (weekly - table.lowIncomeThresholdWeekly) /
      (table.reducedThresholdWeekly - table.lowIncomeThresholdWeekly);
    totalWeekly = table.flatRateWeekly + (at200 - table.flatRateWeekly) * t;
  } else if (weekly <= table.basicWeeklyCap) {
    totalWeekly = weekly * table.basicPctByChildren[qIdx];
  } else {
    const basicSlice = table.basicWeeklyCap * table.basicPctByChildren[qIdx];
    const plusSlice = (weekly - table.basicWeeklyCap) * table.basicPlusPctByChildren[qIdx];
    totalWeekly = basicSlice + plusSlice;
  }

  const perChildWeekly = totalWeekly / Math.max(1, qualifyingChildrenCount);
  return { annualPerChild: normZero(perChildWeekly * 52), capped };
}

/**
 * United Kingdom child & spousal maintenance sketch (uk_v1, GBP):
 * Oriented on the Child Maintenance Service (CMS) statutory Basic / Basic Plus / Flat-rate
 * formula (note: CMS normally uses gross taxable income; ShareSketch applies the formula to
 * the entered scenario income as a non-binding orientation).
 */
export function calculateUkV1(
  payload: V2ScenarioPayload,
  _context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveUkTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];

  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No UK reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }

  warnings.push({
    code: 'uk_cms_info',
    severity: 'info',
    message:
      'Values follow the UK Child Maintenance Service (CMS) Basic/Basic Plus formula orientation (CMS formally uses gross taxable income; £156,000/yr cap).',
    originalTerm: 'CMS statutory formula (GB)',
  });

  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const allChildren = getAllV2Children(payload);

  const childCountByParent: Record<string, number> = {};
  const contribByParent: Record<string, number> = {};
  for (const p of allParents) {
    childCountByParent[p.id] = 0;
    contribByParent[p.id] = 0;
  }

  let capWarned = false;
  const perChild: V2ChildCalculation[] = [];

  for (let i = 0; i < allChildren.length; i++) {
    const child = allChildren[i];
    for (const pid of child.parentIds) {
      childCountByParent[pid] = (childCountByParent[pid] ?? 0) + 1;
    }

    if (child.parentIds.length >= 3) {
      warnings.push({
        code: 'multi_parent_national_fallback',
        severity: 'warning',
        message: `${child.id}: 3+ parents use proportional fallback settlement.`,
        params: { childId: child.id },
      });
      const fb = computeMultiParentFallbackChild(child, parentMap);
      for (const pid of child.parentIds) {
        contribByParent[pid] += fb.parentBreakdown[pid]?.contribution ?? 0;
      }
      perChild.push(fb);
      continue;
    }

    const [pFirst, pSecond] = child.parentIds;
    const shareFirst = child.parentShares[pFirst] ?? 0;
    const shareSecond = child.parentShares[pSecond] ?? 0;
    const netFirst = Math.max(0, parentMap.get(pFirst)?.netAnnual ?? 0);
    const netSecond = Math.max(0, parentMap.get(pSecond)?.netAnnual ?? 0);

    const qCountFirst = Math.max(1, allChildren.filter((c) => c.parentIds.includes(pFirst)).length);
    const qCountSecond = Math.max(1, allChildren.filter((c) => c.parentIds.includes(pSecond)).length);
    const otherFirst = parentMap.get(pFirst)?.otherChildObligations ?? 0;
    const otherSecond = parentMap.get(pSecond)?.otherChildObligations ?? 0;

    const cmsFirst = computeCmsPerChildAnnual(netFirst, table, qCountFirst, otherFirst);
    const cmsSecond = computeCmsPerChildAnnual(netSecond, table, qCountSecond, otherSecond);
    if ((cmsFirst.capped || cmsSecond.capped) && !capWarned) {
      capWarned = true;
      warnings.push({
        code: 'uk_cms_cap_info',
        severity: 'info',
        message:
          'Income exceeds the UK CMS £156,000/yr (£3,000/wk) statutory cap; top-up orders require court agreement.',
        originalTerm: 'CMS £3,000/wk cap',
      });
    }

    let cFirst = cmsFirst.annualPerChild;
    let cSecond = cmsSecond.annualPerChild;
    const ownIncome = child.ownIncomeAnnual ?? 0;
    if (ownIncome > 0 && cFirst + cSecond > 0) {
      const total = cFirst + cSecond;
      const factor = Math.max(0, (total - ownIncome) / total);
      cFirst = normZero(cFirst * factor);
      cSecond = normZero(cSecond * factor);
    }

    const transfers = [];
    const parentBreakdown: Record<string, V2ChildParentBreakdown> = {};
    let direction: V2ChildCalculation['direction'] = 'balanced';
    let expFirst = 0;
    let expSecond = 0;
    let deltaFirst = 0;
    let deltaSecond = 0;

    if (child.payoutMode === 'direct_to_child') {
      if (cFirst >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pFirst, child.id, 'child', cFirst, child.id));
      }
      if (cSecond >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pSecond, child.id, 'child', cSecond, child.id));
      }
      direction = 'direct_to_child';
    } else if (shareFirst >= 0.48 && shareSecond >= 0.48) {
      // CMS equal shared care -> £0 statutory maintenance
      expFirst = cFirst;
      expSecond = cSecond;
      deltaFirst = 0;
      deltaSecond = 0;
    } else if (shareFirst <= shareSecond) {
      const reduction = resolveUkSharedCareReduction(shareFirst);
      const payable = normZero(cFirst * (1 - reduction));
      expFirst = normZero(cFirst - payable);
      expSecond = cSecond;
      deltaFirst = payable;
      deltaSecond = -payable;
      if (payable >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', payable, child.id));
        direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
      }
    } else {
      const reduction = resolveUkSharedCareReduction(shareSecond);
      const payable = normZero(cSecond * (1 - reduction));
      expSecond = normZero(cSecond - payable);
      expFirst = cFirst;
      deltaSecond = payable;
      deltaFirst = -payable;
      if (payable >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pSecond, pFirst, 'child', payable, child.id));
        direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'b_to_a' : 'multi_parent';
      }
    }

    contribByParent[pFirst] += cFirst;
    contribByParent[pSecond] += cSecond;

    parentBreakdown[pFirst] = {
      pct: netFirst > 0 ? Math.round((cFirst / netFirst) * 1000) / 10 : 0,
      contribution: cFirst,
      careShare: shareFirst,
      expectedByCare: expFirst,
      delta: deltaFirst,
    };
    parentBreakdown[pSecond] = {
      pct: netSecond > 0 ? Math.round((cSecond / netSecond) * 1000) / 10 : 0,
      contribution: cSecond,
      careShare: shareSecond,
      expectedByCare: expSecond,
      delta: deltaSecond,
    };

    const totalDemand = normZero(cFirst + cSecond);
    trace.push({
      code: `uk_child_${child.id}`,
      label: `${child.id} (UK CMS)`,
      value: normZero(transfers.reduce((sum, t) => sum + t.annualAmount, 0)),
      formula: `CMS ${Math.round(cFirst)}/${Math.round(cSecond)} GBP/yr`,
    });

    perChild.push({
      childId: child.id,
      ...(child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
      payoutMode: child.payoutMode,
      pctA: parentBreakdown.parent_a?.pct ?? 0,
      pctB: parentBreakdown.parent_b?.pct ?? 0,
      contributionA: parentBreakdown.parent_a?.contribution ?? 0,
      contributionB: parentBreakdown.parent_b?.contribution ?? 0,
      totalDemand,
      careShareA: parentBreakdown.parent_a?.careShare ?? 0,
      careShareB: parentBreakdown.parent_b?.careShare ?? 0,
      expectedByCareA: parentBreakdown.parent_a?.expectedByCare ?? 0,
      expectedByCareB: parentBreakdown.parent_b?.expectedByCare ?? 0,
      deltaA: parentBreakdown.parent_a?.delta ?? 0,
      direction,
      transfers,
      parentBreakdown,
    });
  }

  warnings.push({
    code: 'uk_sonderbedarf_info',
    severity: 'info',
    message: 'School fees, special education, and major extraordinary expenses are separate from CMS rates.',
    originalTerm: 'Special expenses (UK)',
  });

  return assembleRulesetResult({
    modelId: 'uk_v1',
    currency: 'GBP',
    payload,
    allParents,
    perChild,
    childCountByParent,
    contribByParent,
    warnings,
    trace,
    computeSpousalAnnual: (spouseFirst, spouseSecond, baseFirst, baseSecond) => {
      const highIsFirst = baseFirst >= baseSecond;
      const diff = Math.abs(baseFirst - baseSecond);
      const annual = normZero(diff * 0.3);
      if (!warnings.some((w) => w.code === 'uk_spousal_sketch_info')) {
        warnings.push({
          code: 'uk_spousal_sketch_info',
          severity: 'info',
          message:
            'UK spousal maintenance sketch: 30% of post-child difference (court awards depend on needs and fairness).',
          originalTerm: 'Periodical payments (UK)',
        });
      }
      trace.push({
        code: `uk_spousal_${spouseFirst}_${spouseSecond}`,
        label: 'UK Spousal maintenance (sketch)',
        value: annual,
        formula: `30% × ${Math.round(diff)}`,
      });
      return {
        payer: highIsFirst ? spouseFirst : spouseSecond,
        annualAmount: annual,
        sketchCode: 'uk_30',
      };
    },
  });
}

export const ukV1Adapter: V2RulesetAdapter = {
  modelId: 'uk_v1',
  supportedCountries: ['GB'],
  defaultCurrency: 'GBP',
  calculate: calculateUkV1,
  warnings: (payload, context) => calculateUkV1(payload, context).warnings,
};
