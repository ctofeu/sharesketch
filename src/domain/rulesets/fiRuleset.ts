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
import { resolveFiLapsilisaMonthly, resolveFiTable, resolveFiTarveMonthly } from './tables/fiTables';

function ageYears(child: NormalizedV2Child, year: number): number {
  if (child.birth) {
    const info = deriveAgeInfoForYear(child.birth, year);
    if (info) return info.ageAtYearEnd;
  }
  return child.ageBracket === '0-2' ? 1 : child.ageBracket === '3-9' ? 6 : child.ageBracket === '10-18' ? 14 : 18;
}

export function calculateFiV1(
  payload: V2ScenarioPayload,
  _context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveFiTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No Finland reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }
  warnings.push({
    code: 'fi_elatusapu_info',
    severity: 'info',
    message: 'Finland orientation based on Ministry of Justice elatusapu guidelines (elatuskyky reserve, luonapito deduction).',
    originalTerm: 'Elatusapu (FI)',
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

  const floorAnnual = table.elatuskykyReserveMonthly * 12;
  let floorWarned = false;
  const perChild: V2ChildCalculation[] = [];

  for (let i = 0; i < allChildren.length; i++) {
    const child = allChildren[i];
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
    const disp1 = Math.max(0, n1 - floorAnnual);
    const disp2 = Math.max(0, n2 - floorAnnual);
    const dispSum = disp1 + disp2;

    if (!floorWarned && ((n1 > 0 && n1 <= floorAnnual) || (n2 > 0 && n2 <= floorAnnual))) {
      floorWarned = true;
      warnings.push({
        code: 'fi_subsistence_warning',
        severity: 'warning',
        message: `Income at or below FI elatuskyky reserve (${table.elatuskykyReserveMonthly} EUR/mo).`,
        originalTerm: 'Elatuskyky (FI)',
      });
    }

    const age = ageYears(child, payload.year);
    const need = Math.max(
      0,
      resolveFiTarveMonthly(table, age) * 12 -
        resolveFiLapsilisaMonthly(table, i, age) * 12 -
        (child.ownIncomeAnnual ?? 0),
    );
    const ratio1 = dispSum > 0 ? disp1 / dispSum : 0.5;
    const c1 = normZero(Math.min(disp1, need * ratio1));
    const c2 = normZero(Math.min(disp2, need * (1 - ratio1)));
    const totalDemand = normZero(c1 + c2);
    const exp1 = normZero(totalDemand * s1);
    const exp2 = normZero(totalDemand * s2);
    const delta1 = normZero(c1 - exp1);
    const delta2 = normZero(c2 - exp2);

    const transfers = [];
    let direction: V2ChildCalculation['direction'] = 'balanced';
    if (child.payoutMode === 'direct_to_child') {
      if (c1 >= RULESET_EPSILON) transfers.push(makeDirectedTransfer(p1, child.id, 'child', c1, child.id));
      if (c2 >= RULESET_EPSILON) transfers.push(makeDirectedTransfer(p2, child.id, 'child', c2, child.id));
      direction = 'direct_to_child';
    } else if (delta1 >= RULESET_EPSILON) {
      transfers.push(makeDirectedTransfer(p1, p2, 'child', delta1, child.id));
      direction = p1 === 'parent_a' && p2 === 'parent_b' ? 'a_to_b' : 'multi_parent';
    } else if (delta1 <= -RULESET_EPSILON) {
      transfers.push(makeDirectedTransfer(p2, p1, 'child', normZero(-delta1), child.id));
      direction = p1 === 'parent_a' && p2 === 'parent_b' ? 'b_to_a' : 'multi_parent';
    }

    contribByParent[p1] += c1;
    contribByParent[p2] += c2;
    const parentBreakdown: Record<string, V2ChildParentBreakdown> = {
      [p1]: { pct: n1 > 0 ? Math.round((c1 / n1) * 1000) / 10 : 0, contribution: c1, careShare: s1, expectedByCare: exp1, delta: delta1 },
      [p2]: { pct: n2 > 0 ? Math.round((c2 / n2) * 1000) / 10 : 0, contribution: c2, careShare: s2, expectedByCare: exp2, delta: delta2 },
    };
    trace.push({ code: `fi_child_${child.id}`, label: `${child.id} (FI)`, value: totalDemand, formula: `Need ${Math.round(need)} EUR/yr` });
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
    code: 'fi_sonderbedarf_info',
    severity: 'info',
    message: 'Special costs (daycare fees, medical extras, hobbies) are added separately in the elatussopimus.',
    originalTerm: 'Erityiset kustannukset (FI)',
  });

  return assembleRulesetResult({
    modelId: 'fi_v1',
    currency: 'EUR',
    payload,
    allParents,
    perChild,
    childCountByParent,
    contribByParent,
    warnings,
    trace,
    computeSpousalAnnual: (sf, ss, bf, bs) => {
      const diff = Math.abs(bf - bs);
      if (!warnings.some((w) => w.code === 'fi_spousal_sketch_info')) {
        warnings.push({
          code: 'fi_spousal_sketch_info',
          severity: 'info',
          message: 'FI puolison elatusapu sketch: 30% of post-child difference.',
          originalTerm: 'Puolison elatusapu (FI)',
        });
      }
      return { payer: bf >= bs ? sf : ss, annualAmount: normZero(diff * 0.3), sketchCode: 'fi_30' };
    },
  });
}

export const fiV1Adapter: V2RulesetAdapter = {
  modelId: 'fi_v1',
  supportedCountries: ['FI'],
  defaultCurrency: 'EUR',
  calculate: calculateFiV1,
  warnings: (p, ctx) => calculateFiV1(p, ctx).warnings,
};
