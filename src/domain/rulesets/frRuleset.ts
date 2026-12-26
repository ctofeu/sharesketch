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
  RULESET_EPSILON,
} from './shared';
import {
  classifyFrAmplitude,
  resolveFrTable,
  resolveFrTablePct,
} from './tables/frTables';

/**
 * France child & spousal support sketch (fr_v1, EUR):
 * Oriented on the Ministère de la Justice "Table de référence" (pension alimentaire),
 * RSA socle subsistence floor, and care-amplitude tiers (réduit / classique / alterné).
 */
export function calculateFrV1(
  payload: V2ScenarioPayload,
  _context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveFrTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];
  const shortfalls: RulesetShortfallInfo[] = [];

  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No FR reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }

  warnings.push({
    code: 'fr_table_reference_info',
    severity: 'info',
    message:
      'Values follow the non-binding French Ministère de la Justice reference table (pension alimentaire) based on revenu disponible above RSA socle.',
    originalTerm: 'Table de référence (pension alimentaire)',
  });

  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const allChildren = getAllV2Children(payload);
  const rsaAnnual = table.rsaSocleMonthly * 12;

  if (allChildren.length < 2) {
    warnings.push({
      code: 'fr_caf_from_two_children_info',
      severity: 'info',
      message:
        'In France, base CAF Allocations familiales start at 2 dependent children (0 € for a single child).',
      originalTerm: 'Allocations familiales (CAF)',
    });
  }

  const childCountByParent: Record<string, number> = {};
  const contribByParent: Record<string, number> = {};
  for (const p of allParents) {
    childCountByParent[p.id] = 0;
    contribByParent[p.id] = 0;
  }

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
    const dispFirst = Math.max(0, netFirst - rsaAnnual);
    const dispSecond = Math.max(0, netSecond - rsaAnnual);

    const inScenarioFirst = allChildren.filter((c) => c.parentIds.includes(pFirst)).length;
    const inScenarioSecond = allChildren.filter((c) => c.parentIds.includes(pSecond)).length;
    const totalKidsFirst = Math.max(1, inScenarioFirst + (parentMap.get(pFirst)?.otherChildObligations ?? 0));
    const totalKidsSecond = Math.max(1, inScenarioSecond + (parentMap.get(pSecond)?.otherChildObligations ?? 0));

    const ampFirst = classifyFrAmplitude(shareFirst);
    const ampSecond = classifyFrAmplitude(shareSecond);
    const pctFirst = resolveFrTablePct(table, ampFirst, totalKidsFirst);
    const pctSecond = resolveFrTablePct(table, ampSecond, totalKidsSecond);

    let cFirst = normZero(dispFirst * pctFirst);
    let cSecond = normZero(dispSecond * pctSecond);

    // Adjust proportionally if childcare cost or child own income is entered
    const childcareAnnual = child.childcareCostAnnual ?? 0;
    const ownIncomeAnnual = child.ownIncomeAnnual ?? 0;
    if (childcareAnnual > 0) {
      const sumDisp = dispFirst + dispSecond;
      const ratioFirst = sumDisp > 0 ? dispFirst / sumDisp : 0.5;
      cFirst = normZero(cFirst + childcareAnnual * ratioFirst);
      cSecond = normZero(cSecond + childcareAnnual * (1 - ratioFirst));
    }
    if (ownIncomeAnnual > 0 && cFirst + cSecond > 0) {
      const totalBefore = cFirst + cSecond;
      const factor = Math.max(0, (totalBefore - ownIncomeAnnual) / totalBefore);
      cFirst = normZero(cFirst * factor);
      cSecond = normZero(cSecond * factor);
    }

    const totalNeed = normZero(cFirst + cSecond);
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
      // Lower-care parent pays the table amount reduced by proportional share of higher-care parent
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
      pct: Math.round(pctFirst * 1000) / 10,
      contribution: cFirst,
      careShare: shareFirst,
      expectedByCare: expFirst,
      delta: deltaFirst,
    };
    parentBreakdown[pSecond] = {
      pct: Math.round(pctSecond * 1000) / 10,
      contribution: cSecond,
      careShare: shareSecond,
      expectedByCare: expSecond,
      delta: deltaSecond,
    };

    trace.push({
      code: `fr_child_${child.id}`,
      label: `${child.id} (FR Table de référence)`,
      value: normZero(transfers.reduce((sum, t) => sum + t.annualAmount, 0)),
      formula: `${Math.round(pctFirst * 1000) / 10}% (${ampFirst}, ${totalKidsFirst} k.) / ${Math.round(pctSecond * 1000) / 10}% (${ampSecond}, ${totalKidsSecond} k.)`,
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

  // RSA subsistence floor scaling per parent across outgoing transfers
  for (const p of allParents) {
    const outgoing = perChild.flatMap((c) => c.transfers.filter((t) => t.from === p.id));
    const totalOut = outgoing.reduce((s, t) => s + t.annualAmount, 0);
    if (totalOut < RULESET_EPSILON) continue;

    const available = Math.max(0, p.netAnnual - rsaAnnual);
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
        code: 'fr_subsistence_warning',
        severity: 'warning',
        message: `${p.id}: Outgoing support scaled to ${Math.round(factor * 1000) / 10}% to preserve RSA socle (${table.rsaSocleMonthly} €/mo).`,
        originalTerm: 'RSA socle (minimum vital)',
        params: {
          parentId: p.id,
          pct: Math.round(factor * 1000) / 10,
          floorMonthly: table.rsaSocleMonthly,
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
    code: 'fr_sonderbedarf_info',
    severity: 'info',
    message:
      'Extraordinary expenses (frais exceptionnels: orthodontics, school trips, extracurriculars) are shared separately.',
    originalTerm: 'Frais exceptionnels (FR)',
  });

  return assembleRulesetResult({
    modelId: 'fr_v1',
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
      if (!warnings.some((w) => w.code === 'fr_spousal_sketch_info')) {
        warnings.push({
          code: 'fr_spousal_sketch_info',
          severity: 'info',
          message:
            'French spousal support orientation (prestation compensatoire / devoir de secours): 30% of post-child difference (individual duration/wealth factors excluded).',
          originalTerm: 'Prestation compensatoire (FR)',
        });
      }
      trace.push({
        code: `fr_spousal_${spouseFirst}_${spouseSecond}`,
        label: 'FR Prestation compensatoire (Skizze)',
        value: annual,
        formula: `30% × ${Math.round(diff)}`,
      });
      return {
        payer: highIsFirst ? spouseFirst : spouseSecond,
        annualAmount: annual,
        sketchCode: 'fr_30',
      };
    },
  });
}

export const frV1Adapter: V2RulesetAdapter = {
  modelId: 'fr_v1',
  supportedCountries: ['FR'],
  defaultCurrency: 'EUR',
  calculate: calculateFrV1,
  warnings: (payload, context) => calculateFrV1(payload, context).warnings,
};
