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
  classifyNlAgeTier,
  fallbackNlAge,
  resolveNlTable,
  resolveNlZorgkortingPct,
} from './tables/nlTables';

function computeParentDraagkrachtAnnual(
  netAnnual: number,
  table: ReturnType<typeof resolveNlTable>['table'],
  totalChildrenCount: number,
): number {
  const netMo = Math.max(0, netAnnual) / 12;
  if (netMo <= 0) return 0;
  const woonbudgetMo = netMo * table.woonbudgetPct;
  const minDkMo =
    totalChildrenCount >= 2
      ? table.minDraagkrachtMonthly.multiChild
      : table.minDraagkrachtMonthly.oneChild;
  const rawDkMo =
    table.draagkrachtFactor * (netMo - (table.draagkrachtloosMonthly + woonbudgetMo));
  const dkMo = Math.max(minDkMo, rawDkMo);
  return normZero(dkMo * 12);
}

/**
 * Netherlands child & spousal support sketch (nl_v1, EUR):
 * Oriented on Tremanormen (behoefte, draagkracht, zorgkorting) and SVB Kinderbijslag.
 */
export function calculateNlV1(
  payload: V2ScenarioPayload,
  _context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveNlTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];
  const shortfalls: RulesetShortfallInfo[] = [];

  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No NL reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }

  warnings.push({
    code: 'nl_tremanormen_info',
    severity: 'info',
    message:
      'Values follow a non-binding Dutch Tremanormen sketch (behoefte, draagkracht with 30% woonbudget, and zorgkorting).',
    originalTerm: 'Tremanormen / Kinderalimentatie',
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

  const perChild: V2ChildCalculation[] = [];

  for (let i = 0; i < allChildren.length; i++) {
    const child = allChildren[i];
    const ageInfo = resolveChildAgeSegments(child, payload.year, classifyNlAgeTier, fallbackNlAge);
    for (const pid of child.parentIds) {
      childCountByParent[pid] = (childCountByParent[pid] ?? 0) + 1;
    }

    if (ageInfo.coarseMapping) {
      warnings.push({
        code: 'age_bracket_coarse_mapping',
        severity: 'warning',
        message: `${child.id}: V1 age bracket mapped coarsely to NL tier ${ageInfo.segments[0].tier}; enter birth date for exact tier.`,
        params: { childId: child.id, tier: ageInfo.segments[0].tier },
      });
    }
    if (ageInfo.midYearTransition && ageInfo.switchMonth !== undefined) {
      warnings.push({
        code: 'age_tier_mid_year_transition',
        severity: 'info',
        message: `${child.id}: NL age tier changes in month ${ageInfo.switchMonth}/${payload.year}; month-weighted.`,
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
    const combinedNet = netFirst + netSecond;

    let baseNeedAnnual = 0;
    if (combinedNet > 0) {
      for (const seg of ageInfo.segments) {
        const minAnnual = table.minNeedMonthly[seg.tier] * 12;
        const maxAnnual = table.maxNeedMonthly[seg.tier] * 12;
        const raw = combinedNet * table.behoeftePct[seg.tier];
        baseNeedAnnual += Math.min(maxAnnual, Math.max(minAnnual, raw)) * seg.weight;
      }
    }
    const totalNeed = normZero(
      Math.max(0, baseNeedAnnual + (child.childcareCostAnnual ?? 0) - (child.ownIncomeAnnual ?? 0)),
    );

    const totalKidsFirst = Math.max(
      1,
      allChildren.filter((c) => c.parentIds.includes(pFirst)).length +
        (parentMap.get(pFirst)?.otherChildObligations ?? 0),
    );
    const totalKidsSecond = Math.max(
      1,
      allChildren.filter((c) => c.parentIds.includes(pSecond)).length +
        (parentMap.get(pSecond)?.otherChildObligations ?? 0),
    );
    const dkFirstPerChild =
      computeParentDraagkrachtAnnual(netFirst, table, totalKidsFirst) / totalKidsFirst;
    const dkSecondPerChild =
      computeParentDraagkrachtAnnual(netSecond, table, totalKidsSecond) / totalKidsSecond;
    const totalDk = dkFirstPerChild + dkSecondPerChild;

    let cFirst = 0;
    let cSecond = 0;
    if (totalDk > RULESET_EPSILON && totalNeed > RULESET_EPSILON) {
      const effectivePool = Math.min(totalNeed, totalDk);
      cFirst = normZero(effectivePool * (dkFirstPerChild / totalDk));
      cSecond = normZero(effectivePool * (dkSecondPerChild / totalDk));
      if (totalDk + RULESET_EPSILON < totalNeed) {
        const factor = totalDk / totalNeed;
        shortfalls.push({
          parentId: dkFirstPerChild <= dkSecondPerChild ? pFirst : pSecond,
          requiredAnnual: totalNeed,
          availableAnnual: normZero(totalDk),
          shortfallAnnual: normZero(totalNeed - totalDk),
          scalingFactor: factor,
        });
        warnings.push({
          code: 'nl_draagkracht_shortfall',
          severity: 'warning',
          message: `${child.id}: Combined draagkracht (${Math.round(totalDk)} €/yr) is below child need (${Math.round(totalNeed)} €/yr); capped proportionally.`,
          originalTerm: 'Draagkrachttekort (NL)',
          params: {
            childId: child.id,
            pct: Math.round(factor * 1000) / 10,
          },
        });
      }
    }

    const effectiveDemand = normZero(cFirst + cSecond);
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
      // Apply zorgkorting orientation: payer receives care discount proportional to care share
      const zkFirst = resolveNlZorgkortingPct(shareFirst);
      const zkSecond = resolveNlZorgkortingPct(shareSecond);
      if (shareFirst <= shareSecond) {
        const careCredit = normZero(effectiveDemand * zkFirst);
        const payable = normZero(Math.max(0, cFirst - careCredit));
        expFirst = normZero(cFirst - payable);
        expSecond = normZero(effectiveDemand - expFirst);
        deltaFirst = payable;
        deltaSecond = -payable;
        if (payable >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', payable, child.id));
          direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
        }
      } else {
        const careCredit = normZero(effectiveDemand * zkSecond);
        const payable = normZero(Math.max(0, cSecond - careCredit));
        expSecond = normZero(cSecond - payable);
        expFirst = normZero(effectiveDemand - expSecond);
        deltaSecond = payable;
        deltaFirst = -payable;
        if (payable >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(pSecond, pFirst, 'child', payable, child.id));
          direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'b_to_a' : 'multi_parent';
        }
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
      code: `nl_child_${child.id}`,
      label: `${child.id} (NL Tremanormen)`,
      value: normZero(transfers.reduce((sum, t) => sum + t.annualAmount, 0)),
      formula: `Behoefte ${Math.round(totalNeed)} €/J · Draagkracht ${Math.round(dkFirstPerChild)}/${Math.round(dkSecondPerChild)} €/J`,
    });

    perChild.push({
      childId: child.id,
      ...(child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
      payoutMode: child.payoutMode,
      pctA: parentBreakdown.parent_a?.pct ?? 0,
      pctB: parentBreakdown.parent_b?.pct ?? 0,
      contributionA: parentBreakdown.parent_a?.contribution ?? 0,
      contributionB: parentBreakdown.parent_b?.contribution ?? 0,
      totalDemand: effectiveDemand,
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
    code: 'nl_sonderbedarf_info',
    severity: 'info',
    message:
      'Extraordinary expenses (buitengewone kosten) are shared separately alongside ongoing child support.',
    originalTerm: 'Buitengewone kosten (NL)',
  });

  return assembleRulesetResult({
    modelId: 'nl_v1',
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
      if (!warnings.some((w) => w.code === 'nl_spousal_sketch_info')) {
        warnings.push({
          code: 'nl_spousal_sketch_info',
          severity: 'info',
          message:
            'Dutch spousal support sketch (partneralimentatie): 30% of post-child difference (statutory duration limits excluded).',
          originalTerm: 'Partneralimentatie (NL)',
        });
      }
      trace.push({
        code: `nl_spousal_${spouseFirst}_${spouseSecond}`,
        label: 'NL Partneralimentatie (Skizze)',
        value: annual,
        formula: `30% × ${Math.round(diff)}`,
      });
      return {
        payer: highIsFirst ? spouseFirst : spouseSecond,
        annualAmount: annual,
        sketchCode: 'nl_30',
      };
    },
  });
}

export const nlV1Adapter: V2RulesetAdapter = {
  modelId: 'nl_v1',
  supportedCountries: ['NL'],
  defaultCurrency: 'EUR',
  calculate: calculateNlV1,
  warnings: (payload, context) => calculateNlV1(payload, context).warnings,
};
