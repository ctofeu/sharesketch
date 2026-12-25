import {
  getAllV2Children,
  getAllV2Parents,
  type V2ChildCalculation,
  type V2ChildParentBreakdown,
  type V2ScenarioPayload,
} from '../v2Types';
import type {
  RulesetContext,
  RulesetShortfallInfo,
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
  resolveChildAgeSegments,
  RULESET_EPSILON,
} from './shared';
import { classifyItAgeTier, fallbackItAge, resolveItTable } from './tables/itTables';

/**
 * Italy child & spousal support sketch (it_v1, EUR):
 * Oriented on Art. 337-ter Codice Civile (proportional case-by-case sketch),
 * with local-only South Tyrol (IT-BZ) Landeskindergeld detection.
 */
export function calculateItV1(
  payload: V2ScenarioPayload,
  context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveItTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];
  const shortfalls: RulesetShortfallInfo[] = [];

  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No IT reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }

  warnings.push({
    code: 'it_case_by_case_info',
    severity: 'info',
    message:
      'Italy has no statutory child-support table; values use a non-binding Art. 337-ter Codice Civile proportional sketch.',
    originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
  });

  const localRegion = context?.localRegion?.trim().toUpperCase();
  if (localRegion === 'IT-BZ') {
    warnings.push({
      code: 'it_bz_regional_allowance_local',
      severity: 'info',
      message:
        'South Tyrol (IT-BZ) Landeskindergeld (+70 EUR/mo) applied locally; shared links without region show only national Assegno Unico.',
      originalTerm: 'Südtiroler Landeskindergeld (IT-BZ)',
      params: { region: localRegion },
    });
  }

  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const allChildren = getAllV2Children(payload);
  const floorAnnual = table.subsistenceFloorMonthly * 12;

  const childCountByParent: Record<string, number> = {};
  const contribByParent: Record<string, number> = {};
  for (const p of allParents) {
    childCountByParent[p.id] = 0;
    contribByParent[p.id] = 0;
  }

  const perChild: V2ChildCalculation[] = [];

  for (let i = 0; i < allChildren.length; i++) {
    const child = allChildren[i];
    const ageInfo = resolveChildAgeSegments(child, payload.year, classifyItAgeTier, fallbackItAge);
    for (const pid of child.parentIds) {
      childCountByParent[pid] = (childCountByParent[pid] ?? 0) + 1;
    }

    if (ageInfo.coarseMapping) {
      warnings.push({
        code: 'age_bracket_coarse_mapping',
        severity: 'warning',
        message: `${child.id}: V1 age bracket mapped coarsely to IT tier ${ageInfo.segments[0].tier}; enter birth date for exact tier.`,
        params: { childId: child.id, tier: ageInfo.segments[0].tier },
      });
    }
    if (ageInfo.midYearTransition && ageInfo.switchMonth !== undefined) {
      warnings.push({
        code: 'age_tier_mid_year_transition',
        severity: 'info',
        message: `${child.id}: IT age tier changes in month ${ageInfo.switchMonth}/${payload.year}; month-weighted.`,
        params: { childId: child.id, month: ageInfo.switchMonth, year: payload.year },
      });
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

    let refNeedAnnual = 0;
    for (const seg of ageInfo.segments) {
      refNeedAnnual += table.referenceNeedMonthly[seg.tier] * 12 * seg.weight;
    }
    const totalNeed = normZero(
      Math.max(0, refNeedAnnual + (child.childcareCostAnnual ?? 0) - (child.ownIncomeAnnual ?? 0)),
    );

    const dispFirst = Math.max(0, netFirst - floorAnnual);
    const dispSecond = Math.max(0, netSecond - floorAnnual);
    const dispSum = dispFirst + dispSecond;
    const netSum = netFirst + netSecond;
    const ratioFirst =
      dispSum > 0 ? dispFirst / dispSum : netSum > 0 ? netFirst / netSum : 0.5;

    const cFirst = normZero(totalNeed * ratioFirst);
    const cSecond = normZero(totalNeed * (1 - ratioFirst));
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
      expFirst = normZero(totalNeed * shareFirst);
      expSecond = normZero(totalNeed * shareSecond);
      deltaFirst = normZero(cFirst - expFirst);
      deltaSecond = normZero(cSecond - expSecond);
      if (deltaFirst >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', deltaFirst, child.id));
        direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
      } else if (-deltaFirst >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pSecond, pFirst, 'child', -deltaFirst, child.id));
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

    trace.push({
      code: `it_child_${child.id}`,
      label: `${child.id} (IT Art. 337-ter CC)`,
      value: normZero(transfers.reduce((sum, t) => sum + t.annualAmount, 0)),
      formula: `Bedarf ${Math.round(totalNeed)} €/Jahr · Anteil ${Math.round(ratioFirst * 100)}/${Math.round((1 - ratioFirst) * 100)}%`,
    });

    perChild.push({
      childId: child.id,
      ...(child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
      payoutMode: child.payoutMode,
      pctA: parentBreakdown.parent_a?.pct ?? 0,
      pctB: parentBreakdown.parent_b?.pct ?? 0,
      contributionA: parentBreakdown.parent_a?.contribution ?? 0,
      contributionB: parentBreakdown.parent_b?.contribution ?? 0,
      totalDemand: totalNeed,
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

  // Subsistence floor scaling per parent across all outgoing child transfers
  for (const p of allParents) {
    const outgoing = perChild.flatMap((c) => c.transfers.filter((t) => t.from === p.id));
    const totalOut = outgoing.reduce((s, t) => s + t.annualAmount, 0);
    if (totalOut < RULESET_EPSILON) continue;

    const available = Math.max(0, p.netAnnual - floorAnnual);
    if (totalOut > available + RULESET_EPSILON) {
      const factor = available / totalOut;
      shortfalls.push({
        parentId: p.id,
        requiredAnnual: normZero(totalOut),
        availableAnnual: normZero(available),
        shortfallAnnual: normZero(totalOut - available),
        scalingFactor: factor,
      });
      warnings.push({
        code: 'it_subsistence_warning',
        severity: 'warning',
        message: `${p.id}: Outgoing support scaled to ${Math.round(factor * 1000) / 10}% to preserve subsistence floor (${table.subsistenceFloorMonthly} €/mo).`,
        originalTerm: 'Minimo vitale (IT)',
        params: {
          parentId: p.id,
          pct: Math.round(factor * 1000) / 10,
          floorMonthly: table.subsistenceFloorMonthly,
        },
      });

      let newParentTotal = 0;
      for (let idx = 0; idx < perChild.length; idx++) {
        const c = perChild[idx];
        const updatedTransfers = c.transfers.map((t) =>
          t.from === p.id
            ? makeDirectedTransfer(t.from, t.to, t.category, t.annualAmount * factor, t.childId)
            : t,
        );
        const updatedBreakdown: Record<string, V2ChildParentBreakdown> = {};
        for (const [bid, info] of Object.entries(c.parentBreakdown)) {
          if (bid === p.id) {
            const scaledContrib = normZero(info.contribution * factor);
            newParentTotal += scaledContrib;
            updatedBreakdown[bid] = { ...info, contribution: scaledContrib };
          } else {
            updatedBreakdown[bid] = { ...info };
          }
        }
        perChild[idx] = {
          ...c,
          transfers: updatedTransfers,
          parentBreakdown: updatedBreakdown,
          contributionA: updatedBreakdown.parent_a?.contribution ?? 0,
          contributionB: updatedBreakdown.parent_b?.contribution ?? 0,
          totalDemand: normZero(
            Object.values(updatedBreakdown).reduce((s, b) => s + b.contribution, 0),
          ),
        };
      }
      contribByParent[p.id] = normZero(newParentTotal);
    }
  }

  warnings.push({
    code: 'it_sonderbedarf_info',
    severity: 'info',
    message: 'Extraordinary expenses (spese straordinarie) are shared separately from ongoing child maintenance.',
    originalTerm: 'Spese straordinarie (IT)',
  });

  return assembleRulesetResult({
    modelId: 'it_v1',
    currency: 'EUR',
    payload,
    allParents,
    perChild,
    childCountByParent,
    contribByParent,
    warnings,
    trace,
    shortfalls,
    computeSpousalAnnual: (spouseFirst, spouseSecond, baseFirst, baseSecond) => {
      const highIsFirst = baseFirst >= baseSecond;
      const diff = Math.abs(baseFirst - baseSecond);
      const annual = normZero(diff * 0.3);
      if (!warnings.some((w) => w.code === 'it_spousal_sketch_info')) {
        warnings.push({
          code: 'it_spousal_sketch_info',
          severity: 'info',
          message:
            'Italian spousal support sketch: 30% of post-child income difference (individual self-sufficiency / duration factors not modeled).',
          originalTerm: 'Assegno divorzile / mantenimento coniuge (IT)',
        });
      }
      trace.push({
        code: `it_spousal_${spouseFirst}_${spouseSecond}`,
        label: 'IT Ehegattenunterhalt (30%)',
        value: annual,
        formula: `30% × ${Math.round(diff)}`,
      });
      return {
        payer: highIsFirst ? spouseFirst : spouseSecond,
        annualAmount: annual,
        sketchCode: 'it_30',
      };
    },
  });
}

export const itV1Adapter: V2RulesetAdapter = {
  modelId: 'it_v1',
  supportedCountries: ['IT'],
  defaultCurrency: 'EUR',
  calculate: calculateItV1,
  warnings: (payload, context) => calculateItV1(payload, context).warnings,
};
