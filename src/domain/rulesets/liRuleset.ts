import {
  getAllV2Children,
  getAllV2Parents,
  getAllV2Spousals,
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
  classifyLiAgeTier,
  fallbackLiAge,
  LI_BASE_PCT,
  LI_LUXUSGRENZE_MULTIPLIER,
  resolveLiTable,
  type LiYearTable,
} from './tables/liTables';

function computeParentAnnualLi(
  parentNetAnnual: number,
  segments: readonly { tier: keyof typeof LI_BASE_PCT; age: number; weight: number }[],
  competingChildAges: readonly number[],
  extraCompetingChildren: number,
  extraCompeting10Plus: number,
  spouseDeductionPct: number,
  table: LiYearTable,
): { annualAmount: number; effectivePct: number; cappedByLuxus: boolean } {
  let rawPct = 0;
  let luxusAnnual = 0;
  for (const seg of segments) {
    rawPct += LI_BASE_PCT[seg.tier] * seg.weight;
    luxusAnnual +=
      table.regelbedarfMonthly[seg.tier] * 12 * LI_LUXUSGRENZE_MULTIPLIER[seg.tier] * seg.weight;
  }

  let deduction = spouseDeductionPct;
  for (const otherAge of competingChildAges) {
    deduction += otherAge < 10 ? 1 : 2;
  }
  deduction += Math.max(0, extraCompetingChildren) * 1;
  deduction += Math.max(0, extraCompeting10Plus) * 2;

  const effectivePct = Math.max(10, Math.round((rawPct - deduction) * 100) / 100);
  const uncapped = normZero(Math.max(0, parentNetAnnual) * (effectivePct / 100));
  const capped = uncapped > luxusAnnual + RULESET_EPSILON;
  return {
    annualAmount: capped ? normZero(luxusAnnual) : uncapped,
    effectivePct,
    cappedByLuxus: capped,
  };
}

/**
 * Liechtenstein child & spousal support sketch (li_v1, CHF):
 * Oriented on FL ABGB § 140 & OGH practice (percentage method with competing
 * deductions, Luxusgrenze, Existenzminimum check, and maintenance-neutral AHV-IV-FAK).
 */
