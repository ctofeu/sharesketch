import { parseBirthDate } from './birthDate';
import { canonicalizeV2Payload } from './v2Migration';
import {
  getAllV2Children,
  getAllV2Parents,
  getAllV2Spousals,
  type BenefitRecipient,
  type NormalizedV2Child,
  type NormalizedV2Spousal,
  type SpousalSupportInput,
  type V2ChildEntry,
  type V2ExtraParent,
  type V2ParentInput,
  type V2ScenarioPayload,
} from './v2Types';

export type ExportScope =
  | { kind: 'all' }
  | { kind: 'child'; childId: string }
  | { kind: 'parent'; parentId: string };

export interface ScopedExportSummary {
  isFiltered: boolean;
  includedParentIds: readonly string[];
  excludedParentIds: readonly string[];
  includedChildIds: readonly string[];
  excludedChildIds: readonly string[];
  includedSpousalCount: number;
  excludedSpousalCount: number;
  parentIdMap: Readonly<Record<string, string>>;
  childIdMap: Readonly<Record<string, string>>;
  addedExternalChildObligations: boolean;
}

export interface ScopedExportResult {
  scope: ExportScope;
  payload: V2ScenarioPayload;
  summary: ScopedExportSummary;
}

const PARENT_LETTERS = 'abcdefghijklmnopqrstuvwxyz';

