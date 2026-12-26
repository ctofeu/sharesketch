import type { V2RulesetCalculationResult } from './rulesetAdapter';
import { canonicalizeV2Payload } from './v2Migration';
import {
  getAllV2Children,
  getAllV2Parents,
  type SpousalSupportInput,
  type V2ChildEntry,
  type V2ExtraParent,
  type V2ScenarioPayload,
} from './v2Types';

const PARENT_LETTERS = 'abcdefghijklmnopqrstuvwxyz';

function round4(value: number): number {
  const rounded = Math.round(value * 10000) / 10000;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function compareNatural(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

function sortObjectKeys<T>(record: Readonly<Record<string, T>>): Record<string, T> {
  const sorted: Record<string, T> = {};
  for (const key of Object.keys(record).sort(compareNatural)) {
    sorted[key] = record[key];
  }
  return sorted;
}

/**
 * Converts arbitrary non-negative weights (ratios not summing to 100) into normalized shares
 * summing to exactly 1.0 (4 decimals, adjusting last positive entry for zero rounding drift).
 * Returns keys sorted alphabetically/numerically, or null if all weights are 0 or invalid.
 */
export function normalizeParentRatioMap(
  ratios: Readonly<Record<string, number>>,
): Record<string, number> | null {
  const entries = Object.entries(ratios).sort(([a], [b]) => compareNatural(a, b));
  if (entries.length < 2) return null;

  let sum = 0;
  for (const [, raw] of entries) {
    if (!Number.isFinite(raw) || raw < 0) return null;
    sum += raw;
  }
  if (sum <= 0) return null;

  const out: Record<string, number> = {};
  let running = 0;
  let lastPositiveKey = entries[entries.length - 1][0];
  for (const [k, v] of entries) {
    if (v > 0) lastPositiveKey = k;
  }

  for (const [k, v] of entries) {
    if (k === lastPositiveKey) continue;
    const share = round4(v / sum);
    out[k] = share;
    running += share;
  }

  out[lastPositiveKey] = round4(Math.max(0, 1 - running));
  return sortObjectKeys(out);
}

/**
 * Creates an equal-split normalized share map summing to exactly 1.0 with sorted keys.
 */
export function equalParentShares(parentIds: readonly string[]): Record<string, number> {
  const sortedIds = [...parentIds].sort(compareNatural);
  const out: Record<string, number> = {};
  const n = sortedIds.length;
  if (n === 0) return out;
  const base = Math.floor(10000 / n) / 10000;
  let remaining = 1;
  for (let i = 0; i < n; i++) {
    if (i === n - 1) {
      out[sortedIds[i]] = round4(remaining);
    } else {
      out[sortedIds[i]] = base;
      remaining -= base;
    }
  }
  return out;
}

/**
 * Adds a parent to a child's share map with share = 0 while preserving all existing shares unchanged.
 * Keys are returned in alphabetical/numeric order.
 */
export function addParentToChildShares(
  currentShares: Readonly<Record<string, number>>,
  newParentId: string,
): Record<string, number> {
  if (newParentId in currentShares) return sortObjectKeys(currentShares);
  return sortObjectKeys({
    ...currentShares,
    [newParentId]: 0,
  });
}

/**
 * Removes a parent from a child's share map (requires >= 2 remaining)
 * and renormalizes the remaining shares proportionally (or equal split if all remaining are 0).
 */
export function removeParentFromChildShares(
  currentShares: Readonly<Record<string, number>>,
  removedId: string,
): Record<string, number> | null {
  const remaining: Record<string, number> = {};
  for (const [k, v] of Object.entries(currentShares)) {
    if (k !== removedId) remaining[k] = v;
  }
  const remainingIds = Object.keys(remaining);
  if (remainingIds.length < 2) return null;

  return normalizeParentRatioMap(remaining) ?? equalParentShares(remainingIds);
}

/**
 * Removes ANY child (including `child_1` when >= 2 children exist),
 * renumbers remaining children sequentially to `child_1`, `child_2`, ...,
 * and promotes the new `child_1` into `payload.child`.
 */
export function removeChildAndRenumber(
  payload: V2ScenarioPayload,
  childIndex: number,
): V2ScenarioPayload {
  const allChildren = getAllV2Children(payload);
  if (allChildren.length <= 1 || childIndex < 0 || childIndex >= allChildren.length) {
    return payload;
  }

  const remaining = allChildren.filter((_, idx) => idx !== childIndex);
  const first = remaining[0];

  const firstParentPcts: Record<string, number> = {};
  for (const [pid, pct] of Object.entries(first.parentPcts)) {
    if (pid !== 'parent_a' && pid !== 'parent_b') {
      firstParentPcts[pid] = pct;
    }
  }

  const nextChild: V2ScenarioPayload['child'] = {
    id: 'child_1',
    careShareA: first.parentShares.parent_a ?? first.careShareA,
    ...(first.birth === undefined && first.ageBracket !== undefined ? { ageBracket: first.ageBracket } : {}),
    ...(first.birth !== undefined ? { birth: first.birth } : {}),
    ...(first.payoutMode === 'direct_to_child' ? { payoutMode: 'direct_to_child' } : {}),
    ...(first.parentIds.length !== 2 ||
    !first.parentIds.includes('parent_a') ||
    !first.parentIds.includes('parent_b')
      ? { parentShares: { ...first.parentShares } }
      : {}),
    ...(Object.keys(firstParentPcts).length > 0 ? { parentPcts: firstParentPcts } : {}),
    ...(first.ownIncomeAnnual !== undefined ? { ownIncomeAnnual: first.ownIncomeAnnual } : {}),
    ...(first.childcareCostAnnual !== undefined ? { childcareCostAnnual: first.childcareCostAnnual } : {}),
    ...(first.specialNeedsAnnual !== undefined ? { specialNeedsAnnual: first.specialNeedsAnnual } : {}),
    ...(first.benefitRecipient !== undefined ? { benefitRecipient: first.benefitRecipient } : {}),
    ...(first.taxCreditRecipient !== undefined ? { taxCreditRecipient: first.taxCreditRecipient } : {}),
    ...(first.c !== undefined ? { c: first.c } : {}),
    ...(first.cp !== undefined ? { cp: first.cp } : {}),
  };

  const nextExtras: V2ChildEntry[] = remaining.slice(1).map((c, idx) => {
    const isStandardAB =
      c.parentIds.length === 2 &&
      c.parentIds.includes('parent_a') &&
      c.parentIds.includes('parent_b');
    const extraPcts: Record<string, number> = {};
    for (const [pid, pct] of Object.entries(c.parentPcts)) {
      if (pid !== 'parent_a' && pid !== 'parent_b') {
        extraPcts[pid] = pct;
      }
    }
    return {
      id: `child_${idx + 2}`,
      careShareA: c.parentShares.parent_a ?? c.careShareA,
      pctA: c.pctA,
      pctB: c.pctB,
      ...(c.birth === undefined && c.ageBracket !== undefined ? { ageBracket: c.ageBracket } : {}),
      ...(c.birth !== undefined ? { birth: c.birth } : {}),
      ...(c.payoutMode === 'direct_to_child' ? { payoutMode: 'direct_to_child' } : {}),
      ...(!isStandardAB ? { parentShares: { ...c.parentShares } } : {}),
      ...(Object.keys(extraPcts).length > 0 ? { parentPcts: extraPcts } : {}),
      ...(c.ownIncomeAnnual !== undefined ? { ownIncomeAnnual: c.ownIncomeAnnual } : {}),
      ...(c.childcareCostAnnual !== undefined ? { childcareCostAnnual: c.childcareCostAnnual } : {}),
      ...(c.specialNeedsAnnual !== undefined ? { specialNeedsAnnual: c.specialNeedsAnnual } : {}),
      ...(c.benefitRecipient !== undefined ? { benefitRecipient: c.benefitRecipient } : {}),
      ...(c.taxCreditRecipient !== undefined ? { taxCreditRecipient: c.taxCreditRecipient } : {}),
      ...(c.c !== undefined ? { c: c.c } : {}),
      ...(c.cp !== undefined ? { cp: c.cp } : {}),
    };
  });

  return canonicalizeV2Payload({
    v: 2,
    modelId: payload.modelId,
    year: payload.year,
    ...(payload.currency ? { currency: payload.currency } : {}),
    ...(payload.childBenefitsPoolMode === true ? { childBenefitsPoolMode: true } : {}),
    child: nextChild,
    ...(nextExtras.length > 0 ? { children: nextExtras } : {}),
    parents: {
      a: { ...payload.parents.a, pct: first.pctA },
      b: { ...payload.parents.b, pct: first.pctB },
    },
    ...(payload.extraParents && payload.extraParents.length > 0
      ? { extraParents: payload.extraParents.map((p) => ({ ...p })) }
      : {}),
    ...(payload.spousal ? { spousal: { ...payload.spousal } } : {}),
    ...(payload.extraSpousals && payload.extraSpousals.length > 0
      ? { extraSpousals: payload.extraSpousals.map((s) => ({ ...s })) }
      : {}),
  });
}

function remapSpousalEntry(
  entry: SpousalSupportInput,
  idMap: ReadonlyMap<string, string>,
  renumberedParents: readonly V2ExtraParent[],
): SpousalSupportInput {
  const next: SpousalSupportInput = { ...entry };
  const oldPair: [string, string] = next.parentIds ?? ['parent_a', 'parent_b'];
  const mappedPair = oldPair
    .map((id) => idMap.get(id))
    .filter((id): id is string => id !== undefined);
  let finalPair: [string, string];
  if (mappedPair.length === 2 && mappedPair[0] !== mappedPair[1]) {
    const sorted = [...mappedPair].sort(compareNatural);
    finalPair = [sorted[0], sorted[1]];
  } else if (mappedPair.length === 1) {
    const survivor = mappedPair[0];
    const other = renumberedParents.find((p) => p.id !== survivor)?.id ?? renumberedParents[0].id;
    const sorted = [survivor, other].sort(compareNatural);
    finalPair = [sorted[0], sorted[1]];
  } else {
    finalPair = [renumberedParents[0].id, renumberedParents[1].id];
  }

  if (finalPair[0] === 'parent_a' && finalPair[1] === 'parent_b') {
    delete next.parentIds;
  } else {
    next.parentIds = finalPair;
  }

  if (next.mode === 'manual' && next.manualPayer) {
    const mappedPayer = idMap.get(next.manualPayer);
    next.manualPayer =
      mappedPayer === finalPair[0] || mappedPayer === finalPair[1] ? mappedPayer : finalPair[0];
  }
  return next;
}

/**
 * Removes ANY spousal support claim by 0-based index across `[spousal, ...extraSpousals]`,
 * promoting remaining claims sequentially back into `spousal` + `extraSpousals`.
 */
export function removeSpousalAndRenumber(
  payload: V2ScenarioPayload,
  spousalIndex: number,
): V2ScenarioPayload {
  const all = [payload.spousal, ...(payload.extraSpousals ?? [])].filter(
    (s): s is SpousalSupportInput => Boolean(s?.enabled),
  );
  if (spousalIndex < 0 || spousalIndex >= all.length) return payload;
  const remaining = all.filter((_, idx) => idx !== spousalIndex);

  return canonicalizeV2Payload({
    v: 2,
    modelId: payload.modelId,
    year: payload.year,
    ...(payload.currency ? { currency: payload.currency } : {}),
    ...(payload.childBenefitsPoolMode === true ? { childBenefitsPoolMode: true } : {}),
    child: { ...payload.child },
    ...(payload.children && payload.children.length > 0
      ? { children: payload.children.map((c) => ({ ...c })) }
      : {}),
    parents: {
      a: { ...payload.parents.a },
      b: { ...payload.parents.b },
    },
    ...(payload.extraParents && payload.extraParents.length > 0
      ? { extraParents: payload.extraParents.map((p) => ({ ...p })) }
      : {}),
    ...(remaining[0] ? { spousal: { ...remaining[0] } } : {}),
    ...(remaining.length > 1 ? { extraSpousals: remaining.slice(1).map((s) => ({ ...s })) } : {}),
  });
}

/**
 * Removes ANY parent (including `parent_a` or `parent_b` when >= 3 parents exist),
 * renumbers remaining parents sequentially to `parent_a`, `parent_b`, `parent_c`, ...,
 * remaps every child's `parentShares` and `parentPcts`, and remaps `spousal.manualPayer`.
 */
export function removeParentAndRenumber(
  payload: V2ScenarioPayload,
  removedParentId: string,
): V2ScenarioPayload {
  const allParents = getAllV2Parents(payload);
  if (allParents.length <= 2) return payload;
  if (!allParents.some((p) => p.id === removedParentId)) return payload;

  const remainingParents = allParents.filter((p) => p.id !== removedParentId);
  const idMap = new Map<string, string>();
  const renumberedParents: V2ExtraParent[] = remainingParents.map((p, idx) => {
    const newId = `parent_${PARENT_LETTERS[idx]}`;
    idMap.set(p.id, newId);
    return {
      id: newId,
      netAnnual: p.netAnnual,
      pct: p.pct,
      ...(p.employmentStatus !== undefined ? { employmentStatus: p.employmentStatus } : {}),
      ...(p.livingCostAnnual !== undefined ? { livingCostAnnual: p.livingCostAnnual } : {}),
      ...(p.otherChildObligations !== undefined
        ? { otherChildObligations: p.otherChildObligations }
        : {}),
    };
  });

  const allChildren = getAllV2Children(payload);
  const remappedChildren = allChildren.map((child) => {
    // Remap participating parent shares
    const mappedShares: Record<string, number> = {};
    for (const [oldPid, share] of Object.entries(child.parentShares)) {
      const newPid = idMap.get(oldPid);
      if (newPid) mappedShares[newPid] = share;
    }

    let finalShares: Record<string, number>;
    const mappedIds = Object.keys(mappedShares);
    if (mappedIds.length < 2) {
      // Ensure at least 2 valid participating parents remain
      const fallbackIds = renumberedParents.slice(0, 2).map((p) => p.id);
      if (mappedIds.length === 1) {
        const other = fallbackIds.find((id) => id !== mappedIds[0]) ?? fallbackIds[0];
        finalShares = equalParentShares([mappedIds[0], other]);
      } else {
        finalShares = equalParentShares(fallbackIds);
      }
    } else {
      finalShares = normalizeParentRatioMap(mappedShares) ?? equalParentShares(mappedIds);
    }

    // Remap per-parent percentage overrides
    const mappedPcts: Record<string, number> = {};
    for (const [oldPid, pct] of Object.entries(child.parentPcts)) {
      const newPid = idMap.get(oldPid);
      if (newPid) mappedPcts[newPid] = pct;
    }

    const finalIds = Object.keys(finalShares);
    const isStandardAB =
      finalIds.length === 2 && finalIds.includes('parent_a') && finalIds.includes('parent_b');

    const extraPcts: Record<string, number> = {};
    for (const [pid, pct] of Object.entries(mappedPcts)) {
      if (pid !== 'parent_a' && pid !== 'parent_b') {
        extraPcts[pid] = pct;
      }
    }

    const mappedRecipient =
      child.benefitRecipient === 'split' || child.benefitRecipient === 'child'
        ? child.benefitRecipient
        : child.benefitRecipient
          ? idMap.get(child.benefitRecipient)
          : undefined;
    const mappedTaxRecipient =
      child.taxCreditRecipient === 'split' || child.taxCreditRecipient === 'child'
        ? child.taxCreditRecipient
        : child.taxCreditRecipient
          ? idMap.get(child.taxCreditRecipient)
          : undefined;

    return {
      id: child.id,
      careShareA: finalShares.parent_a ?? child.careShareA,
      pctA: mappedPcts.parent_a ?? renumberedParents[0].pct,
      pctB: mappedPcts.parent_b ?? renumberedParents[1].pct,
      ...(child.birth === undefined && child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
      ...(child.birth !== undefined ? { birth: child.birth } : {}),
      ...(child.payoutMode === 'direct_to_child' ? { payoutMode: 'direct_to_child' as const } : {}),
      ...(!isStandardAB ? { parentShares: finalShares } : {}),
      ...(Object.keys(extraPcts).length > 0 ? { parentPcts: extraPcts } : {}),
      ...(child.ownIncomeAnnual !== undefined ? { ownIncomeAnnual: child.ownIncomeAnnual } : {}),
      ...(child.childcareCostAnnual !== undefined ? { childcareCostAnnual: child.childcareCostAnnual } : {}),
      ...(child.specialNeedsAnnual !== undefined ? { specialNeedsAnnual: child.specialNeedsAnnual } : {}),
      ...(mappedRecipient !== undefined ? { benefitRecipient: mappedRecipient } : {}),
      ...(mappedTaxRecipient !== undefined ? { taxCreditRecipient: mappedTaxRecipient } : {}),
      ...(child.c !== undefined ? { c: child.c } : {}),
      ...(child.cp !== undefined ? { cp: child.cp } : {}),
    };
  });

  const firstChild = remappedChildren[0];
  const nextChild: V2ScenarioPayload['child'] = {
    id: firstChild.id,
    careShareA: firstChild.careShareA,
    ...(firstChild.ageBracket !== undefined ? { ageBracket: firstChild.ageBracket } : {}),
    ...(firstChild.birth !== undefined ? { birth: firstChild.birth } : {}),
    ...(firstChild.payoutMode === 'direct_to_child' ? { payoutMode: 'direct_to_child' } : {}),
    ...(firstChild.parentShares ? { parentShares: firstChild.parentShares } : {}),
    ...(firstChild.parentPcts ? { parentPcts: firstChild.parentPcts } : {}),
    ...(firstChild.ownIncomeAnnual !== undefined ? { ownIncomeAnnual: firstChild.ownIncomeAnnual } : {}),
    ...(firstChild.childcareCostAnnual !== undefined ? { childcareCostAnnual: firstChild.childcareCostAnnual } : {}),
    ...(firstChild.specialNeedsAnnual !== undefined ? { specialNeedsAnnual: firstChild.specialNeedsAnnual } : {}),
    ...(firstChild.benefitRecipient !== undefined ? { benefitRecipient: firstChild.benefitRecipient } : {}),
    ...(firstChild.taxCreditRecipient !== undefined ? { taxCreditRecipient: firstChild.taxCreditRecipient } : {}),
    ...(firstChild.c !== undefined ? { c: firstChild.c } : {}),
    ...(firstChild.cp !== undefined ? { cp: firstChild.cp } : {}),
  };

  const nextExtras = remappedChildren.slice(1);
  const nextExtraParents = renumberedParents.slice(2);

  // Remap all enabled spousal parentIds and manualPayers if any parent shifted IDs or was removed
  const remappedSpousals = [payload.spousal, ...(payload.extraSpousals ?? [])]
    .filter((s): s is SpousalSupportInput => Boolean(s?.enabled))
    .map((entry) => remapSpousalEntry(entry, idMap, renumberedParents));

  return canonicalizeV2Payload({
    v: 2,
    modelId: payload.modelId,
    year: payload.year,
    ...(payload.currency ? { currency: payload.currency } : {}),
    ...(payload.childBenefitsPoolMode === true ? { childBenefitsPoolMode: true } : {}),
    child: nextChild,
    ...(nextExtras.length > 0 ? { children: nextExtras } : {}),
    parents: {
      a: {
        netAnnual: renumberedParents[0].netAnnual,
        pct: firstChild.pctA,
        ...(renumberedParents[0].employmentStatus !== undefined
          ? { employmentStatus: renumberedParents[0].employmentStatus }
          : {}),
        ...(renumberedParents[0].livingCostAnnual !== undefined
          ? { livingCostAnnual: renumberedParents[0].livingCostAnnual }
          : {}),
        ...(renumberedParents[0].otherChildObligations !== undefined
          ? { otherChildObligations: renumberedParents[0].otherChildObligations }
          : {}),
      },
      b: {
        netAnnual: renumberedParents[1].netAnnual,
        pct: firstChild.pctB,
        ...(renumberedParents[1].employmentStatus !== undefined
          ? { employmentStatus: renumberedParents[1].employmentStatus }
          : {}),
        ...(renumberedParents[1].livingCostAnnual !== undefined
          ? { livingCostAnnual: renumberedParents[1].livingCostAnnual }
          : {}),
        ...(renumberedParents[1].otherChildObligations !== undefined
          ? { otherChildObligations: renumberedParents[1].otherChildObligations }
          : {}),
      },
    },
    ...(nextExtraParents.length > 0 ? { extraParents: nextExtraParents } : {}),
    ...(remappedSpousals[0] ? { spousal: remappedSpousals[0] } : {}),
    ...(remappedSpousals.length > 1 ? { extraSpousals: remappedSpousals.slice(1) } : {}),
  });
}

function round1Pct(value: number): number {
  const clamped = Math.min(100, Math.max(0, value));
  return Math.round(clamped * 10) / 10;
}

/**
 * Transfers effective or implied child percentages, country, and currency
 * from the active national ruleset (`at_v1`, `de_v1`, `ch_v1`) into `generic_v1`.
 */
export function carryOverNationalToGeneric(
  payload: V2ScenarioPayload,
  currentResult: V2RulesetCalculationResult,
): V2ScenarioPayload {
  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const allChildren = getAllV2Children(payload);

  const derivePct = (childIdx: number, pid: string, fallbackPct: number): number => {
    const breakdown = currentResult.childSupport.perChild[childIdx]?.parentBreakdown[pid];
    if (breakdown && breakdown.pct > 0) {
      return round1Pct(breakdown.pct);
    }
    const net = parentMap.get(pid)?.netAnnual ?? 0;
    if (breakdown && breakdown.contribution > 0 && net > 0) {
      return round1Pct((breakdown.contribution / net) * 100);
    }
    return fallbackPct;
  };

  const firstChild = allChildren[0];
  const nextPctA = derivePct(0, 'parent_a', payload.parents.a.pct);
  const nextPctB = derivePct(0, 'parent_b', payload.parents.b.pct);

  const nextExtraParents = (payload.extraParents ?? []).map((ep) => ({
    ...ep,
    pct: derivePct(0, ep.id, ep.pct),
  }));

  const firstExtraPcts: Record<string, number> = {};
  for (const pid of firstChild.parentIds) {
    if (pid !== 'parent_a' && pid !== 'parent_b') {
      firstExtraPcts[pid] = derivePct(0, pid, firstChild.parentPcts[pid] ?? 0);
    }
  }

  const countryCode =
    payload.modelId === 'at_v1' || payload.modelId === 'at_stub'
      ? 'AT'
      : payload.modelId === 'de_v1'
        ? 'DE'
        : payload.modelId === 'ch_v1'
          ? 'CH'
          : payload.modelId === 'li_v1'
            ? 'LI'
            : payload.modelId === 'lu_v1'
              ? 'LU'
              : payload.modelId === 'be_v1'
                ? 'BE'
                : payload.modelId === 'it_v1'
                  ? 'IT'
                  : payload.modelId === 'fr_v1'
                    ? 'FR'
                    : payload.modelId === 'nl_v1'
                      ? 'NL'
                      : payload.modelId === 'ie_v1'
                        ? 'IE'
                        : payload.modelId === 'mt_v1'
                          ? 'MT'
                          : payload.modelId === 'uk_v1'
                            ? 'GB'
                            : payload.modelId === 'us_v1'
                              ? 'US'
                              : payload.modelId === 'ca_v1'
                                ? 'CA'
                                : payload.modelId === 'au_v1'
                                  ? 'AU'
                                  : payload.modelId === 'es_v1'
                                    ? 'ES'
                                    : payload.modelId === 'nz_v1'
                                      ? 'NZ'
                                      : payload.modelId === 'dk_v1'
                                        ? 'DK'
                                        : payload.modelId === 'se_v1'
                                          ? 'SE'
                                          : payload.modelId === 'no_v1'
                                            ? 'NO'
                                            : payload.modelId === 'fi_v1'
                                              ? 'FI'
                                              : payload.modelId === 'is_v1'
                                                ? 'IS'
                                                : payload.modelId === 'hr_v1'
                                                  ? 'HR'
                                                  : payload.modelId === 'ba_v1'
                                                    ? 'BA'
                                                    : payload.modelId === 'rs_v1'
                                                      ? 'RS'
                                                      : payload.modelId === 'me_v1'
                                                        ? 'ME'
                                                        : payload.modelId === 'si_v1'
                                                          ? 'SI'
                                                          : payload.child.c;

  const nextChild: V2ScenarioPayload['child'] = {
    ...payload.child,
    ...(Object.keys(firstExtraPcts).length > 0 ? { parentPcts: firstExtraPcts } : {}),
    ...(countryCode ? { c: countryCode } : {}),
  };

  const nextExtras: V2ChildEntry[] = (payload.children ?? []).map((entry, idx) => {
    const childIdx = idx + 1;
    const normChild = allChildren[childIdx];
    const derivedA = derivePct(childIdx, 'parent_a', entry.pctA ?? nextPctA);
    const derivedB = derivePct(childIdx, 'parent_b', entry.pctB ?? nextPctB);
    const extraPcts: Record<string, number> = {};
    if (normChild) {
      for (const pid of normChild.parentIds) {
        if (pid !== 'parent_a' && pid !== 'parent_b') {
          extraPcts[pid] = derivePct(childIdx, pid, normChild.parentPcts[pid] ?? 0);
        }
      }
    }
    return {
      ...entry,
      pctA: derivedA,
      pctB: derivedB,
      ...(Object.keys(extraPcts).length > 0 ? { parentPcts: extraPcts } : {}),
    };
  });

  const keepCurrency = currentResult.currency !== 'EUR' ? currentResult.currency : undefined;

  return canonicalizeV2Payload({
    ...payload,
    modelId: 'generic_v1',
    ...(keepCurrency ? { currency: keepCurrency } : { currency: undefined }),
    child: nextChild,
    ...(nextExtras.length > 0 ? { children: nextExtras } : {}),
    parents: {
      a: { ...payload.parents.a, pct: nextPctA },
      b: { ...payload.parents.b, pct: nextPctB },
    },
    ...(nextExtraParents.length > 0 ? { extraParents: nextExtraParents } : {}),
  });
}
