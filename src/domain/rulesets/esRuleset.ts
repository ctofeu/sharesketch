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
import { resolveEsTable } from './tables/esTables';

export function calculateEsV1(
  payload: V2ScenarioPayload,
  _context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveEsTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No Spain reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }
  warnings.push({
    code: 'es_cgpj_info',
    severity: 'info',
    message: 'Non-binding Spain orientation based on CGPJ Tablas orientadoras (mínimo vital protected).',
    originalTerm: 'Tablas orientadoras CGPJ (ES)',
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

  const floorAnnual = table.minimoVitalMonthly * 12;
  let floorWarned = false;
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
    const k1 = Math.max(1, allChildren.filter((c) => c.parentIds.includes(p1)).length);
    const k2 = Math.max(1, allChildren.filter((c) => c.parentIds.includes(p2)).length);
    const r1 = table.cgpjRateByChildren[Math.min(2, k1 - 1)] / k1;
    const r2 = table.cgpjRateByChildren[Math.min(2, k2 - 1)] / k2;

    let c1 = normZero(Math.min(Math.max(0, n1 - floorAnnual), n1 * r1));
    let c2 = normZero(Math.min(Math.max(0, n2 - floorAnnual), n2 * r2));
    if (!floorWarned && ((n1 > 0 && n1 <= floorAnnual) || (n2 > 0 && n2 <= floorAnnual))) {
      floorWarned = true;
      warnings.push({
        code: 'es_subsistence_warning',
        severity: 'warning',
        message: `Income at or below ES mínimo vital orientation (${table.minimoVitalMonthly} EUR/mo).`,
        originalTerm: 'Mínimo vital (ES)',
      });
    }
    const own = child.ownIncomeAnnual ?? 0;
    if (own > 0 && c1 + c2 > 0) {
      const f = Math.max(0, (c1 + c2 - own) / (c1 + c2));
      c1 = normZero(c1 * f);
      c2 = normZero(c2 * f);
    }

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
    trace.push({ code: `es_child_${child.id}`, label: `${child.id} (ES CGPJ)`, value: totalDemand, formula: `${Math.round(c1)} + ${Math.round(c2)} EUR/yr` });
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
    code: 'es_sonderbedarf_info',
    severity: 'info',
    message: 'Gastos extraordinarios (medical, school extras) are split separately (usually 50/50 or income-proportional).',
    originalTerm: 'Gastos extraordinarios (ES)',
  });

  return assembleRulesetResult({
    modelId: 'es_v1',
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
      if (!warnings.some((w) => w.code === 'es_spousal_sketch_info')) {
        warnings.push({
          code: 'es_spousal_sketch_info',
          severity: 'info',
          message: 'ES pensión compensatoria sketch: 30% of post-child difference.',
          originalTerm: 'Pensión compensatoria (ES)',
        });
      }
      return { payer: bf >= bs ? sf : ss, annualAmount: normZero(diff * 0.3), sketchCode: 'es_30' };
    },
  });
}

export const esV1Adapter: V2RulesetAdapter = {
  modelId: 'es_v1',
  supportedCountries: ['ES'],
  defaultCurrency: 'EUR',
  calculate: calculateEsV1,
  warnings: (p, ctx) => calculateEsV1(p, ctx).warnings,
};
