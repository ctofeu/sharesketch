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
import { resolveNzChildCostAnnual, resolveNzCostPctFromCare, resolveNzTable } from './tables/nzTables';

function ageYears(child: NormalizedV2Child, year: number): number {
  if (child.birth) {
    const info = deriveAgeInfoForYear(child.birth, year);
    if (info) return info.ageAtYearEnd;
  }
  return child.ageBracket === '0-2' ? 1 : child.ageBracket === '3-9' ? 6 : child.ageBracket === '10-18' ? 14 : child.ageBracket === '19+' ? 20 : 10;
}

export function calculateNzV1(
  payload: V2ScenarioPayload,
  _context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveNzTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No NZ reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }
  warnings.push({
    code: 'nz_ird_info',
    severity: 'info',
    message: 'Values follow the NZ IRD Child Support Formula orientation (living allowance deducted, care-% to cost-% curve).',
    originalTerm: 'IRD Child Support Formula (NZ)',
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

  let livingWarned = false;
  const perChild: V2ChildCalculation[] = [];

  for (const child of allChildren) {
    for (const pid of child.parentIds) childCountByParent[pid] = (childCountByParent[pid] ?? 0) + 1;
    if (child.parentIds.length >= 3) {
      warnings.push({
        code: 'multi_parent_national_fallback',
        severity: 'warning',
        message: `${child.id}: 3+ parents use proportional fallback settlement.`,
        params: { childId: child.id },
      });
      const fb = computeMultiParentFallbackChild(child, parentMap);
      for (const pid of child.parentIds) contribByParent[pid] += fb.parentBreakdown[pid]?.contribution ?? 0;
      perChild.push(fb);
      continue;
    }

    const [p1, p2] = child.parentIds;
    const s1 = child.parentShares[p1] ?? 0;
    const s2 = child.parentShares[p2] ?? 0;
    const n1 = Math.max(0, parentMap.get(p1)?.netAnnual ?? 0);
    const n2 = Math.max(0, parentMap.get(p2)?.netAnnual ?? 0);
    const o1 = parentMap.get(p1)?.otherChildObligations ?? 0;
    const o2 = parentMap.get(p2)?.otherChildObligations ?? 0;
    const csi1 = Math.max(0, n1 - table.livingAllowanceAnnual - o1 * 4000);
    const csi2 = Math.max(0, n2 - table.livingAllowanceAnnual - o2 * 4000);
    const combined = csi1 + csi2;

    if (!livingWarned && ((n1 > 0 && n1 <= table.livingAllowanceAnnual) || (n2 > 0 && n2 <= table.livingAllowanceAnnual))) {
      livingWarned = true;
      warnings.push({
        code: 'nz_living_allowance_warning',
        severity: 'warning',
        message: `Income at or below NZ living allowance (NZD ${table.livingAllowanceAnnual}/yr).`,
        originalTerm: 'Living allowance (NZ)',
      });
    }

    const rawCost = resolveNzChildCostAnnual(table, combined, allChildren.length, ageYears(child, payload.year));
    const childCost = normZero(Math.max(0, rawCost - (child.ownIncomeAnnual ?? 0)));
    const ip1 = combined > 0 ? csi1 / combined : 0.5;
    const ip2 = combined > 0 ? csi2 / combined : 0.5;
    const c1 = normZero(childCost * ip1);
    const c2 = normZero(childCost * ip2);
    const cp1 = resolveNzCostPctFromCare(s1);
    const cp2 = resolveNzCostPctFromCare(s2);

    const transfers = [];
    let direction: V2ChildCalculation['direction'] = 'balanced';
    let exp1 = normZero(childCost * cp1);
    let exp2 = normZero(childCost * cp2);
    let delta1 = 0;
    let delta2 = 0;

    if (child.payoutMode === 'direct_to_child') {
      if (c1 >= RULESET_EPSILON) transfers.push(makeDirectedTransfer(p1, child.id, 'child', c1, child.id));
      if (c2 >= RULESET_EPSILON) transfers.push(makeDirectedTransfer(p2, child.id, 'child', c2, child.id));
      direction = 'direct_to_child';
      exp1 = 0;
      exp2 = 0;
    } else {
      const net1 = normZero(Math.max(0, childCost * (ip1 - cp1)) - Math.max(0, childCost * (ip2 - cp2)));
      delta1 = net1;
      delta2 = normZero(-net1);
      if (net1 >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(p1, p2, 'child', net1, child.id));
        direction = p1 === 'parent_a' && p2 === 'parent_b' ? 'a_to_b' : 'multi_parent';
      } else if (net1 <= -RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(p2, p1, 'child', normZero(-net1), child.id));
        direction = p1 === 'parent_a' && p2 === 'parent_b' ? 'b_to_a' : 'multi_parent';
      }
    }

    contribByParent[p1] += c1;
    contribByParent[p2] += c2;
    const parentBreakdown: Record<string, V2ChildParentBreakdown> = {
      [p1]: { pct: n1 > 0 ? Math.round((c1 / n1) * 1000) / 10 : 0, contribution: c1, careShare: s1, expectedByCare: exp1, delta: delta1 },
      [p2]: { pct: n2 > 0 ? Math.round((c2 / n2) * 1000) / 10 : 0, contribution: c2, careShare: s2, expectedByCare: exp2, delta: delta2 },
    };
    const totalDemand = normZero(c1 + c2);
    trace.push({ code: `nz_child_${child.id}`, label: `${child.id} (NZ IRD)`, value: totalDemand, formula: `Cost ${Math.round(childCost)} NZD/yr` });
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
    code: 'nz_sonderbedarf_info',
    severity: 'info',
    message: 'Special educational, medical, and private agreements are handled outside the IRD base formula.',
    originalTerm: 'Administrative review (NZ)',
  });

  return assembleRulesetResult({
    modelId: 'nz_v1',
    currency: 'NZD',
    payload,
    allParents,
    perChild,
    childCountByParent,
    contribByParent,
    warnings,
    trace,
    computeSpousalAnnual: (sf, ss, bf, bs) => {
      const diff = Math.abs(bf - bs);
      if (!warnings.some((w) => w.code === 'nz_spousal_sketch_info')) {
        warnings.push({
          code: 'nz_spousal_sketch_info',
          severity: 'info',
          message: 'NZ spousal maintenance sketch: 30% of post-child difference.',
          originalTerm: 'Spousal maintenance (NZ)',
        });
      }
      return { payer: bf >= bs ? sf : ss, annualAmount: normZero(diff * 0.3), sketchCode: 'nz_30' };
    },
  });
}

export const nzV1Adapter: V2RulesetAdapter = {
  modelId: 'nz_v1',
  supportedCountries: ['NZ'],
  defaultCurrency: 'NZD',
  calculate: calculateNzV1,
  warnings: (p, ctx) => calculateNzV1(p, ctx).warnings,
};
