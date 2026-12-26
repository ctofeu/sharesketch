import { deriveAgeInfoForYear } from '../birthDate';
import {
  getAllV2Children,
  getAllV2Parents,
  type NormalizedV2Child,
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
  resolveAuChildCostAnnual,
  resolveAuCostPctFromCare,
  resolveAuTable,
} from './tables/auTables';

function childAgeYears(child: NormalizedV2Child, year: number): number {
  if (child.birth) {
    const info = deriveAgeInfoForYear(child.birth, year);
    if (info) return info.ageAtYearEnd;
  }
  switch (child.ageBracket) {
    case '0-2':
      return 1;
    case '3-9':
      return 6;
    case '10-18':
      return 14;
    case '19+':
      return 20;
    default:
      return 10;
  }
}

/**
 * Australia child & spousal support sketch (au_v1, AUD):
 * Oriented on the Services Australia 8-step Child Support Formula:
 * 1. Child support income = income - self-support amount (AUD 29,841 / 30,800)
 * 2. Income percentage share across parents
 * 3. Care % mapped to cost % curve
 * 4. Child support % = income % - cost %
 * 5. Applied to Costs of the Children table (<13 vs 13+)
 */
export function calculateAuV1(
  payload: V2ScenarioPayload,
  _context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveAuTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];

  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No Australia reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }

  warnings.push({
    code: 'au_services_australia_info',
    severity: 'info',
    message:
      'Values follow the Services Australia 8-step Child Support Formula orientation (uses Adjusted Taxable Income; self-support amount deducted; care-% maps to cost-% curve).',
    originalTerm: 'Child Support Formula (AU)',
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

  let selfSupportWarned = false;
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
    const otherFirst = parentMap.get(pFirst)?.otherChildObligations ?? 0;
    const otherSecond = parentMap.get(pSecond)?.otherChildObligations ?? 0;

    // Approximate relevant dependent child deduction per extra child (~AUD 4,500 orientation)
    const csiFirst = Math.max(
      0,
      netFirst - table.selfSupportAmountAnnual - otherFirst * table.otherDependentAllowanceAnnual,
    );
    const csiSecond = Math.max(
      0,
      netSecond - table.selfSupportAmountAnnual - otherSecond * table.otherDependentAllowanceAnnual,
    );
    const combinedCsi = csiFirst + csiSecond;

    if (
      !selfSupportWarned &&
      ((netFirst > 0 && netFirst <= table.selfSupportAmountAnnual) ||
        (netSecond > 0 && netSecond <= table.selfSupportAmountAnnual))
    ) {
      selfSupportWarned = true;
      warnings.push({
        code: 'au_self_support_warning',
        severity: 'warning',
        message: `One parent income is at or below the AU self-support amount (AUD ${table.selfSupportAmountAnnual.toLocaleString('en-AU')}/yr).`,
        originalTerm: 'Self-support amount (AU)',
      });
    }

    const age = childAgeYears(child, payload.year);
    const rawChildCost = resolveAuChildCostAnnual(
      table,
      combinedCsi,
      allChildren.length,
      age,
    );
    const ownIncome = child.ownIncomeAnnual ?? 0;
    const childCost = normZero(Math.max(0, rawChildCost - ownIncome));

    const incomePctFirst = combinedCsi > 0 ? csiFirst / combinedCsi : 0.5;
    const incomePctSecond = combinedCsi > 0 ? csiSecond / combinedCsi : 0.5;

    const cFirst = normZero(childCost * incomePctFirst);
    const cSecond = normZero(childCost * incomePctSecond);

    const costPctFirst = resolveAuCostPctFromCare(shareFirst);
    const costPctSecond = resolveAuCostPctFromCare(shareSecond);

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
    } else {
      const csPctFirst = incomePctFirst - costPctFirst;
      const csPctSecond = incomePctSecond - costPctSecond;
      const payFirst = csPctFirst > 0 ? normZero(childCost * csPctFirst) : 0;
      const paySecond = csPctSecond > 0 ? normZero(childCost * csPctSecond) : 0;
      const netFirstPays = normZero(payFirst - paySecond);

      expFirst = normZero(childCost * costPctFirst);
      expSecond = normZero(childCost * costPctSecond);
      deltaFirst = netFirstPays;
      deltaSecond = normZero(-netFirstPays);

      if (netFirstPays >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', netFirstPays, child.id));
        direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
      } else if (netFirstPays <= -RULESET_EPSILON) {
        transfers.push(
          makeDirectedTransfer(pSecond, pFirst, 'child', normZero(-netFirstPays), child.id),
        );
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
      code: `au_child_${child.id}`,
      label: `${child.id} (AU 8-step)`,
      value: normZero(transfers.reduce((sum, t) => sum + t.annualAmount, 0)),
      formula: `Cost ${Math.round(childCost)} AUD/yr (${Math.round(costPctFirst * 100)}%/${Math.round(costPctSecond * 100)}%)`,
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
    code: 'au_sonderbedarf_info',
    severity: 'info',
    message:
      'Non-agency payments, private school fees, and major medical expenses require binding child support agreements or court orders.',
    originalTerm: 'Non-agency / Change of assessment (AU)',
  });

  return assembleRulesetResult({
    modelId: 'au_v1',
    currency: 'AUD',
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
      if (!warnings.some((w) => w.code === 'au_spousal_sketch_info')) {
        warnings.push({
          code: 'au_spousal_sketch_info',
          severity: 'info',
          message:
            'Australian spousal maintenance sketch: 30% of post-child difference (Family Law Act awards depend on need and capacity to pay).',
          originalTerm: 'Spousal maintenance (AU)',
        });
      }
      trace.push({
        code: `au_spousal_${spouseFirst}_${spouseSecond}`,
        label: 'AU Spousal maintenance (sketch)',
        value: annual,
        formula: `30% × ${Math.round(diff)}`,
      });
      return {
        payer: highIsFirst ? spouseFirst : spouseSecond,
        annualAmount: annual,
        sketchCode: 'au_30',
      };
    },
  });
}

export const auV1Adapter: V2RulesetAdapter = {
  modelId: 'au_v1',
  supportedCountries: ['AU'],
  defaultCurrency: 'AUD',
  calculate: calculateAuV1,
  warnings: (payload, context) => calculateAuV1(payload, context).warnings,
};
