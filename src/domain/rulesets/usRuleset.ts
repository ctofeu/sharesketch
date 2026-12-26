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
import {
  classifyUsAgeTier,
  fallbackUsAge,
  resolveUsStateOverride,
  resolveUsTable,
} from './tables/usTables';

/**
 * United States child & spousal support sketch (us_v1, USD):
 * No single federal table — uses an Income Shares guideline orientation by default,
 * with local-only state overrides (US-TX, US-NY, US-CA, US-FL, US-IL, US-WA).
 */
export function calculateUsV1(
  payload: V2ScenarioPayload,
  context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveUsTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];
  const shortfalls: RulesetShortfallInfo[] = [];

  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No US reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }

  warnings.push({
    code: 'us_state_law_info',
    severity: 'info',
    message:
      'US child support is governed by state law; default figures use a general Income Shares orientation. Set a local region (e.g. US-CA, US-NY, US-TX) for state-level orientation.',
    originalTerm: 'Income Shares (US)',
  });

  const stateOverride = resolveUsStateOverride(table, context?.localRegion);
  if (stateOverride) {
    warnings.push({
      code: 'us_state_guideline_local',
      severity: 'info',
      message: `State guideline (${stateOverride.label}) applied locally; shared links without region use the general US orientation.`,
      originalTerm: stateOverride.code,
      params: { region: stateOverride.code },
    });
  }

  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const allChildren = getAllV2Children(payload);
  const floorAnnual = table.selfSupportReserveMonthly * 12;

  const childCountByParent: Record<string, number> = {};
  const contribByParent: Record<string, number> = {};
  for (const p of allParents) {
    childCountByParent[p.id] = 0;
    contribByParent[p.id] = 0;
  }

  const perChild: V2ChildCalculation[] = [];

  for (let i = 0; i < allChildren.length; i++) {
    const child = allChildren[i];
    const ageInfo = resolveChildAgeSegments(child, payload.year, classifyUsAgeTier, fallbackUsAge);
    for (const pid of child.parentIds) {
      childCountByParent[pid] = (childCountByParent[pid] ?? 0) + 1;
    }

    if (ageInfo.coarseMapping) {
      warnings.push({
        code: 'age_bracket_coarse_mapping',
        severity: 'warning',
        message: `${child.id}: V1 age bracket mapped coarsely to US tier ${ageInfo.segments[0].tier}; enter birth date for exact tier.`,
        params: { childId: child.id, tier: ageInfo.segments[0].tier },
      });
    }
    if (ageInfo.midYearTransition && ageInfo.switchMonth !== undefined) {
      warnings.push({
        code: 'age_tier_mid_year_transition',
        severity: 'info',
        message: `${child.id}: US age tier changes in month ${ageInfo.switchMonth}/${payload.year}; month-weighted.`,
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

    const otherFirst = parentMap.get(pFirst)?.otherChildObligations ?? 0;
    const otherSecond = parentMap.get(pSecond)?.otherChildObligations ?? 0;
    const inFirst = Math.max(1, allChildren.filter((c) => c.parentIds.includes(pFirst)).length);
    const inSecond = Math.max(1, allChildren.filter((c) => c.parentIds.includes(pSecond)).length);
    const adjFactorFirst = inFirst / (inFirst + otherFirst);
    const adjFactorSecond = inSecond / (inSecond + otherSecond);
    const effNetFirst = netFirst * adjFactorFirst;
    const effNetSecond = netSecond * adjFactorSecond;
    const combinedNet = effNetFirst + effNetSecond;

    let cFirst = 0;
    let cSecond = 0;
    let totalNeed = 0;

    if (stateOverride?.model === 'percentage_of_obligor' && stateOverride.obligorPctByChildren) {
      // Texas style: percentage of each obligor's capped net income, divided by child count
      const capAnnual = (stateOverride.monthlyNetCap ?? 11700) * 12;
      const idxFirst = Math.min(3, inFirst + otherFirst - 1);
      const idxSecond = Math.min(3, inSecond + otherSecond - 1);
      cFirst = normZero(
        (Math.min(netFirst, capAnnual) * stateOverride.obligorPctByChildren[idxFirst]) /
          Math.max(1, inFirst + otherFirst),
      );
      cSecond = normZero(
        (Math.min(netSecond, capAnnual) * stateOverride.obligorPctByChildren[idxSecond]) /
          Math.max(1, inSecond + otherSecond),
      );
      const extras = (child.childcareCostAnnual ?? 0) - (child.ownIncomeAnnual ?? 0);
      if (extras !== 0 && cFirst + cSecond > 0) {
        const ratio = combinedNet > 0 ? effNetFirst / combinedNet : 0.5;
        cFirst = normZero(Math.max(0, cFirst + extras * ratio));
        cSecond = normZero(Math.max(0, cSecond + extras * (1 - ratio)));
      }
      totalNeed = normZero(cFirst + cSecond);
    } else if (stateOverride?.model === 'cssa' && stateOverride.obligorPctByChildren) {
      // New York CSSA: combined capped parental income × statutory child pct
      const cappedCombined = Math.min(combinedNet, stateOverride.combinedAnnualCap ?? 193000);
      const idx = Math.min(3, Math.max(1, allChildren.length) - 1);
      const basePool =
        (cappedCombined * stateOverride.obligorPctByChildren[idx]) /
        Math.max(1, allChildren.length);
      totalNeed = normZero(
        Math.max(0, basePool + (child.childcareCostAnnual ?? 0) - (child.ownIncomeAnnual ?? 0)),
      );
      const ratioFirst = combinedNet > 0 ? effNetFirst / combinedNet : 0.5;
      cFirst = normZero(totalNeed * ratioFirst);
      cSecond = normZero(totalNeed * (1 - ratioFirst));
    } else {
      // General US Income Shares orientation (with optional state costFactor)
      const costFactor = stateOverride?.costFactor ?? 1;
      let baseNeedAnnual = 0;
      if (combinedNet > 0) {
        for (const seg of ageInfo.segments) {
          const minAnnual = table.minNeedMonthly[seg.tier] * 12 * costFactor;
          const maxAnnual = table.maxNeedMonthly[seg.tier] * 12 * costFactor;
          const pctIdx = Math.min(3, Math.max(1, allChildren.length) - 1);
          const perChildPct =
            (table.incomeSharesPctByChildren[pctIdx] / Math.max(1, allChildren.length)) * costFactor;
          baseNeedAnnual += Math.min(maxAnnual, Math.max(minAnnual, combinedNet * perChildPct)) * seg.weight;
        }
      }
      totalNeed = normZero(
        Math.max(0, baseNeedAnnual + (child.childcareCostAnnual ?? 0) - (child.ownIncomeAnnual ?? 0)),
      );
      const ratioFirst = combinedNet > 0 ? effNetFirst / combinedNet : 0.5;
      cFirst = normZero(totalNeed * ratioFirst);
      cSecond = normZero(totalNeed * (1 - ratioFirst));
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
      code: `us_child_${child.id}`,
      label: `${child.id} (${stateOverride ? stateOverride.code : 'US Income Shares'})`,
      value: normZero(transfers.reduce((sum, t) => sum + t.annualAmount, 0)),
      formula: `Need $${Math.round(totalNeed)}/yr`,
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
        code: 'us_subsistence_warning',
        severity: 'warning',
        message: `${p.id}: Outgoing support scaled to ${Math.round(factor * 1000) / 10}% to preserve self-support reserve ($${table.selfSupportReserveMonthly}/mo).`,
        originalTerm: 'Self-support reserve (US)',
        params: {
          parentId: p.id,
          pct: Math.round(factor * 1000) / 10,
          floorMonthly: table.selfSupportReserveMonthly,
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
    code: 'us_sonderbedarf_info',
    severity: 'info',
    message:
      'Uninsured medical expenses, extracurriculars, and college costs are typically allocated separately by income share.',
    originalTerm: 'Add-on expenses (US)',
  });

  return assembleRulesetResult({
    modelId: 'us_v1',
    currency: 'USD',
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
      if (!warnings.some((w) => w.code === 'us_spousal_sketch_info')) {
        warnings.push({
          code: 'us_spousal_sketch_info',
          severity: 'info',
          message:
            'US alimony / spousal support sketch: 30% of post-child difference (varies substantially by state and marriage length).',
          originalTerm: 'Alimony / spousal support (US)',
        });
      }
      trace.push({
        code: `us_spousal_${spouseFirst}_${spouseSecond}`,
        label: 'US Alimony (sketch)',
        value: annual,
        formula: `30% × ${Math.round(diff)}`,
      });
      return {
        payer: highIsFirst ? spouseFirst : spouseSecond,
        annualAmount: annual,
        sketchCode: 'us_30',
      };
    },
  });
}

export const usV1Adapter: V2RulesetAdapter = {
  modelId: 'us_v1',
  supportedCountries: ['US'],
  defaultCurrency: 'USD',
  calculate: calculateUsV1,
  warnings: (payload, context) => calculateUsV1(payload, context).warnings,
};