export function calculateLiV1(
  payload: V2ScenarioPayload,
  _context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveLiTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];
  const shortfalls: RulesetShortfallInfo[] = [];

  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No LI reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }

  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const allChildren = getAllV2Children(payload);
  const allSpousals = getAllV2Spousals(payload);

  const resolvedAges = allChildren.map((child) =>
    resolveChildAgeSegments(child, payload.year, classifyLiAgeTier, fallbackLiAge),
  );

  const childCountByParent: Record<string, number> = {};
  const contribByParent: Record<string, number> = {};
  for (const p of allParents) {
    childCountByParent[p.id] = 0;
    contribByParent[p.id] = 0;
  }

  const spouseDeductionForParent = (parentId: string): number => {
    const net = parentMap.get(parentId)?.netAnnual ?? 0;
    for (const sp of allSpousals) {
      if (!sp.spouseIds.includes(parentId)) continue;
      const otherId = sp.spouseIds[0] === parentId ? sp.spouseIds[1] : sp.spouseIds[0];
      const otherNet = parentMap.get(otherId)?.netAnnual ?? 0;
      if (otherNet <= RULESET_EPSILON && net > 0) return 3;
      if (otherNet < net) return 1;
    }
    return 0;
  };

  const perChild: V2ChildCalculation[] = [];

  for (let i = 0; i < allChildren.length; i++) {
    const child = allChildren[i];
    const ageInfo = resolvedAges[i];
    for (const pid of child.parentIds) {
      childCountByParent[pid] = (childCountByParent[pid] ?? 0) + 1;
    }

    if (ageInfo.coarseMapping) {
      warnings.push({
        code: 'age_bracket_coarse_mapping',
        severity: 'warning',
        message: `${child.id}: V1 age bracket mapped coarsely to LI tier ${ageInfo.segments[0].tier}; enter birth date for exact tier.`,
        params: { childId: child.id, tier: ageInfo.segments[0].tier },
      });
    }
    if (ageInfo.midYearTransition && ageInfo.switchMonth !== undefined) {
      warnings.push({
        code: 'age_tier_mid_year_transition',
        severity: 'info',
        message: `${child.id}: LI age tier changes in month ${ageInfo.switchMonth}/${payload.year}; month-weighted.`,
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
    const parentFirst = parentMap.get(pFirst)!;
    const parentSecond = parentMap.get(pSecond)!;

    const competingFirst = allChildren
      .map((other, idx) => ({ other, idx }))
      .filter(({ other, idx }) => idx !== i && other.parentIds.includes(pFirst))
      .map(({ idx }) => resolvedAges[idx].representativeAge);
    const competingSecond = allChildren
      .map((other, idx) => ({ other, idx }))
      .filter(({ other, idx }) => idx !== i && other.parentIds.includes(pSecond))
      .map(({ idx }) => resolvedAges[idx].representativeAge);

    const calcFirst = computeParentAnnualLi(
      parentFirst.netAnnual,
      ageInfo.segments,
      competingFirst,
      parentFirst.otherChildObligations ?? 0,
      parentFirst.otherChildObligations10Plus ?? 0,
      spouseDeductionForParent(pFirst),
      table,
    );
    const calcSecond = computeParentAnnualLi(
      parentSecond.netAnnual,
      ageInfo.segments,
      competingSecond,
      parentSecond.otherChildObligations ?? 0,
      parentSecond.otherChildObligations10Plus ?? 0,
      spouseDeductionForParent(pSecond),
      table,
    );

    if (calcFirst.cappedByLuxus || calcSecond.cappedByLuxus) {
      warnings.push({
        code: 'li_luxusgrenze_cap',
        severity: 'info',
        message: `${child.id}: Capped at LI Luxusgrenze (${ageInfo.segments[0].tier}).`,
        originalTerm: 'Luxusgrenze (FL)',
        params: { childId: child.id },
      });
    }

    const ownIncomeAnnual = child.ownIncomeAnnual ?? 0;
    const cFirst = calcFirst.annualAmount;
    const cSecond = calcSecond.annualAmount;
    const totalDemand = normZero(cFirst + cSecond);
    const transfers = [];
    const parentBreakdown: Record<string, V2ChildParentBreakdown> = {};
    let direction: V2ChildCalculation['direction'] = 'balanced';
    let expFirst = 0;
    let expSecond = 0;
    let deltaFirst = 0;
    let deltaSecond = 0;

    if (child.payoutMode === 'direct_to_child') {
      const ratio = totalDemand > 0 ? cFirst / totalDemand : 0.5;
      const d1 = normZero(Math.max(0, cFirst - ownIncomeAnnual * ratio));
      const d2 = normZero(Math.max(0, cSecond - ownIncomeAnnual * (1 - ratio)));
      contribByParent[pFirst] += d1;
      contribByParent[pSecond] += d2;
      if (d1 >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pFirst, child.id, 'child', d1, child.id));
      }
      if (d2 >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pSecond, child.id, 'child', d2, child.id));
      }
      direction = 'direct_to_child';
    } else if (shareFirst >= 0.35 && shareFirst <= 0.65) {
      expFirst = normZero(totalDemand * shareFirst);
      expSecond = normZero(totalDemand * shareSecond);
      deltaFirst = normZero(cFirst - expFirst);
      deltaSecond = normZero(cSecond - expSecond);
      const netCash = normZero(Math.max(0, Math.abs(deltaFirst) - ownIncomeAnnual * 0.5));
      if (deltaFirst >= RULESET_EPSILON) {
        contribByParent[pFirst] += netCash;
        if (netCash >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', netCash, child.id));
          direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
        }
      } else if (-deltaFirst >= RULESET_EPSILON) {
        contribByParent[pSecond] += netCash;
        if (netCash >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(pSecond, pFirst, 'child', netCash, child.id));
          direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'b_to_a' : 'multi_parent';
        }
      }
      warnings.push({
        code: 'li_wechselmodell_info',
        severity: 'info',
        message: `${child.id}: Shared care (${Math.round(shareFirst * 100)}/${Math.round(shareSecond * 100)}) settled via proportional offset.`,
        originalTerm: 'Betreuungsmodell (FL)',
        params: { childId: child.id },
      });
    } else {
      expFirst = normZero(totalDemand * shareFirst);
      expSecond = normZero(totalDemand * shareSecond);
      deltaFirst = normZero(cFirst - expFirst);
      deltaSecond = normZero(cSecond - expSecond);
      if (shareFirst < shareSecond) {
        const cashAmount = normZero(Math.max(0, cFirst - ownIncomeAnnual));
        contribByParent[pFirst] += cashAmount;
        if (cashAmount >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', cashAmount, child.id));
          direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
        }
      } else {
        const cashAmount = normZero(Math.max(0, cSecond - ownIncomeAnnual));
        contribByParent[pSecond] += cashAmount;
        if (cashAmount >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(pSecond, pFirst, 'child', cashAmount, child.id));
          direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'b_to_a' : 'multi_parent';
        }
      }
    }

    parentBreakdown[pFirst] = {
      pct: calcFirst.effectivePct,
      contribution: cFirst,
      careShare: shareFirst,
      expectedByCare: expFirst,
      delta: deltaFirst,
    };
    parentBreakdown[pSecond] = {
      pct: calcSecond.effectivePct,
      contribution: cSecond,
      careShare: shareSecond,
      expectedByCare: expSecond,
      delta: deltaSecond,
    };

    trace.push({
      code: `li_child_${child.id}`,
      label: `${child.id} (LI ${ageInfo.segments.map((s) => `${s.tier}:${Math.round(s.weight * 12)}m`).join('+')})`,
      value: normZero(transfers.reduce((sum, t) => sum + t.annualAmount, 0)),
      formula: `${pFirst} ${calcFirst.effectivePct}% / ${pSecond} ${calcSecond.effectivePct}%`,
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

  // Informational Existenzminimum check per parent
  const floorAnnual = table.existenzminimumMonthlyInfo * 12;
  for (const p of allParents) {
    const out = contribByParent[p.id] ?? 0;
    if (out > 0 && p.netAnnual - out < floorAnnual) {
      warnings.push({
        code: 'li_existenzminimum_warning',
        severity: 'warning',
        message: `${p.id}: Remaining net after child support falls below LI Existenzminimum sketch (${table.existenzminimumMonthlyInfo} CHF/mo).`,
        originalTerm: 'Existenzminimum (FL)',
        params: { parentId: p.id, floorMonthly: table.existenzminimumMonthlyInfo },
      });
      shortfalls.push({
        parentId: p.id,
        requiredAnnual: normZero(out),
        availableAnnual: normZero(Math.max(0, p.netAnnual - floorAnnual)),
        shortfallAnnual: normZero(floorAnnual - (p.netAnnual - out)),
        scalingFactor: 1,
      });
    }
  }

  const lowIncomeParents = allParents
    .filter((p) => (childCountByParent[p.id] ?? 0) > 0 && (p.netAnnual <= 0 || p.netAnnual < floorAnnual))
    .map((p) => p.id);
  const anspannungTriggered = lowIncomeParents.length > 0 || shortfalls.length > 0;
  warnings.push({
    code: 'li_anspannung_info',
    severity: anspannungTriggered ? 'warning' : 'info',
    message: anspannungTriggered
      ? `Anspannungsgrundsatz FL (${lowIncomeParents.join(', ')}): Imputed earning capacity may apply.`
      : 'Anspannungsgrundsatz FL (§ 140 ABGB FL): Imputed reasonable earning capacity is not simulated automatically.',
    originalTerm: 'Anspannungsgrundsatz (§ 140 ABGB FL)',
    params: {
      triggered: anspannungTriggered ? 1 : 0,
      ...(lowIncomeParents.length > 0 ? { parentIds: lowIncomeParents.join(',') } : {}),
    },
  });

  warnings.push({
    code: 'li_sonderbedarf_info',
    severity: 'info',
    message: 'Sonderbedarf (FL) is separate from ongoing percentage-based maintenance.',
    originalTerm: 'Sonderbedarf (FL)',
  });

  return assembleRulesetResult({
    modelId: 'li_v1',
    currency: 'CHF',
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
      const high = highIsFirst ? baseFirst : baseSecond;
      const low = highIsFirst ? baseSecond : baseFirst;
      const isSingleEarner = low <= RULESET_EPSILON;
      const annual = isSingleEarner ? high * 0.33 : Math.max(0, (high + low) * 0.4 - low);
      const sketchCode = isSingleEarner ? 'li_33' : 'li_40';
      if (!warnings.some((w) => w.code === 'li_spousal_sketch_info')) {
        warnings.push({
          code: 'li_spousal_sketch_info',
          severity: 'info',
          message:
            'Liechtenstein spousal support sketch (ABGB FL / EheG FL): 33% (single earner) or 40% combined minus own income.',
          originalTerm: 'Ehegattenunterhalt FL (33 % / 40 %)',
        });
      }
      trace.push({
        code: `li_spousal_${spouseFirst}_${spouseSecond}`,
        label: `LI Ehegattenunterhalt (${isSingleEarner ? '33%' : '40%'})`,
        value: normZero(annual),
        formula: isSingleEarner
          ? `33% × ${Math.round(high)}`
          : `40% × (${Math.round(high)} + ${Math.round(low)}) − ${Math.round(low)}`,
      });
      return {
        payer: highIsFirst ? spouseFirst : spouseSecond,
        annualAmount: normZero(annual),
        sketchCode,
      };
    },
  });
}

export const liV1Adapter: V2RulesetAdapter = {
  modelId: 'li_v1',
  supportedCountries: ['LI'],
  defaultCurrency: 'CHF',
  calculate: calculateLiV1,
  warnings: (payload, context) => calculateLiV1(payload, context).warnings,
};
