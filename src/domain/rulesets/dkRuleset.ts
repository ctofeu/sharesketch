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
import { resolveDkMultiplier, resolveDkTable } from './tables/dkTables';

export function calculateDkV1(
  payload: V2ScenarioPayload,
  _context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveDkTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No Denmark reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }
  warnings.push({
    code: 'dk_familieretshuset_info',
    severity: 'info',
    message: 'Denmark orientation based on Familieretshuset Normalbidrag and income tiers (equal 7/7 care normally yields 0 DKK).',
    originalTerm: 'Normalbidrag / Børnebidrag (DK)',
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

  const floorAnnual = table.subsistenceFloorMonthly * 12;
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
    const c1 = normZero(table.normalbidragMonthly * 12 * resolveDkMultiplier(n1 * 1.45));
    const c2 = normZero(table.normalbidragMonthly * 12 * resolveDkMultiplier(n2 * 1.45));
    if (!floorWarned && ((n1 > 0 && n1 <= floorAnnual) || (n2 > 0 && n2 <= floorAnnual))) {
      floorWarned = true;
      warnings.push({
        code: 'dk_subsistence_warning',
        severity: 'warning',
        message: `Income at or below DK subsistence orientation (${table.subsistenceFloorMonthly} DKK/mo).`,
        originalTerm: 'Betalingsevne (DK)',
      });
    }

    const transfers = [];
    let direction: V2ChildCalculation['direction'] = 'balanced';
    let exp1 = c1;
    let exp2 = c2;
    let delta1 = 0;
    let delta2 = 0;

    if (child.payoutMode === 'direct_to_child') {
      if (c1 >= RULESET_EPSILON) transfers.push(makeDirectedTransfer(p1, child.id, 'child', c1, child.id));
      if (c2 >= RULESET_EPSILON) transfers.push(makeDirectedTransfer(p2, child.id, 'child', c2, child.id));
      direction = 'direct_to_child';
      exp1 = 0;
      exp2 = 0;
    } else if (s1 >= 0.45 && s2 >= 0.45) {
      // Equal 7/7 shared residence in DK normally yields 0 statutory Børnebidrag
      exp1 = c1;
      exp2 = c2;
    } else if (s1 < s2) {
      const payable = normZero(Math.max(0, c1 - (child.ownIncomeAnnual ?? 0)));
      exp1 = normZero(c1 - payable);
      delta1 = payable;
      delta2 = -payable;
      if (payable >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(p1, p2, 'child', payable, child.id));
        direction = p1 === 'parent_a' && p2 === 'parent_b' ? 'a_to_b' : 'multi_parent';
      }
    } else {
      const payable = normZero(Math.max(0, c2 - (child.ownIncomeAnnual ?? 0)));
      exp2 = normZero(c2 - payable);
      delta2 = payable;
      delta1 = -payable;
      if (payable >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(p2, p1, 'child', payable, child.id));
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
    trace.push({ code: `dk_child_${child.id}`, label: `${child.id} (DK)`, value: totalDemand, formula: `${Math.round(c1)}/${Math.round(c2)} DKK/yr` });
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
    code: 'dk_sonderbedarf_info',
    severity: 'info',
    message: 'Confirmation, baptism, and extraordinary education expenses are handled via separate applications.',
    originalTerm: 'Særlige udgifter (DK)',
  });

  return assembleRulesetResult({
    modelId: 'dk_v1',
    currency: 'DKK',
    payload,
    allParents,
    perChild,
    childCountByParent,
    contribByParent,
    warnings,
    trace,
    computeSpousalAnnual: (sf, ss, bf, bs) => {
      const diff = Math.abs(bf - bs);
      if (!warnings.some((w) => w.code === 'dk_spousal_sketch_info')) {
        warnings.push({
          code: 'dk_spousal_sketch_info',
          severity: 'info',
          message: 'DK ægtefællebidrag sketch: 30% of post-child difference.',
          originalTerm: 'Ægtefællebidrag (DK)',
        });
      }
      return { payer: bf >= bs ? sf : ss, annualAmount: normZero(diff * 0.3), sketchCode: 'dk_30' };
    },
  });
}

export const dkV1Adapter: V2RulesetAdapter = {
  modelId: 'dk_v1',
  supportedCountries: ['DK'],
  defaultCurrency: 'DKK',
  calculate: calculateDkV1,
  warnings: (p, ctx) => calculateDkV1(p, ctx).warnings,
};
