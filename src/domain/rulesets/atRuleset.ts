import { isValidRegionCode } from '../countryPeriods';
import type { AgeBracket } from '../types';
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
  AT_BASE_PCT,
  AT_LUXUSGRENZE_MULTIPLIER,
  classifyAtAgeTier,
  classifyAtRegelbedarfTier,
  resolveAtTable,
  type AtAgeTier,
} from './tables/atTables';

function fallbackAtAge(bracket: AgeBracket | undefined): {
  tier: AtAgeTier;
  age: number;
  coarse: boolean;
} {
  switch (bracket) {
    case '0-2':
      return { tier: '0-5', age: 1, coarse: false };
    case '3-9':
      return { tier: '6-9', age: 7, coarse: true };
    case '10-18':
      return { tier: '10-14', age: 12, coarse: true };
    case '19+':
      return { tier: '15+', age: 20, coarse: false };
    default:
      return { tier: '10-14', age: 12, coarse: true };
  }
}

function buildAtWarnings(
  payload: V2ScenarioPayload,
  context?: RulesetContext,
): RulesetWarning[] {
  const warnings: RulesetWarning[] = [];
  const { fallbackUsed, table } = resolveAtTable(payload.year);
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No AT Regelbedarf table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }
  if (context?.localRegion && isValidRegionCode(context.localRegion)) {
    warnings.push({
      code: 'local_region_not_exported',
      severity: 'info',
      message: `Local region ${context.localRegion} stays strictly local (AT rates apply federally).`,
      params: { region: context.localRegion },
    });
  }
  return warnings;
}

