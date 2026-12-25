import { isValidRegionCode } from '../countryPeriods';
import type { AgeBracket } from '../types';
import {
  getAllV2Children,
  getAllV2Parents,
  type ChMaintenanceBreakdown,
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
import { resolveChFamilienzulageMonthly, resolveChTable } from './tables/chTables';

type ChAgeTier = '0-9' | '10-15' | '16+';

function classifyChTier(age: number): ChAgeTier {
  if (age <= 9) return '0-9';
  if (age <= 15) return '10-15';
  return '16+';
}

function fallbackChAge(bracket: AgeBracket | undefined): {
  tier: ChAgeTier;
  age: number;
  coarse: boolean;
} {
  switch (bracket) {
    case '0-2':
      return { tier: '0-9', age: 1, coarse: false };
    case '3-9':
      return { tier: '0-9', age: 7, coarse: false };
    case '10-18':
      return { tier: '10-15', age: 13, coarse: true };
    case '19+':
      return { tier: '16+', age: 20, coarse: false };
    default:
      return { tier: '10-15', age: 12, coarse: true };
  }
}

export function calculateChV1(
  payload: V2ScenarioPayload,
  context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveChTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];
  const shortfalls: RulesetShortfallInfo[] = [];

  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No CH reference table for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }

  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const allChildren = getAllV2Children(payload);
  const allChildAges: number[] = [];

  const usedDefaultLiving = allParents.some((p) => p.livingCostAnnual === undefined);
  if (usedDefaultLiving) {
    warnings.push({
      code: 'ch_default_living_costs_used',
      severity: 'warning',
      message: `Default CH living cost estimate used (${table.defaultAdultLivingCostMonthly} CHF/mo adult). Enter actual living costs for precision.`,
      params: { defaultMonthly: table.defaultAdultLivingCostMonthly },
    });
  }

  const childCountByParent: Record<string, number> = {};
  const contribByParent: Record<string, number> = {};
  for (const p of allParents) {
    childCountByParent[p.id] = 0;
    contribByParent[p.id] = 0;
  }

  const localRegion =
    context?.localRegion && isValidRegionCode(context.localRegion)
      ? context.localRegion
      : undefined;
  let cantonalAppliedAny = false;

  const perChild: V2ChildCalculation[] = [];

  for (let i = 0; i < allChildren.length; i++) {
    const child = allChildren[i];
    const ageInfo = resolveChildAgeSegments(child, payload.year, classifyChTier, fallbackChAge);
    allChildAges.push(ageInfo.representativeAge);
    for (const pid of child.parentIds) {
      childCountByParent[pid] = (childCountByParent[pid] ?? 0) + 1;
    }

    if (ageInfo.coarseMapping) {
      warnings.push({
        code: 'age_bracket_coarse_mapping',
        severity: 'warning',
        message: `${child.id}: V1 age bracket mapped to CH tier ${ageInfo.segments[0].tier}; enter birth date for exact tier.`,
        params: { childId: child.id, tier: ageInfo.segments[0].tier },
      });
    }
    if (ageInfo.midYearTransition && ageInfo.switchMonth !== undefined) {
      warnings.push({
        code: 'age_tier_mid_year_transition',
        severity: 'info',
        message: `${child.id}: CH age tier changes in month ${ageInfo.switchMonth}/${payload.year}; month-weighted.`,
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
    const netFirstMo = (parentMap.get(pFirst)?.netAnnual ?? 0) / 12;
    const netSecondMo = (parentMap.get(pSecond)?.netAnnual ?? 0) / 12;
    const livingFirstMo =
      (parentMap.get(pFirst)?.livingCostAnnual ?? table.defaultAdultLivingCostMonthly * 12) / 12;
    const livingSecondMo =
      (parentMap.get(pSecond)?.livingCostAnnual ?? table.defaultAdultLivingCostMonthly * 12) / 12;

    const isSharedCare = shareFirst >= 0.4 && shareFirst <= 0.6;
    const gbFirstMo =
      isSharedCare || shareFirst > shareSecond
        ? table.grundbetragSingleParentMonthly
        : table.grundbetragSingleMonthly;
    const gbSecondMo =
      isSharedCare || shareSecond > shareFirst
        ? table.grundbetragSingleParentMonthly
        : table.grundbetragSingleMonthly;

    const minNeedFirstMo = gbFirstMo + livingFirstMo;
    const minNeedSecondMo = gbSecondMo + livingSecondMo;

    // Month-weighted child Grundbetrag & Familienzulage
    let childGbMo = 0;
    let fzMo = 0;
    for (const seg of ageInfo.segments) {
      childGbMo +=
        (seg.age < 10 ? table.grundbetragChildUnder10Monthly : table.grundbetragChild10PlusMonthly) *
        seg.weight;
      const fz = resolveChFamilienzulageMonthly(table, seg.age, i, localRegion);
      if (fz.cantonalApplied) cantonalAppliedAny = true;
      fzMo += fz.amountMonthly * seg.weight;
    }

    const childcareMo = (child.childcareCostAnnual ?? 0) / 12;
    const ownIncomeMo = (child.ownIncomeAnnual ?? 0) / 12;
    const barbedarfNetMo = Math.max(
      0,
      childGbMo + table.defaultChildLivingCostMonthly + childcareMo - fzMo - ownIncomeMo,
    );

    const availFirstMo = Math.max(0, netFirstMo - minNeedFirstMo);
    const availSecondMo = Math.max(0, netSecondMo - minNeedSecondMo);

    let cFirstMo = 0;
    let cSecondMo = 0;
    let direction: V2ChildCalculation['direction'] = 'balanced';
    const transfers = [];
    const parentBreakdown: Record<string, V2ChildParentBreakdown> = {};
    let chBreakdown: ChMaintenanceBreakdown;

    if (child.payoutMode === 'direct_to_child') {
      const availSum = availFirstMo + availSecondMo;
      const r1 = availSum > 0 ? availFirstMo / availSum : 0.5;
      const totalSurplus = Math.max(0, availSum - barbedarfNetMo);
      const childSurplus = totalSurplus / 5; // 2 + 2 + 1
      const totalChildMo = Math.min(availSum, barbedarfNetMo + childSurplus);
      cFirstMo = totalChildMo * r1;
      cSecondMo = totalChildMo * (1 - r1);
      if (cFirstMo * 12 >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pFirst, child.id, 'child', cFirstMo * 12, child.id));
      }
      if (cSecondMo * 12 >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(pSecond, child.id, 'child', cSecondMo * 12, child.id));
      }
      direction = 'direct_to_child';
      const barCoveredMo = Math.min(availSum, barbedarfNetMo);
      chBreakdown = {
        barunterhaltAnnual: normZero(barCoveredMo * 12),
        betreuungsunterhaltAnnual: 0,
        surplusShareAnnual: normZero(Math.max(0, totalChildMo - barCoveredMo) * 12),
        barShortfallAnnual: normZero(Math.max(0, barbedarfNetMo - availSum) * 12),
        betreuungShortfallAnnual: 0,
      };
    } else if (isSharedCare) {
      // Alternierende Obhut (40–60%)
      const availSum = availFirstMo + availSecondMo;
      const r1 = availSum > 0 ? availFirstMo / availSum : 0.5;
      const totalSurplus = Math.max(0, availSum - barbedarfNetMo);
      const childSurplus = totalSurplus / 5; // 2 + 2 + 1
      const liabilityFirstMo = barbedarfNetMo * r1;
      const careCreditFirstMo = barbedarfNetMo * shareFirst;
      const fzAdjustFirstMo = child.benefitRecipient === pFirst ? fzMo * 0.5 : -fzMo * 0.5;
      const netFirstMoTransfer =
        liabilityFirstMo - careCreditFirstMo + fzAdjustFirstMo + (r1 - shareFirst) * childSurplus;

      if (netFirstMoTransfer >= RULESET_EPSILON) {
        cFirstMo = Math.min(availFirstMo, netFirstMoTransfer);
        if (cFirstMo * 12 >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', cFirstMo * 12, child.id));
          direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
        }
      } else if (-netFirstMoTransfer >= RULESET_EPSILON) {
        cSecondMo = Math.min(availSecondMo, -netFirstMoTransfer);
        if (cSecondMo * 12 >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(pSecond, pFirst, 'child', cSecondMo * 12, child.id));
          direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'b_to_a' : 'multi_parent';
        }
      }

      chBreakdown = {
        barunterhaltAnnual: normZero(barbedarfNetMo * 12),
        betreuungsunterhaltAnnual: 0,
        surplusShareAnnual: normZero(childSurplus * 12),
        barShortfallAnnual: normZero(Math.max(0, barbedarfNetMo - availSum) * 12),
        betreuungShortfallAnnual: 0,
      };

      trace.push({
        code: `ch_shared_${child.id}`,
        label: `${child.id} (CH alternierende Obhut)`,
        value: normZero((cFirstMo + cSecondMo) * 12),
        formula: `Barbedarf ${barbedarfNetMo.toFixed(0)} CHF/mo, Surplus ${childSurplus.toFixed(0)} CHF/mo`,
      });
    } else {
      // Residenzmodell: Stage 2 Barunterhalt + Betreuungsunterhalt, Stage 3 Überschuss (2:2:1), strict Manko
      const payerIsFirst = shareFirst < shareSecond;
      const payerId = payerIsFirst ? pFirst : pSecond;
      const receiverId = payerIsFirst ? pSecond : pFirst;
      const payerAvailMo = payerIsFirst ? availFirstMo : availSecondMo;
      const caringNetMo = payerIsFirst ? netSecondMo : netFirstMo;
      const caringNeedMo = payerIsFirst ? minNeedSecondMo : minNeedFirstMo;
      const caringAvailMo = payerIsFirst ? availSecondMo : availFirstMo;

      const caringDeficitMo = Math.max(0, caringNeedMo - caringNetMo);
      const barPaidMo = Math.min(payerAvailMo, barbedarfNetMo);
      const remainingAfterBarMo = Math.max(0, payerAvailMo - barPaidMo);
      const betreuungPaidMo = Math.min(remainingAfterBarMo, caringDeficitMo);
      const remainingAfterBetreuungMo = Math.max(0, remainingAfterBarMo - betreuungPaidMo);

      const barShortfallMo = Math.max(0, barbedarfNetMo - barPaidMo);
      const betreuungShortfallMo = Math.max(0, caringDeficitMo - betreuungPaidMo);

      let childSurplusMo = 0;
      if (barShortfallMo <= RULESET_EPSILON && betreuungShortfallMo <= RULESET_EPSILON) {
        const combinedSurplusMo = remainingAfterBetreuungMo + caringAvailMo;
        childSurplusMo = combinedSurplusMo / 5; // 2 (parent A) + 2 (parent B) + 1 (child)
        if (childSurplusMo > table.highSurplusPerChildInfoMonthly) {
          warnings.push({
            code: 'ch_high_surplus_info',
            severity: 'info',
            message: `${child.id}: Child surplus exceeds ${table.highSurplusPerChildInfoMonthly} CHF/mo (consider Sparquote/capping).`,
            params: { childId: child.id, threshold: table.highSurplusPerChildInfoMonthly },
          });
        }
      } else {
        const requiredAnnual = normZero((barbedarfNetMo + caringDeficitMo) * 12);
        const availableAnnual = normZero(payerAvailMo * 12);
        shortfalls.push({
          parentId: payerId,
          requiredAnnual,
          availableAnnual,
          shortfallAnnual: normZero(requiredAnnual - availableAnnual),
          scalingFactor: requiredAnnual > 0 ? availableAnnual / requiredAnnual : 0,
        });
        warnings.push({
          code: 'ch_manko_detected',
          severity: 'warning',
          message: `${child.id}: Manko — payer Existenzminimum protected (Bar shortfall ${Math.round(barShortfallMo)} CHF/mo, Betreuung shortfall ${Math.round(betreuungShortfallMo)} CHF/mo).`,
          originalTerm: 'Manko (BGE 147 III 265)',
          params: {
            childId: child.id,
            barShortfall: Math.round(barShortfallMo),
            betreuungShortfall: Math.round(betreuungShortfallMo),
          },
        });
      }

      const totalPaidMo = Math.min(payerAvailMo, barPaidMo + betreuungPaidMo + childSurplusMo);
      if (payerIsFirst) cFirstMo = totalPaidMo;
      else cSecondMo = totalPaidMo;

      if (totalPaidMo * 12 >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(payerId, receiverId, 'child', totalPaidMo * 12, child.id));
        direction =
          payerIsFirst
            ? pFirst === 'parent_a' && pSecond === 'parent_b'
              ? 'a_to_b'
              : 'multi_parent'
            : pFirst === 'parent_a' && pSecond === 'parent_b'
              ? 'b_to_a'
              : 'multi_parent';
      }

      chBreakdown = {
        barunterhaltAnnual: normZero(barPaidMo * 12),
        betreuungsunterhaltAnnual: normZero(betreuungPaidMo * 12),
        surplusShareAnnual: normZero(childSurplusMo * 12),
        barShortfallAnnual: normZero(barShortfallMo * 12),
        betreuungShortfallAnnual: normZero(betreuungShortfallMo * 12),
      };

      trace.push({
        code: `ch_res_${child.id}`,
        label: `${child.id} (CH Zweistufige Methode)`,
        value: normZero(totalPaidMo * 12),
        formula: `Bar ${barPaidMo.toFixed(0)} + Betreuung ${betreuungPaidMo.toFixed(0)} + Überschuss ${childSurplusMo.toFixed(0)} CHF/mo`,
      });
    }

    const cFirst = normZero(cFirstMo * 12);
    const cSecond = normZero(cSecondMo * 12);
    contribByParent[pFirst] += cFirst;
    contribByParent[pSecond] += cSecond;

    parentBreakdown[pFirst] = {
      pct: 0,
      contribution: cFirst,
      careShare: shareFirst,
      expectedByCare: 0,
      delta: cFirst - cSecond,
    };
    parentBreakdown[pSecond] = {
      pct: 0,
      contribution: cSecond,
      careShare: shareSecond,
      expectedByCare: 0,
      delta: cSecond - cFirst,
    };

    perChild.push({
      childId: child.id,
      ...(child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
      payoutMode: child.payoutMode,
      pctA: 0,
      pctB: 0,
      contributionA: parentBreakdown.parent_a?.contribution ?? 0,
      contributionB: parentBreakdown.parent_b?.contribution ?? 0,
      totalDemand: normZero(cFirst + cSecond),
      careShareA: parentBreakdown.parent_a?.careShare ?? 0,
      careShareB: parentBreakdown.parent_b?.careShare ?? 0,
      expectedByCareA: 0,
      expectedByCareB: 0,
      deltaA: parentBreakdown.parent_a?.delta ?? 0,
      direction,
      transfers,
      parentBreakdown,
      chBreakdown,
    });
  }

  if (cantonalAppliedAny && localRegion) {
    warnings.push({
      code: 'ch_cantonal_allowance_local',
      severity: 'info',
      message: `Cantonal Familienzulagen (${localRegion}) applied locally; shared links without region default to federal minimum.`,
      params: { region: localRegion },
    });
  }

  // Hypothetisches Einkommen / Schulstufenmodell (BGE 144 III 481)
  const youngestAge = allChildAges.length > 0 ? Math.min(...allChildAges) : 10;
  const expectedPct = youngestAge < 4 ? 0 : youngestAge < 12 ? 50 : youngestAge < 16 ? 80 : 100;
  const hasZeroIncomeParent = allParents.some(
    (p) => (childCountByParent[p.id] ?? 0) > 0 && p.netAnnual <= 0,
  );
  const chAnspannungTriggered = shortfalls.length > 0 || (expectedPct > 0 && hasZeroIncomeParent);
  warnings.push({
    code: 'ch_anspannung_schulstufen_info',
    severity: chAnspannungTriggered ? 'warning' : 'info',
    message: `Hypothetical income (school-tier guideline, youngest child ~${youngestAge} yrs → ${expectedPct}% workload): Imputed earning capacity is not simulated automatically.`,
    originalTerm: 'Hypothetisches Einkommen / Schulstufenmodell (BGE 144 III 481)',
    params: { youngestAge, expectedPct, triggered: chAnspannungTriggered ? 1 : 0 },
  });

  // Extraordinary child costs (Art. 286 Abs. 3 ZGB)
  warnings.push({
    code: 'ch_sonderbedarf_info',
    severity: 'info',
    message: 'Extraordinary child costs (Art. 286(3) ZGB) are split separately from ongoing child maintenance.',
    originalTerm: 'Ausserordentliche Kinderkosten (Art. 286 Abs. 3 ZGB)',
  });

  return assembleRulesetResult({
    modelId: 'ch_v1',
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
      const highId = highIsFirst ? spouseFirst : spouseSecond;
      const lowId = highIsFirst ? spouseSecond : spouseFirst;
      const highBase = highIsFirst ? baseFirst : baseSecond;
      const lowBase = highIsFirst ? baseSecond : baseFirst;

      const highLivingMo =
        (parentMap.get(highId)?.livingCostAnnual ?? table.defaultAdultLivingCostMonthly * 12) / 12;
      const lowLivingMo =
        (parentMap.get(lowId)?.livingCostAnnual ?? table.defaultAdultLivingCostMonthly * 12) / 12;
      const highMinNeed = (table.grundbetragSingleMonthly + highLivingMo) * 12;
      const lowMinNeed = (table.grundbetragSingleMonthly + lowLivingMo) * 12;

      const payerSurplus = Math.max(0, highBase - highMinNeed);
      const lowDeficit = Math.max(0, lowMinNeed - lowBase);
      const lowSurplus = Math.max(0, lowBase - lowMinNeed);

      const deficitCovered = Math.min(payerSurplus, lowDeficit);
      const remainingPayerSurplus = Math.max(0, payerSurplus - deficitCovered);
      const equalSurplusShare = (remainingPayerSurplus + lowSurplus) / 2;
      const surplusTransfer = Math.max(0, equalSurplusShare - lowSurplus);
      const annual = Math.min(payerSurplus, Math.max(0, deficitCovered + surplusTransfer));

      if (!warnings.some((w) => w.code === 'ch_spousal_sketch_info')) {
        warnings.push({
          code: 'ch_spousal_sketch_info',
          severity: 'info',
          message:
            'Swiss spousal support sketch (two-stage Existenzminimum method): Covers receiver minimum need first, then splits remaining surplus 50/50 while protecting payer Existenzminimum.',
          originalTerm: 'Nachehelicher Unterhalt (zweistufig)',
        });
      }
      if (lowDeficit > payerSurplus + RULESET_EPSILON) {
        warnings.push({
          code: 'ch_spousal_manko_info',
          severity: 'warning',
          message: `Spousal support Manko (${highId}): Payer Existenzminimum remains protected; deficit cannot be fully covered.`,
          originalTerm: 'Manko (Ehegattenunterhalt)',
          params: { parentId: highId },
        });
      }
      trace.push({
        code: `ch_spousal_${spouseFirst}_${spouseSecond}`,
        label: 'CH Ehegattenunterhalt (zweistufig)',
        value: normZero(annual),
        formula: `Defizit ${Math.round(deficitCovered)} + Überschussanteil ${Math.round(surplusTransfer)} CHF/Jahr`,
      });
      return {
        payer: highId,
        annualAmount: normZero(annual),
        sketchCode: 'ch_two_stage',
      };
    },
  });
}

export const chV1Adapter: V2RulesetAdapter = {
  modelId: 'ch_v1',
  supportedCountries: ['CH'],
  defaultCurrency: 'CHF',
  calculate: calculateChV1,
  warnings: (payload, context) => calculateChV1(payload, context).warnings,
};
