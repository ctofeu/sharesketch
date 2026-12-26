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
import { resolveCaTable, resolveCaTableAnnualPerChild } from './tables/caTables';

/**
 * Canada child & spousal support sketch (ca_v1, CAD):
 * Oriented on the Federal Child Support Guidelines table amounts (1/2/3+ children above
 * the CAD 14,400 low-income floor), section 9 shared-custody set-off (>= 40% care),
 * section 7 special/childcare expenses, and a simplified SSAG spousal support sketch (ca_30).
 */
export function calculateCaV1(
  payload: V2ScenarioPayload,
  _context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveCaTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];

  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No Canada reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }

  warnings.push({
    code: 'ca_guidelines_info',
    severity: 'info',
    message:
      'Orientation based on Canadian Federal Child Support Guidelines (line 15000 gross income basis; provincial tables & Quebec differ; s. 9 set-off applies at ≥40% care).',
    originalTerm: 'Federal Child Support Guidelines (CA)',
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

  let floorWarned = false;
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
    const qCountFirst = Math.max(
      1,
      allChildren.filter((c) => c.parentIds.includes(pFirst)).length + otherFirst,
    );
    const qCountSecond = Math.max(
      1,
      allChildren.filter((c) => c.parentIds.includes(pSecond)).length + otherSecond,
    );

    if (
      !floorWarned &&
      ((netFirst > 0 && netFirst <= table.lowIncomeFloorAnnual) ||
        (netSecond > 0 && netSecond <= table.lowIncomeFloorAnnual))
    ) {
      floorWarned = true;
      warnings.push({
        code: 'ca_subsistence_warning',
        severity: 'warning',
        message:
          'One parent income is at or below the Federal Guidelines low-income floor (CAD 14,400/yr).',
        originalTerm: 'Guidelines low-income floor',
      });
    }

    let cFirst = resolveCaTableAnnualPerChild(table, netFirst, qCountFirst);
    let cSecond = resolveCaTableAnnualPerChild(table, netSecond, qCountSecond);

    // Optional s. 7 childcare expenses shared proportionally by income above low-income floor
    const childcareAnnual = Math.max(0, child.childcareCostAnnual ?? 0);
    if (childcareAnnual > 0) {
      const dispFirst = Math.max(0, netFirst - table.lowIncomeFloorAnnual);
      const dispSecond = Math.max(0, netSecond - table.lowIncomeFloorAnnual);
      const dispSum = dispFirst + dispSecond;
      const ratioFirst = dispSum > 0 ? dispFirst / dispSum : 0.5;
      cFirst = normZero(cFirst + childcareAnnual * ratioFirst);
      cSecond = normZero(cSecond + childcareAnnual * (1 - ratioFirst));
    }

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
    } else if (shareFirst >= 0.4 && shareSecond >= 0.4) {
      // s. 9 Shared parenting set-off
      const diff = normZero(cFirst - cSecond);
      if (diff >= RULESET_EPSILON) {
        expFirst = cSecond;
        expSecond = cSecond;
        deltaFirst = diff;
        deltaSecond = -diff;
        transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', diff, child.id));
        direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
      } else if (diff <= -RULESET_EPSILON) {
        const amt = normZero(-diff);
        expFirst = cFirst;
        expSecond = cFirst;
        deltaFirst = -amt;
        deltaSecond = amt;
        transfers.push(makeDirectedTransfer(pSecond, pFirst, 'child', amt, child.id));
        direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'b_to_a' : 'multi_parent';
      } else {
        expFirst = cFirst;
        expSecond = cSecond;
      }
    } else if (shareFirst < 0.4) {
      // pSecond has majority parenting (>= 60%); pFirst pays table amount (+ s.7 net share)
      const s7CreditFirst = childcareAnnual > 0 ? childcareAnnual * shareFirst : 0;
      const payable = normZero(Math.max(0, cFirst - s7CreditFirst));
      expFirst = normZero(cFirst - payable);
      expSecond = cSecond;
      deltaFirst = payable;
      deltaSecond = -payable;
      if (payable >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', payable, child.id));
        direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
      }
    } else {
      const s7CreditSecond = childcareAnnual > 0 ? childcareAnnual * shareSecond : 0;
      const payable = normZero(Math.max(0, cSecond - s7CreditSecond));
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
      code: `ca_child_${child.id}`,
      label: `${child.id} (CA Guidelines)`,
      value: normZero(transfers.reduce((sum, t) => sum + t.annualAmount, 0)),
      formula: `Table ${Math.round(cFirst)}/${Math.round(cSecond)} CAD/yr`,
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
    code: 'ca_sonderbedarf_info',
    severity: 'info',
    message:
      'Section 7 extraordinary expenses (medical, post-secondary, extracurriculars) are typically shared proportionally to income.',
    originalTerm: 'Section 7 special expenses (CA)',
  });

  return assembleRulesetResult({
    modelId: 'ca_v1',
    currency: 'CAD',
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
      if (!warnings.some((w) => w.code === 'ca_spousal_sketch_info')) {
        warnings.push({
          code: 'ca_spousal_sketch_info',
          severity: 'info',
          message:
            'Canadian spousal support sketch: 30% of post-child difference (SSAG uses individualized ranges and marriage duration).',
          originalTerm: 'SSAG (CA)',
        });
      }
      trace.push({
        code: `ca_spousal_${spouseFirst}_${spouseSecond}`,
        label: 'CA Spousal support (sketch)',
        value: annual,
        formula: `30% × ${Math.round(diff)}`,
      });
      return {
        payer: highIsFirst ? spouseFirst : spouseSecond,
        annualAmount: annual,
        sketchCode: 'ca_30',
      };
    },
  });
}

export const caV1Adapter: V2RulesetAdapter = {
  modelId: 'ca_v1',
  supportedCountries: ['CA'],
  defaultCurrency: 'CAD',
  calculate: calculateCaV1,
  warnings: (payload, context) => calculateCaV1(payload, context).warnings,
};