function compareNatural(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

function modelUsesOtherChildObligations(modelId: V2ScenarioPayload['modelId']): boolean {
  return (
    modelId === 'at_v1' ||
    modelId === 'de_v1' ||
    modelId === 'li_v1' ||
    modelId === 'fr_v1' ||
    modelId === 'nl_v1' ||
    modelId === 'uk_v1' ||
    modelId === 'us_v1' ||
    modelId === 'ca_v1' ||
    modelId === 'au_v1' ||
    modelId === 'nz_v1' ||
    modelId === 'hr_v1'
  );
}

function modelSplitsOtherChildByAge(modelId: V2ScenarioPayload['modelId']): boolean {
  return modelId === 'at_v1' || modelId === 'li_v1';
}

function isChildAtLeastTen(child: NormalizedV2Child, referenceYear: number): boolean {
  if (child.birth) {
    const parsed = parseBirthDate(child.birth);
    if (parsed) {
      return Math.max(0, referenceYear - parsed.year) >= 10;
    }
  }
  return child.ageBracket === '10-18' || child.ageBracket === '19+';
}

export function encodeExportScopeKey(scope: ExportScope): string {
  if (scope.kind === 'child') return `child:${scope.childId}`;
  if (scope.kind === 'parent') return `parent:${scope.parentId}`;
  return 'all';
}

export function decodeExportScopeKey(key: string): ExportScope {
  if (key.startsWith('child:') && key.length > 6) {
    return { kind: 'child', childId: key.slice(6) };
  }
  if (key.startsWith('parent:') && key.length > 7) {
    return { kind: 'parent', parentId: key.slice(7) };
  }
  return { kind: 'all' };
}

interface ResolvedSelection {
  keptParentIds: string[];
  keptChildren: NormalizedV2Child[];
  keptSpousals: NormalizedV2Spousal[];
}

function resolveSelection(
  allChildren: readonly NormalizedV2Child[],
  allSpousals: readonly NormalizedV2Spousal[],
  scope: ExportScope,
): ResolvedSelection | null {
  if (scope.kind === 'all') return null;

  if (scope.kind === 'child') {
    const target = allChildren.find((c) => c.id === scope.childId);
    if (!target) return null;
    const keptParentIds = [...target.parentIds].sort(compareNatural);
    if (keptParentIds.length < 2) return null;
    return {
      keptParentIds,
      keptChildren: [target],
      keptSpousals: [],
    };
  }

  // scope.kind === 'parent'
  const keptChildren = allChildren.filter((c) => c.parentIds.includes(scope.parentId));
  if (keptChildren.length === 0) return null;
  const keptSpousals = allSpousals.filter((s) => s.spouseIds.includes(scope.parentId));

  const parentIdSet = new Set<string>();
  for (const child of keptChildren) {
    for (const pid of child.parentIds) parentIdSet.add(pid);
  }
  for (const sp of keptSpousals) {
    parentIdSet.add(sp.spouseIds[0]);
    parentIdSet.add(sp.spouseIds[1]);
  }
  const keptParentIds = [...parentIdSet].sort(compareNatural);
  if (keptParentIds.length < 2) return null;

  return {
    keptParentIds,
    keptChildren,
    keptSpousals,
  };
}

function isTrulyFiltered(
  allParents: readonly V2ExtraParent[],
  allChildren: readonly NormalizedV2Child[],
  allSpousals: readonly NormalizedV2Spousal[],
  sel: ResolvedSelection,
): boolean {
  return (
    sel.keptParentIds.length < allParents.length ||
    sel.keptChildren.length < allChildren.length ||
    sel.keptSpousals.length < allSpousals.length
  );
}

/**
 * Lists all meaningful focus scopes (single child or parent) that actually exclude
 * at least one parent, child, or spousal claim from the active scenario.
 * Returns `[]` for standard 1-child, 2-parent, 0-spousal scenarios.
 */
export function listAvailableExportScopes(payload: V2ScenarioPayload): ExportScope[] {
  const allParents = getAllV2Parents(payload);
  const allChildren = getAllV2Children(payload);
  const allSpousals = getAllV2Spousals(payload);
  const scopes: ExportScope[] = [];

  for (const child of allChildren) {
    const scope: ExportScope = { kind: 'child', childId: child.id };
    const sel = resolveSelection(allChildren, allSpousals, scope);
    if (sel && isTrulyFiltered(allParents, allChildren, allSpousals, sel)) {
      scopes.push(scope);
    }
  }

  for (const parent of allParents) {
    const scope: ExportScope = { kind: 'parent', parentId: parent.id };
    const sel = resolveSelection(allChildren, allSpousals, scope);
    if (sel && isTrulyFiltered(allParents, allChildren, allSpousals, sel)) {
      scopes.push(scope);
    }
  }

  return scopes;
}

function remapRecipient(
  recipient: BenefitRecipient | undefined,
  parentIdMap: ReadonlyMap<string, string>,
): BenefitRecipient | undefined {
  if (recipient === undefined) return undefined;
  if (recipient === 'split' || recipient === 'child') return recipient;
  return parentIdMap.get(recipient);
}

function buildParentInput(
  src: V2ExtraParent,
  extraExcludedUnder10: number,
  extraExcluded10Plus: number,
  usesOtherObligations: boolean,
  splitsByAge: boolean,
): { input: V2ParentInput; addedObligation: boolean } {
  const baseOther = src.otherChildObligations ?? 0;
  const baseOther10Plus = src.otherChildObligations10Plus ?? 0;
  const totalOther = usesOtherObligations
    ? Math.min(20, baseOther + (splitsByAge ? extraExcludedUnder10 : extraExcludedUnder10 + extraExcluded10Plus))
    : baseOther;
  const totalOther10Plus =
    usesOtherObligations && splitsByAge
      ? Math.min(20, baseOther10Plus + extraExcluded10Plus)
      : baseOther10Plus;
  const addedObligation =
    usesOtherObligations && (totalOther > baseOther || totalOther10Plus > baseOther10Plus);

  const input: V2ParentInput = {
    netAnnual: src.netAnnual,
    pct: src.pct,
    ...(src.employmentStatus !== undefined ? { employmentStatus: src.employmentStatus } : {}),
    ...(src.livingCostAnnual !== undefined ? { livingCostAnnual: src.livingCostAnnual } : {}),
    ...(totalOther > 0 ? { otherChildObligations: totalOther } : {}),
    ...(totalOther10Plus > 0 ? { otherChildObligations10Plus: totalOther10Plus } : {}),
  };
  return { input, addedObligation };
}

/**
 * Produces a privacy-filtered, anonymously renumbered export payload containing only
 * data directly connected to the chosen child or parent focus.
 */
export function buildScopedExportPayload(
  payload: V2ScenarioPayload,
  scope: ExportScope,
): ScopedExportResult {
  const allParents = getAllV2Parents(payload);
  const allChildren = getAllV2Children(payload);
  const allSpousals = getAllV2Spousals(payload);

  const sel = resolveSelection(allChildren, allSpousals, scope);
  if (!sel || !isTrulyFiltered(allParents, allChildren, allSpousals, sel)) {
    const canonical = canonicalizeV2Payload(payload);
    const parentIdMap: Record<string, string> = {};
    for (const p of allParents) parentIdMap[p.id] = p.id;
    const childIdMap: Record<string, string> = {};
    for (const c of allChildren) childIdMap[c.id] = c.id;
    return {
      scope: { kind: 'all' },
      payload: canonical,
      summary: {
        isFiltered: false,
        includedParentIds: allParents.map((p) => p.id),
        excludedParentIds: [],
        includedChildIds: allChildren.map((c) => c.id),
        excludedChildIds: [],
        includedSpousalCount: allSpousals.length,
        excludedSpousalCount: 0,
        parentIdMap,
        childIdMap,
        addedExternalChildObligations: false,
      },
    };
  }

  const keptParentSet = new Set(sel.keptParentIds);
  const keptChildSet = new Set(sel.keptChildren.map((c) => c.id));
  const excludedParentIds = allParents.map((p) => p.id).filter((id) => !keptParentSet.has(id));
  const excludedChildIds = allChildren.map((c) => c.id).filter((id) => !keptChildSet.has(id));
  const excludedChildren = allChildren.filter((c) => !keptChildSet.has(c.id));

  const parentIdMapObj: Record<string, string> = {};
  const parentIdMap = new Map<string, string>();
  sel.keptParentIds.forEach((oldId, idx) => {
    const newId = `parent_${PARENT_LETTERS[idx]}`;
    parentIdMapObj[oldId] = newId;
    parentIdMap.set(oldId, newId);
  });

  const childIdMapObj: Record<string, string> = {};
  const childIdMap = new Map<string, string>();
  sel.keptChildren.forEach((child, idx) => {
    const newId = `child_${idx + 1}`;
    childIdMapObj[child.id] = newId;
    childIdMap.set(child.id, newId);
  });

  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const usesOtherObligations = modelUsesOtherChildObligations(payload.modelId);
  const splitsByAge = modelSplitsOtherChildByAge(payload.modelId);
  let addedExternalChildObligations = false;

  const remappedChildren: V2ChildEntry[] = sel.keptChildren.map((child, idx) => {
    const newChildId = `child_${idx + 1}`;
    const mappedShares: Record<string, number> = {};
    for (const [oldPid, share] of Object.entries(child.parentShares)) {
      const newPid = parentIdMap.get(oldPid);
      if (newPid) mappedShares[newPid] = share;
    }

    const mappedPcts: Record<string, number> = {};
    for (const [oldPid, pct] of Object.entries(child.parentPcts)) {
      const newPid = parentIdMap.get(oldPid);
      if (newPid) mappedPcts[newPid] = pct;
    }

    const shareKeys = Object.keys(mappedShares);
    const isStandardAB =
      shareKeys.length === 2 && shareKeys.includes('parent_a') && shareKeys.includes('parent_b');

    const extraPcts: Record<string, number> = {};
    for (const [pid, pct] of Object.entries(mappedPcts)) {
      if (pid !== 'parent_a' && pid !== 'parent_b') extraPcts[pid] = pct;
    }

    const mappedBenefitRecipient = remapRecipient(child.benefitRecipient, parentIdMap);
    const mappedTaxRecipient = remapRecipient(child.taxCreditRecipient, parentIdMap);

    const entry: V2ChildEntry = {
      id: newChildId,
      careShareA: mappedShares.parent_a ?? child.careShareA,
      pctA: mappedPcts.parent_a ?? 0,
      pctB: mappedPcts.parent_b ?? 0,
      ...(child.birth === undefined && child.ageBracket !== undefined
        ? { ageBracket: child.ageBracket }
        : {}),
      ...(child.birth !== undefined ? { birth: child.birth } : {}),
      ...(child.payoutMode === 'direct_to_child' ? { payoutMode: 'direct_to_child' } : {}),
      ...(!isStandardAB ? { parentShares: mappedShares } : {}),
      ...(Object.keys(extraPcts).length > 0 ? { parentPcts: extraPcts } : {}),
      ...(child.ownIncomeAnnual !== undefined ? { ownIncomeAnnual: child.ownIncomeAnnual } : {}),
      ...(child.childcareCostAnnual !== undefined
        ? { childcareCostAnnual: child.childcareCostAnnual }
        : {}),
      ...(child.specialNeedsAnnual !== undefined
        ? { specialNeedsAnnual: child.specialNeedsAnnual }
        : {}),
      ...(mappedBenefitRecipient !== undefined ? { benefitRecipient: mappedBenefitRecipient } : {}),
      ...(mappedTaxRecipient !== undefined ? { taxCreditRecipient: mappedTaxRecipient } : {}),
      ...(child.c !== undefined ? { c: child.c } : {}),
      ...(child.cp !== undefined ? { cp: child.cp } : {}),
    };
    return entry;
  });

  const firstChildEntry = remappedChildren[0];
  const rootChild: V2ScenarioPayload['child'] = {
    id: firstChildEntry.id,
    careShareA: firstChildEntry.careShareA,
    ...(firstChildEntry.ageBracket !== undefined ? { ageBracket: firstChildEntry.ageBracket } : {}),
    ...(firstChildEntry.birth !== undefined ? { birth: firstChildEntry.birth } : {}),
    ...(firstChildEntry.payoutMode === 'direct_to_child'
      ? { payoutMode: 'direct_to_child' }
      : {}),
    ...(firstChildEntry.parentShares ? { parentShares: firstChildEntry.parentShares } : {}),
    ...(firstChildEntry.parentPcts ? { parentPcts: firstChildEntry.parentPcts } : {}),
    ...(firstChildEntry.ownIncomeAnnual !== undefined
      ? { ownIncomeAnnual: firstChildEntry.ownIncomeAnnual }
      : {}),
    ...(firstChildEntry.childcareCostAnnual !== undefined
      ? { childcareCostAnnual: firstChildEntry.childcareCostAnnual }
      : {}),
    ...(firstChildEntry.specialNeedsAnnual !== undefined
      ? { specialNeedsAnnual: firstChildEntry.specialNeedsAnnual }
      : {}),
    ...(firstChildEntry.benefitRecipient !== undefined
      ? { benefitRecipient: firstChildEntry.benefitRecipient }
      : {}),
    ...(firstChildEntry.taxCreditRecipient !== undefined
      ? { taxCreditRecipient: firstChildEntry.taxCreditRecipient }
      : {}),
    ...(firstChildEntry.c !== undefined ? { c: firstChildEntry.c } : {}),
    ...(firstChildEntry.cp !== undefined ? { cp: firstChildEntry.cp } : {}),
  };

  const buildParentForIndex = (idx: number, overridePct?: number): V2ParentInput => {
    const oldId = sel.keptParentIds[idx];
    const src = parentMap.get(oldId)!;
    const excludedForParent = excludedChildren.filter((c) => c.parentIds.includes(oldId));
    let extraUnder10 = 0;
    let extra10Plus = 0;
    for (const c of excludedForParent) {
      if (isChildAtLeastTen(c, payload.year)) extra10Plus += 1;
      else extraUnder10 += 1;
    }
    const built = buildParentInput(
      overridePct !== undefined ? { ...src, pct: overridePct } : src,
      extraUnder10,
      extra10Plus,
      usesOtherObligations,
      splitsByAge,
    );
    if (built.addedObligation) addedExternalChildObligations = true;
    return built.input;
  };

  const parentAInput = buildParentForIndex(0, firstChildEntry.pctA);
  const parentBInput = buildParentForIndex(1, firstChildEntry.pctB);
  const extraParents: V2ExtraParent[] = sel.keptParentIds.slice(2).map((_, offset) => {
    const idx = offset + 2;
    const newId = `parent_${PARENT_LETTERS[idx]}`;
    const pInput = buildParentForIndex(idx, firstChildEntry.parentPcts?.[newId]);
    return {
      id: newId,
      ...pInput,
    };
  });

  const remappedSpousals: SpousalSupportInput[] = sel.keptSpousals.map((sp) => {
    const mappedA = parentIdMap.get(sp.spouseIds[0])!;
    const mappedB = parentIdMap.get(sp.spouseIds[1])!;
    const pair = [mappedA, mappedB].sort(compareNatural) as [string, string];
    const isStandard = pair[0] === 'parent_a' && pair[1] === 'parent_b';
    if (sp.mode === 'manual') {
      const mappedPayer = sp.manualPayer ? parentIdMap.get(sp.manualPayer) : undefined;
      return {
        enabled: true,
        mode: 'manual',
        ...(!isStandard ? { parentIds: pair } : {}),
        manualAnnual: sp.manualAnnual ?? 0,
        manualPayer:
          mappedPayer === pair[0] || mappedPayer === pair[1] ? mappedPayer : pair[0],
      };
    }
    return {
      enabled: true,
      mode: 'income_diff_pct',
      ...(!isStandard ? { parentIds: pair } : {}),
      diffPct: sp.diffPct ?? 0,
    };
  });

  const scoped = canonicalizeV2Payload({
    v: 2,
    modelId: payload.modelId,
    year: payload.year,
    ...(payload.currency ? { currency: payload.currency } : {}),
    ...(payload.childBenefitsPoolMode === true ? { childBenefitsPoolMode: true } : {}),
    child: rootChild,
    ...(remappedChildren.length > 1 ? { children: remappedChildren.slice(1) } : {}),
    parents: {
      a: parentAInput,
      b: parentBInput,
    },
    ...(extraParents.length > 0 ? { extraParents } : {}),
    ...(remappedSpousals[0] ? { spousal: remappedSpousals[0] } : {}),
    ...(remappedSpousals.length > 1 ? { extraSpousals: remappedSpousals.slice(1) } : {}),
  });

  return {
    scope,
    payload: scoped,
    summary: {
      isFiltered: true,
      includedParentIds: sel.keptParentIds,
      excludedParentIds,
      includedChildIds: sel.keptChildren.map((c) => c.id),
      excludedChildIds,
      includedSpousalCount: sel.keptSpousals.length,
      excludedSpousalCount: allSpousals.length - sel.keptSpousals.length,
      parentIdMap: parentIdMapObj,
      childIdMap: childIdMapObj,
      addedExternalChildObligations,
    },
  };
}
