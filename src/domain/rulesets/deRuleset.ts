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
  classifyDeAgeTier,
  lookupDeGroupIndex,
  resolveDeTable,
  type DeAgeTier,
} from './tables/deTables';

function fallbackDeAge(bracket: AgeBracket | undefined): {
  tier: DeAgeTier;
  age: number;
  coarse: boolean;
} {
  switch (bracket) {
    case '0-2':
      return { tier: '0-5', age: 1, coarse: false };
    case '3-9':
      return { tier: '6-11', age: 8, coarse: true };
    case '10-18':
      return { tier: '12-17', age: 14, coarse: true };
    case '19+':
      return { tier: '18+', age: 20, coarse: false };
    default:
      return { tier: '6-11', age: 8, coarse: true };
  }
}

export function calculateDeV1(
  payload: V2ScenarioPayload,
  context?: RulesetContext,
): V2RulesetCalculationResult {
  const { table, fallbackUsed } = resolveDeTable(payload.year);
  const warnings: RulesetWarning[] = [];
  const trace: RulesetTraceStep[] = [];
  const shortfalls: RulesetShortfallInfo[] = [];

  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'warning',
      message: `No DE Düsseldorfer Tabelle for ${payload.year}; using ${table.year}.`,
      params: { year: payload.year, tableYear: table.year },
    });
  }
  if (context?.localRegion && isValidRegionCode(context.localRegion)) {
    warnings.push({
      code: 'local_region_not_exported',
      severity: 'info',
      message: `Local region ${context.localRegion} stays strictly local (check regional OLG Leitlinien).`,
      params: { region: context.localRegion },
    });
  }

  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const allChildren = getAllV2Children(payload);
  const allSpousals = getAllV2Spousals(payload);
  const resolvedAges = allChildren.map((child) =>
    resolveChildAgeSegments(child, payload.year, classifyDeAgeTier, fallbackDeAge),
  );

  const childCountByParent: Record<string, number> = {};
  const contribByParent: Record<string, number> = {};
  for (const p of allParents) {
    childCountByParent[p.id] = 0;
    contribByParent[p.id] = 0;
  }

  const entitledCountFor = (pid: string): number => {
    let n = 0;
    for (const c of allChildren) {
      if (c.parentIds.includes(pid)) n++;
    }
    n += parentMap.get(pid)?.otherChildObligations ?? 0;
    for (const sp of allSpousals) {
      if (sp.spouseIds.includes(pid)) n++;
    }
    return n;
  };

  const adjustedGroupIndexFor = (pid: string): { groupIndex: number; aboveCap: boolean } => {
    const netMonthly = (parentMap.get(pid)?.netAnnual ?? 0) / 12;
    const base = lookupDeGroupIndex(table, netMonthly);
    const n = entitledCountFor(pid);
    let idx = base.groupIndex;
    if (n === 1) idx += 1;
    else if (n >= 3) idx -= n - 2;
    idx = Math.max(0, Math.min(table.groups.length - 1, idx));
    return { groupIndex: idx, aboveCap: base.aboveCap };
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
        message: `${child.id}: V1 age bracket mapped to DE tier ${ageInfo.segments[0].tier}; enter birth date for exact tier.`,
        params: { childId: child.id, tier: ageInfo.segments[0].tier },
      });
    }
    if (ageInfo.midYearTransition && ageInfo.switchMonth !== undefined) {
      warnings.push({
        code: 'age_tier_mid_year_transition',
        severity: 'info',
        message: `${child.id}: DE Altersstufe changes in month ${ageInfo.switchMonth}/${payload.year}; month-weighted.`,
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
    const childcareMo = (child.childcareCostAnnual ?? 0) / 12;
    const ownIncomeMo = (child.ownIncomeAnnual ?? 0) / 12;
    const isAdult = ageInfo.representativeAge >= 18;

    const weightedTabellenbetrag = (groupIndex: number): number =>
      ageInfo.segments.reduce(
        (sum, seg) => sum + table.groups[groupIndex].amountsMonthly[seg.tier] * seg.weight,
        0,
      );

    let cFirst = 0;
    let cSecond = 0;
    let direction: V2ChildCalculation['direction'] = 'balanced';
    const transfers = [];
    const parentBreakdown: Record<string, V2ChildParentBreakdown> = {};

    if (child.payoutMode === 'direct_to_child' || isAdult) {
      const comb = lookupDeGroupIndex(table, netFirstMo + netSecondMo);
      if (comb.aboveCap) {
        warnings.push({
          code: 'de_above_table_cap',
          severity: 'warning',
          message: `${child.id}: Combined income exceeds DE Group 15 (${table.groups[14].maxNetMonthly} €/mo); capped at Group 15.`,
        });
      }
      const demandMo = Math.max(
        0,
        weightedTabellenbetrag(comb.groupIndex) - table.kindergeldMonthly - ownIncomeMo,
      );
      const ex1 = Math.max(0, netFirstMo - table.selbstbehaltAngemessenMonthly);
      const ex2 = Math.max(0, netSecondMo - table.selbstbehaltAngemessenMonthly);
      const exSum = ex1 + ex2;
      const ratio1 = exSum > 0 ? ex1 / exSum : 0.5;
      const ratio2 = 1 - ratio1;
      cFirst = normZero(demandMo * ratio1 * 12);
      cSecond = normZero(demandMo * ratio2 * 12);

      if (child.payoutMode === 'direct_to_child') {
        if (cFirst >= RULESET_EPSILON) transfers.push(makeDirectedTransfer(pFirst, child.id, 'child', cFirst, child.id));
        if (cSecond >= RULESET_EPSILON) transfers.push(makeDirectedTransfer(pSecond, child.id, 'child', cSecond, child.id));
        direction = 'direct_to_child';
      } else {
        const payerIsFirst = shareFirst < shareSecond;
        if (payerIsFirst) {
          cSecond = 0;
          if (cFirst >= RULESET_EPSILON) {
            transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', cFirst, child.id));
            direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
          }
        } else {
          cFirst = 0;
          if (cSecond >= RULESET_EPSILON) {
            transfers.push(makeDirectedTransfer(pSecond, pFirst, 'child', cSecond, child.id));
            direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'b_to_a' : 'multi_parent';
          }
        }
      }
      trace.push({
        code: `de_adult_${child.id}`,
        label: `${child.id} (DE Gr. ${comb.groupIndex + 1}, 18+)`,
        value: normZero(cFirst + cSecond),
        formula: `(${weightedTabellenbetrag(comb.groupIndex).toFixed(2)} - ${table.kindergeldMonthly}) × 12`,
      });
    } else if (shareFirst >= 0.4 && shareFirst <= 0.6) {
      // Wechselmodell (BGH XII ZB 599/13)
      const comb = lookupDeGroupIndex(table, netFirstMo + netSecondMo);
      if (comb.aboveCap) {
        warnings.push({
          code: 'de_above_table_cap',
          severity: 'warning',
          message: `${child.id}: Combined income exceeds DE Group 15; capped at Group 15.`,
        });
      }
      const tabMo = weightedTabellenbetrag(comb.groupIndex);
      const totalMo = Math.max(0, tabMo + childcareMo - ownIncomeMo);
      const ex1 = Math.max(0, netFirstMo - table.selbstbehaltAngemessenMonthly);
      const ex2 = Math.max(0, netSecondMo - table.selbstbehaltAngemessenMonthly);
      const exSum = ex1 + ex2;
      if (exSum <= 0) {
        warnings.push({
          code: 'de_wechselmodell_even_fallback',
          severity: 'warning',
          message: `${child.id}: Both parents below angemessener Selbstbehalt; split 50/50.`,
        });
      }
      const ratio1 = exSum > 0 ? ex1 / exSum : 0.5;
      const liabilityFirstMo = totalMo * ratio1;
      const careCreditFirstMo = totalMo * shareFirst;
      let netFirstPaysMo = liabilityFirstMo - careCreditFirstMo;

      // Kindergeld settlement (recipient transfers half to the other parent via offset)
      if (child.benefitRecipient === pFirst) {
        netFirstPaysMo += table.kindergeldMonthly * 0.5;
      } else {
        netFirstPaysMo -= table.kindergeldMonthly * 0.5;
      }

      if (netFirstPaysMo >= RULESET_EPSILON) {
        cFirst = normZero(netFirstPaysMo * 12);
        transfers.push(makeDirectedTransfer(pFirst, pSecond, 'child', cFirst, child.id));
        direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
      } else if (-netFirstPaysMo >= RULESET_EPSILON) {
        cSecond = normZero(-netFirstPaysMo * 12);
        transfers.push(makeDirectedTransfer(pSecond, pFirst, 'child', cSecond, child.id));
        direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'b_to_a' : 'multi_parent';
      }

      trace.push({
        code: `de_wechsel_${child.id}`,
        label: `${child.id} (DE Wechselmodell Gr. ${comb.groupIndex + 1})`,
        value: normZero(cFirst + cSecond),
        formula: `(${tabMo.toFixed(2)} + ${childcareMo.toFixed(2)}) × ${Math.round(ratio1 * 100)}%/${Math.round((1 - ratio1) * 100)}%`,
      });
    } else {
      // Residenzmodell
      const payerIsFirst = shareFirst < shareSecond;
      const payerId = payerIsFirst ? pFirst : pSecond;
      const receiverId = payerIsFirst ? pSecond : pFirst;
      const payerNetMo = (parentMap.get(payerId)?.netAnnual ?? 0) / 12;

      const lookup = adjustedGroupIndexFor(payerId);
      if (lookup.aboveCap) {
        warnings.push({
          code: 'de_above_table_cap',
          severity: 'warning',
          message: `${child.id}: Income exceeds DE Group 15; capped at Group 15.`,
          params: { childId: child.id },
        });
      }

      const initialGroupIdx = lookup.groupIndex;
      let groupIdx = initialGroupIdx;
      let tabMo = weightedTabellenbetrag(groupIdx);
      let kgDeduct = table.kindergeldMonthly * 0.5;
      if (child.benefitRecipient === payerId) {
        kgDeduct = -table.kindergeldMonthly * 0.5;
      }
      let zahlbetragMo = Math.max(0, tabMo - kgDeduct - ownIncomeMo * 0.5 + childcareMo * 0.5);

      // Bedarfskontrollbetrag guard
      while (groupIdx > 0 && payerNetMo - zahlbetragMo < table.groups[groupIdx].bedarfskontrollbetragMonthly) {
        groupIdx--;
        tabMo = weightedTabellenbetrag(groupIdx);
        zahlbetragMo = Math.max(0, tabMo - kgDeduct - ownIncomeMo * 0.5 + childcareMo * 0.5);
      }

      if (groupIdx < initialGroupIdx) {
        warnings.push({
          code: 'de_bedarfskontrollbetrag_stepdown',
          severity: 'info',
          message: `${child.id}: Bedarfskontrollbetrag lowered income group from ${initialGroupIdx + 1} to ${groupIdx + 1}.`,
          originalTerm: 'Bedarfskontrollbetrag',
          params: { childId: child.id, fromGroup: initialGroupIdx + 1, toGroup: groupIdx + 1 },
        });
      }

      const annual = normZero(zahlbetragMo * 12);
      if (payerIsFirst) {
        cFirst = annual;
        if (annual >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(payerId, receiverId, 'child', annual, child.id));
          direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'a_to_b' : 'multi_parent';
        }
      } else {
        cSecond = annual;
        if (annual >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(payerId, receiverId, 'child', annual, child.id));
          direction = pFirst === 'parent_a' && pSecond === 'parent_b' ? 'b_to_a' : 'multi_parent';
        }
      }

      trace.push({
        code: `de_res_${child.id}`,
        label: `${child.id} (DE Gr. ${groupIdx + 1})`,
        value: annual,
        formula: `(${tabMo.toFixed(2)} - ${kgDeduct.toFixed(2)}) × 12`,
      });
    }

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
    });
  }

  // Mangelfall protection: official Einsatzbetrag-Methode + § 1609 BGB rank priority (minors before 18+)
  for (const p of allParents) {
    const outgoing = perChild.flatMap((c) => c.transfers.filter((t) => t.from === p.id));
    const totalOut = outgoing.reduce((s, t) => s + t.annualAmount, 0);
    if (totalOut < RULESET_EPSILON) continue;

    const sbMonthly =
      p.employmentStatus === 'not_employed'
        ? table.selbstbehaltNotEmployedMonthly
        : table.selbstbehaltEmployedMonthly;
    const available = Math.max(0, p.netAnnual - sbMonthly * 12);

    if (totalOut > available + RULESET_EPSILON) {
      interface MangelfallItem {
        idx: number;
        existingAnnual: number;
        einsatzAnnual: number;
      }
      const minorItems: MangelfallItem[] = [];
      const adultItems: MangelfallItem[] = [];

      for (let idx = 0; idx < perChild.length; idx++) {
        const existingAnnual = perChild[idx].transfers
          .filter((t) => t.from === p.id)
          .reduce((s, t) => s + t.annualAmount, 0);
        if (existingAnnual < RULESET_EPSILON) continue;

        if (resolvedAges[idx].representativeAge < 18) {
          const g1TabMo = resolvedAges[idx].segments.reduce(
            (sum, seg) => sum + table.groups[0].amountsMonthly[seg.tier] * seg.weight,
            0,
          );
          const kgDeduct =
            allChildren[idx].benefitRecipient === p.id
              ? -table.kindergeldMonthly * 0.5
              : table.kindergeldMonthly * 0.5;
          const ownIncMo = (allChildren[idx].ownIncomeAnnual ?? 0) / 12;
          const g1ZahlMo = Math.max(0, g1TabMo - kgDeduct - ownIncMo * 0.5);
          const g1Annual = normZero(g1ZahlMo * 12);
          const einsatzAnnual =
            g1Annual > RULESET_EPSILON ? Math.min(existingAnnual, g1Annual) : existingAnnual;
          minorItems.push({ idx, existingAnnual, einsatzAnnual });
        } else {
          adultItems.push({ idx, existingAnnual, einsatzAnnual: existingAnnual });
        }
      }

      const minorExistingSum = minorItems.reduce((s, it) => s + it.existingAnnual, 0);
      const minorEinsatzSum = minorItems.reduce((s, it) => s + it.einsatzAnnual, 0);
      const adultExistingSum = adultItems.reduce((s, it) => s + it.existingAnnual, 0);
      const targetByChildIdx = new Map<number, number>();
      let remainingForAdults = 0;

      // Rank 1: minor children (§ 1609 Nr. 1 BGB)
      if (minorItems.length > 0) {
        if (available <= minorEinsatzSum + RULESET_EPSILON) {
          const ratio = minorEinsatzSum > 0 ? available / minorEinsatzSum : 0;
          for (const it of minorItems) {
            targetByChildIdx.set(it.idx, normZero(it.einsatzAnnual * ratio));
          }
          remainingForAdults = 0;
        } else if (available < minorExistingSum - RULESET_EPSILON) {
          const extraPool = available - minorEinsatzSum;
          const extraNeed = minorExistingSum - minorEinsatzSum;
          for (const it of minorItems) {
            const extraShare =
              extraNeed > RULESET_EPSILON
                ? extraPool * ((it.existingAnnual - it.einsatzAnnual) / extraNeed)
                : 0;
            targetByChildIdx.set(it.idx, normZero(it.einsatzAnnual + extraShare));
          }
          remainingForAdults = 0;
        } else {
          for (const it of minorItems) {
            targetByChildIdx.set(it.idx, it.existingAnnual);
          }
          remainingForAdults = Math.max(0, available - minorExistingSum);
        }
      } else {
        remainingForAdults = available;
      }

      // Rank 4: adult children (18+, only from remaining mass after Rank 1)
      if (adultItems.length > 0) {
        if (remainingForAdults <= RULESET_EPSILON) {
          for (const it of adultItems) {
            targetByChildIdx.set(it.idx, 0);
          }
        } else if (adultExistingSum > remainingForAdults + RULESET_EPSILON) {
          const adultRatio = remainingForAdults / adultExistingSum;
          for (const it of adultItems) {
            targetByChildIdx.set(it.idx, normZero(it.existingAnnual * adultRatio));
          }
        } else {
          for (const it of adultItems) {
            targetByChildIdx.set(it.idx, it.existingAnnual);
          }
        }
      }

      const effectiveFactor =
        minorItems.length > 0 &&
        available <= minorEinsatzSum + RULESET_EPSILON &&
        minorEinsatzSum > 0
          ? available / minorEinsatzSum
          : available / totalOut;

      shortfalls.push({
        parentId: p.id,
        requiredAnnual: normZero(totalOut),
        availableAnnual: normZero(available),
        shortfallAnnual: normZero(totalOut - available),
        scalingFactor: effectiveFactor,
      });
      warnings.push({
        code: 'de_mangelfall_scaling',
        severity: 'warning',
        message: `${p.id}: Mangelfall — claims scaled to ${Math.round(effectiveFactor * 1000) / 10}% to preserve Selbstbehalt (${sbMonthly} €/mo).`,
        originalTerm: 'Mangelfall / Selbstbehalt',
        params: { parentId: p.id, pct: Math.round(effectiveFactor * 1000) / 10, sbMonthly },
      });

      const adultSubordinated =
        adultItems.length > 0 &&
        adultExistingSum > remainingForAdults + RULESET_EPSILON;
      trace.push({
        code: `de_mangelfall_${p.id}`,
        label: `${p.id} (Mangelfall / Einsatzbetrag-Methode, § 1609 BGB)`,
        value: normZero(available),
        formula:
          minorItems.length > 0
            ? `Verfügbar ${Math.round(available)} € / Einsatzbetrag Rang 1: ${Math.round(minorEinsatzSum)} € (${Math.round(effectiveFactor * 1000) / 10}%)${adultSubordinated ? '; Volljährige 18+ nachrangig (prüfe Privilegierung § 1603 Abs. 2 S. 2 BGB)' : ''}`
            : `Verfügbar ${Math.round(available)} € / Bedarf ${Math.round(totalOut)} € (${Math.round(effectiveFactor * 1000) / 10}%)`,
      });

      // Apply per-child target allocations cleanly
      let newParentTotal = 0;
      for (let idx = 0; idx < perChild.length; idx++) {
        const c = perChild[idx];
        const existingAnnual = c.transfers
          .filter((t) => t.from === p.id)
          .reduce((s, t) => s + t.annualAmount, 0);
        const targetAnnual = targetByChildIdx.has(idx)
          ? targetByChildIdx.get(idx)!
          : existingAnnual;
        const childRatio = existingAnnual > RULESET_EPSILON ? targetAnnual / existingAnnual : 0;

        const updatedTransfers = c.transfers
          .map((t) =>
            t.from === p.id
              ? makeDirectedTransfer(t.from, t.to, t.category, t.annualAmount * childRatio, t.childId)
              : t,
          )
          .filter((t) => t.annualAmount >= RULESET_EPSILON);
        const updatedBreakdown: Record<string, V2ChildParentBreakdown> = {};
        for (const [bid, info] of Object.entries(c.parentBreakdown)) {
          if (bid === p.id) {
            const scaledContrib = targetByChildIdx.has(idx)
              ? normZero(info.contribution * childRatio)
              : normZero(info.contribution);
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

  // Gesteigerte Erwerbsobliegenheit (§ 1603 Abs. 2 BGB)
  const hasMinorChild = resolvedAges.some((a) => a.representativeAge < 18);
  const anspannungParents = hasMinorChild
    ? allParents
        .filter(
          (p) =>
            (childCountByParent[p.id] ?? 0) > 0 &&
            (p.employmentStatus === 'not_employed' ||
              p.netAnnual <= 0 ||
              shortfalls.some((sf) => sf.parentId === p.id)),
        )
        .map((p) => p.id)
    : [];
  const deAnspannungTriggered = anspannungParents.length > 0;
  warnings.push({
    code: 'de_anspannung_info',
    severity: deAnspannungTriggered ? 'warning' : 'info',
    message: deAnspannungTriggered
      ? `Enhanced duty to work (${anspannungParents.join(', ')}): Imputed income may apply for minor children (§ 1603(2) BGB).`
      : 'Gesteigerte Erwerbsobliegenheit (§ 1603 Abs. 2 BGB): Imputed earning capacity is not simulated automatically.',
    originalTerm: 'Gesteigerte Erwerbsobliegenheit (§ 1603 Abs. 2 BGB)',
    params: {
      triggered: deAnspannungTriggered ? 1 : 0,
      ...(anspannungParents.length > 0 ? { parentIds: anspannungParents.join(',') } : {}),
    },
  });

  // Mehrbedarf / Sonderbedarf reminder
  warnings.push({
    code: 'de_sonderbedarf_info',
    severity: 'info',
    message: 'Additional and special needs (Mehrbedarf / Sonderbedarf) are shared separately from table support.',
    originalTerm: 'Mehrbedarf / Sonderbedarf (§ 1613 BGB)',
  });

  return assembleRulesetResult({
    modelId: 'de_v1',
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
      const highId = highIsFirst ? spouseFirst : spouseSecond;
      const highParent = parentMap.get(highId);
      const isNotEmployed = highParent?.employmentStatus === 'not_employed';
      const factor = isNotEmployed ? 0.5 : 0.45; // 1/2 without Erwerbstätigenbonus, else 9/20 (45%)
      const sketchCode = isNotEmployed ? 'de_50' : 'de_45';
      const diff = Math.abs(baseFirst - baseSecond);
      const annual = diff * factor;
      const highBase = highIsFirst ? baseFirst : baseSecond;
      if (!warnings.some((w) => w.code === 'de_spousal_sketch_info')) {
        warnings.push({
          code: 'de_spousal_sketch_info',
          severity: 'info',
          message:
            'German spousal support sketch (Halbteilungsgrundsatz): 45% (employed, 9/20) or 50% (non-employed) of income difference after child support.',
          originalTerm: 'Ehegattenunterhalt (45 % / 50 %)',
        });
      }
      const spousalSbMonthly = isNotEmployed
        ? (table.selbstbehaltSpousalNotEmployedMonthly ?? table.selbstbehaltSpousalMonthly)
        : table.selbstbehaltSpousalMonthly;
      if (highBase - annual < spousalSbMonthly * 12) {
        warnings.push({
          code: 'de_spousal_selbstbehalt_info',
          severity: 'warning',
          message: `Spousal support sketch touches Ehegatten-Selbstbehalt (${spousalSbMonthly} €/mo).`,
          originalTerm: 'Ehegatten-Selbstbehalt',
          params: { sbMonthly: spousalSbMonthly },
        });
      }
      trace.push({
        code: `de_spousal_${spouseFirst}_${spouseSecond}`,
        label: `DE Ehegattenunterhalt (${isNotEmployed ? '50%' : '45%'})`,
        value: normZero(annual),
        formula: `${isNotEmployed ? '50%' : '45%'} × ${Math.round(diff)}`,
      });
      return {
        payer: highId,
        annualAmount: normZero(annual),
        sketchCode,
      };
    },
  });
}

export const deV1Adapter: V2RulesetAdapter = {
  modelId: 'de_v1',
  supportedCountries: ['DE'],
  defaultCurrency: 'EUR',
  calculate: calculateDeV1,
  warnings: (payload, context) => calculateDeV1(payload, context).warnings,
};