export function calculateAtV1(
  payload: V2ScenarioPayload,
  context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table } = resolveAtTable(payload.year);
  const warnings = buildAtWarnings(payload, context);
  const trace: RulesetTraceStep[] = [];
  const shortfalls: RulesetShortfallInfo[] = [];

  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const allChildren = getAllV2Children(payload);
  const allSpousals = getAllV2Spousals(payload);

  // Pre-resolve ages for competing-obligation counts
  const resolvedAges = allChildren.map((child) =>
    resolveChildAgeSegments(child, payload.year, classifyAtAgeTier, fallbackAtAge),
  );

  // Count competing deductions per parent from sibling children & active spousal claims
  const childCountByParent: Record<string, number> = {};
  const contribByParent: Record<string, number> = {};
  for (const p of allParents) {
    childCountByParent[p.id] = 0;
    contribByParent[p.id] = 0;
  }

  const perChild: V2ChildCalculation[] = [];

  const competingDeductionFor = (parentId: string, currentChildIndex: number): number => {
    let deduction = 0;
    for (let j = 0; j < allChildren.length; j++) {
      if (j === currentChildIndex) continue;
      if (!allChildren[j].parentIds.includes(parentId)) continue;
      const siblingAge = resolvedAges[j].representativeAge;
      deduction += siblingAge < 10 ? 1 : 2;
    }
    const parent = parentMap.get(parentId);
    const externalUnder10 = parent?.otherChildObligations ?? 0;
    const external10Plus = parent?.otherChildObligations10Plus ?? 0;
    if (externalUnder10 > 0) deduction += externalUnder10 * 1;
    if (external10Plus > 0) deduction += external10Plus * 2;

    for (const sp of allSpousals) {
      if (!sp.spouseIds.includes(parentId)) continue;
      const otherId = sp.spouseIds[0] === parentId ? sp.spouseIds[1] : sp.spouseIds[0];
      const payerNet = parent?.netAnnual ?? 0;
      const otherNet = parentMap.get(otherId)?.netAnnual ?? 0;
      if (otherNet <= 0 && payerNet > 0) deduction += 3;
      else if (payerNet > 0 && otherNet < payerNet * 0.5) deduction += 2;
    }
    return deduction;
  };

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
        message: `${child.id}: V1 age bracket mapped to AT tier ${ageInfo.segments[0].tier}; enter birth date for exact tier.`,
        params: { childId: child.id, tier: ageInfo.segments[0].tier },
      });
    }
    if (ageInfo.midYearTransition && ageInfo.switchMonth !== undefined) {
      warnings.push({
        code: 'age_tier_mid_year_transition',
        severity: 'info',
        message: `${child.id}: AT tier changes in month ${ageInfo.switchMonth}/${payload.year}; month-weighted.`,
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
      const fallback = computeMultiParentFallbackChild(child, parentMap);
      for (const pid of child.parentIds) {
        contribByParent[pid] = (contribByParent[pid] ?? 0) + (fallback.parentBreakdown[pid]?.contribution ?? 0);
      }
      perChild.push(fallback);
      continue;
    }

    const [pFirst, pSecond] = child.parentIds;
    const shareFirst = child.parentShares[pFirst] ?? 0;
    const shareSecond = child.parentShares[pSecond] ?? 0;
    const ownIncomeAnnual = child.ownIncomeAnnual ?? 0;

    if (ownIncomeAnnual > 0) {
      warnings.push({
        code: 'at_own_income_applied',
        severity: 'info',
        message: `${child.id}: Own income reduces AT obligation proportionally.`,
      });
    }

    const rawContribFor = (pid: string): { effectivePct: number; rawAnnual: number; capAnnual: number; capped: boolean } => {
      const net = parentMap.get(pid)?.netAnnual ?? 0;
      const deduction = competingDeductionFor(pid, i);
      let rawAnnual = 0;
      let capAnnual = 0;
      let weightedPct = 0;

      for (const seg of ageInfo.segments) {
        const basePct = AT_BASE_PCT[seg.tier];
        const effPct = Math.max(0, basePct - deduction);
        const rbTier = classifyAtRegelbedarfTier(seg.age);
        const rbMonthly = table.regelbedarfMonthly[rbTier];
        const mult = AT_LUXUSGRENZE_MULTIPLIER[seg.tier];
        weightedPct += effPct * seg.weight;
        rawAnnual += net * (effPct / 100) * seg.weight;
        capAnnual += rbMonthly * 12 * mult * seg.weight;
      }

      const capped = rawAnnual > capAnnual + RULESET_EPSILON;
      return {
        effectivePct: normZero(weightedPct),
        rawAnnual: normZero(capped ? capAnnual : rawAnnual),
        capAnnual: normZero(capAnnual),
        capped,
      };
    };

    const calcFirst = rawContribFor(pFirst);
    const calcSecond = rawContribFor(pSecond);

    if (calcFirst.capped || calcSecond.capped) {
      warnings.push({
        code: 'at_luxusgrenze_cap',
        severity: 'info',
        message: `${child.id}: Obligation capped at Luxusgrenze (2.0×/2.5× Regelbedarf).`,
        originalTerm: 'Luxusgrenze (Playboy-Grenze)',
      });
    }

    let cFirst = calcFirst.rawAnnual;
    let cSecond = calcSecond.rawAnnual;

    if (ownIncomeAnnual > 0 && cFirst + cSecond > 0) {
      const totalBefore = cFirst + cSecond;
      const factor = Math.max(0, (totalBefore - ownIncomeAnnual) / totalBefore);
      cFirst = normZero(cFirst * factor);
      cSecond = normZero(cSecond * factor);
    }

    const totalDemand = normZero(cFirst + cSecond);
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
      contribByParent[pFirst] += cFirst;
      contribByParent[pSecond] += cSecond;
      direction = 'direct_to_child';
    } else if (shareFirst >= 0.4 && shareFirst <= 0.6) {
      // Betreuungsrechtliches Unterhaltsmodell / Wechselmodell
      warnings.push({
        code: 'at_wechselmodell_info',
        severity: 'info',
        message: `${child.id}: Proportional shared-care offset applied (40–60%).`,
        originalTerm: 'Betreuungsrechtliches Unterhaltsmodell',
      });
      expFirst = normZero(totalDemand * shareFirst);
      expSecond = normZero(totalDemand * shareSecond);
      deltaFirst = normZero(cFirst - expFirst);
      deltaSecond = normZero(cSecond - expSecond);
      contribByParent[pFirst] += cFirst;
      contribByParent[pSecond] += cSecond;
      if (deltaFirst >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', deltaFirst, child.id));
        direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
      } else if (deltaSecond >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pSecond, pFirst, 'child', deltaSecond, child.id));
        direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'b_to_a' : 'multi_parent';
      }
    } else {
      // Residenzmodell (other parent <= 15%) or extended contact (15% < other < 40%)
      const payerIsFirst = shareFirst < shareSecond;
      const otherCare = payerIsFirst ? shareFirst : shareSecond;
      let cashAmount = payerIsFirst ? cFirst : cSecond;

      if (otherCare > table.extendedContactThresholdCare) {
        // OGH extended-contact reduction sketch (~10% per extra day/week above ~14.3% standard contact)
        const extraDaysPerWeek = (otherCare - 1 / 7) * 7;
        const reductionFactor = Math.min(
          table.extendedContactMaxReduction,
          Math.max(0, extraDaysPerWeek * table.extendedContactStepPerDay),
        );
        cashAmount = normZero(cashAmount * (1 - reductionFactor));
        warnings.push({
          code: 'at_extended_contact_sketch',
          severity: 'info',
          message: `${child.id}: Extended-contact reduction (~${Math.round(reductionFactor * 100)}%) applied.`,
        });
      }

      if (payerIsFirst) {
        cFirst = cashAmount;
        cSecond = 0;
        deltaFirst = cashAmount;
        deltaSecond = -cashAmount;
        expFirst = 0;
        expSecond = cashAmount;
        contribByParent[pFirst] += cashAmount;
        if (cashAmount >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', cashAmount, child.id));
          direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
        }
      } else {
        cSecond = cashAmount;
        cFirst = 0;
        deltaFirst = -cashAmount;
        deltaSecond = cashAmount;
        expFirst = cashAmount;
        expSecond = 0;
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
      code: `at_child_${child.id}`,
      label: `${child.id} (AT ${ageInfo.segments.map((s) => `${s.tier}:${Math.round(s.weight * 12)}m`).join('+')})`,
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
      totalDemand: normZero(cFirst + cSecond),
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
        code: 'at_existenzminimum_warning',
        severity: 'warning',
        message: `${p.id}: Remaining net after child support falls below AT Existenzminimum sketch (${table.existenzminimumMonthlyInfo} €/mo).`,
        originalTerm: 'Belastungsgrenze / Existenzminimum',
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

  // Informational Familienbonus Plus & Unterhaltsabsetzbetrag note (OGH: maintenance-neutral!)
  let totalFamilienbonusAnnual = 0;
  let hasSupportedChildAge4Plus = false;
  for (let i = 0; i < allChildren.length; i++) {
    const childResult = perChild[i];
    const hasSupport = childResult.transfers.some((t) => t.annualAmount >= RULESET_EPSILON);
    if (!hasSupport) continue;
    const ageEnd = resolvedAges[i].representativeAge;
    if (ageEnd >= 4) hasSupportedChildAge4Plus = true;
    totalFamilienbonusAnnual +=
      ageEnd < 18 ? table.familienbonusPlusAnnual.under18 : table.familienbonusPlusAnnual.age18Plus;
  }
  if (totalFamilienbonusAnnual > 0) {
    const [uab1, uab2, uab3] = table.unterhaltsabsetzbetragMonthlyInfo;
    const formattedFbp = totalFamilienbonusAnnual.toFixed(2);
    const formattedHalf = (totalFamilienbonusAnnual * 0.5).toFixed(2);
    const split2027Note =
      payload.year >= 2027 && hasSupportedChildAge4Plus
        ? '; ab 2027 (ab 4 J.): i. d. R. 50:50 oder 75:25'
        : '';
    warnings.push({
      code: 'at_familienbonus_plus_info',
      severity: 'info',
      message: `Tax note (maintenance-neutral per OGH): Familienbonus Plus up to ${formattedFbp} €/yr (${formattedHalf} €/yr each at 50/50 split via L 1k) does NOT alter child support. Unterhaltsabsetzbetrag: ${uab1} / ${uab2} / ${uab3} €/mo (1st/2nd/3rd+ child).`,
      originalTerm: 'Familienbonus Plus (§ 33 Abs. 3a EStG)',
      params: { total: formattedFbp, half: formattedHalf, uab1, uab2, uab3 },
    });
    trace.push({
      code: 'at_tax_info',
      label: 'Familienbonus Plus (steuerlich, unterhaltsneutral)',
      value: normZero(totalFamilienbonusAnnual),
      formula: `50/50 = ${formattedHalf} €/yr je Elternteil; UAB ${uab1}/${uab2}/${uab3} €/mo${split2027Note}`,
    });
  }

  // Anspannungsgrundsatz (§ 231 ABGB / OGH)
  const lowIncomeParents = allParents
    .filter((p) => (childCountByParent[p.id] ?? 0) > 0 && (p.netAnnual <= 0 || p.netAnnual < floorAnnual))
    .map((p) => p.id);
  const anspannungTriggered = lowIncomeParents.length > 0 || shortfalls.length > 0;
  warnings.push({
    code: 'at_anspannung_info',
    severity: anspannungTriggered ? 'warning' : 'info',
    message: anspannungTriggered
      ? `Anspannungsgrundsatz (${lowIncomeParents.join(', ')}): Imputed earning capacity may apply when income is zero or below Existenzminimum without valid reason.`
      : 'Anspannungsgrundsatz (§ 231 ABGB): Imputed reasonable earning capacity is not simulated automatically.',
    originalTerm: 'Anspannungsgrundsatz (§ 231 ABGB)',
    params: {
      triggered: anspannungTriggered ? 1 : 0,
      ...(lowIncomeParents.length > 0 ? { parentIds: lowIncomeParents.join(',') } : {}),
    },
  });

  // Sonderbedarf reminder
  warnings.push({
    code: 'at_sonderbedarf_info',
    severity: 'info',
    message: 'Sonderbedarf (e.g. braces, glasses, tutoring, school trips) is separate from percentage-based maintenance.',
    originalTerm: 'Sonderbedarf',
  });

  // Adult child self-sufficiency reminder (18+)
  if (resolvedAges.some((a) => a.representativeAge >= 18)) {
    warnings.push({
      code: 'at_adult_self_support_info',
      severity: 'info',
      message: 'Adult child (18+): Support continues only until Selbsterhaltungsfähigkeit; own income or grants may reduce claims.',
      originalTerm: 'Selbsterhaltungsfähigkeit',
    });
  }

  return assembleRulesetResult({
    modelId: 'at_v1',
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
      const high = highIsFirst ? baseFirst : baseSecond;
      const low = highIsFirst ? baseSecond : baseFirst;
      const isSingleEarner = low <= RULESET_EPSILON;
      const annual = isSingleEarner
        ? high * table.spousalSingleEarnerRate
        : Math.max(0, (high + low) * table.spousalDualEarnerCombinedRate - low);
      const sketchCode = isSingleEarner ? 'at_33' : 'at_40';
      if (!warnings.some((w) => w.code === 'at_spousal_sketch_info')) {
        warnings.push({
          code: 'at_spousal_sketch_info',
          severity: 'info',
          message:
            'Austrian spousal support sketch (§ 94 ABGB / § 66 EheG): 33% (single earner) or 40% combined minus own income. Fault and individual factors are not modeled.',
          originalTerm: 'Ehegattenunterhalt (33 % / 40 %)',
        });
      }
      trace.push({
        code: `at_spousal_${spouseFirst}_${spouseSecond}`,
        label: `AT Ehegattenunterhalt (${isSingleEarner ? '33%' : '40%'})`,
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

export const atV1Adapter: V2RulesetAdapter = {
  modelId: 'at_v1',
  supportedCountries: ['AT'],
  defaultCurrency: 'EUR',
  calculate: calculateAtV1,
  warnings: (payload, context) => calculateAtV1(payload, context).warnings,
};
