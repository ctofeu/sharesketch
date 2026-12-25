import { deriveAgeInfoForYear } from './birthDate';
import type { RulesetModelId } from './rulesetAdapter';
import type { AgeBracket, CountryPeriod, FlowDirection, IsoCountry, ParentInput } from './types';

export type ParentPartyId = string; // pseudonymized: "parent_a", "parent_b", "parent_c", ...
export type ChildPartyId = string; // pseudonymized: "child_1", "child_2", ...
export type PartyId = ParentPartyId | ChildPartyId;
export type TransferCategory = 'child' | 'spousal';
export type ChildPayoutMode = 'between_parents' | 'direct_to_child';
export type SpousalSupportMode = 'manual' | 'income_diff_pct';

export const MAX_CHILDREN = 8;
export const MAX_PARENTS = 6;

export interface V2ExtraParent {
  id: string; // e.g. "parent_c"
  netAnnual: number;
  pct: number; // default child percentage (0..100)
}

export interface SpousalSupportInput {
  enabled: boolean;
  /** Generic V2 sketch mode; national rules differ significantly. */
  mode: SpousalSupportMode;
  /**
   * Optional participating spouse pair (exactly 2 distinct parent IDs, sorted naturally).
   * Omitted on wire when standard `['parent_a', 'parent_b']`.
   */
  parentIds?: [ParentPartyId, ParentPartyId];
  manualAnnual?: number; // >= 0 when mode === 'manual'
  manualPayer?: ParentPartyId; // must be one of parentIds (defaults to first spouse)
  diffPct?: number; // 0..100 when mode === 'income_diff_pct'
}

export interface V2ChildEntry {
  id: string; // pseudonymized ID, e.g. "child_2"
  ageBracket?: AgeBracket;
  /** Optional birth date (`YYYY`, `YYYY-MM`, or `YYYY-MM-DD`). */
  birth?: string;
  careShareA: number; // 0..1 (fallback for standard 2-parent mode; inactive when direct_to_child)
  payoutMode?: ChildPayoutMode; // omitted on wire when 'between_parents'
  pctA?: number; // 0..100, optional override (defaults to parents.a.pct)
  pctB?: number; // 0..100, optional override (defaults to parents.b.pct)
  /**
   * Optional participating parents & care shares (values in [0, 1], summing to 1).
   * Enables both patchwork (e.g. { parent_a: 0.5, parent_c: 0.5 }) and 3+ co-parenting.
   * Omitted on wire when standard 2-parent { parent_a, parent_b } split.
   */
  parentShares?: Record<string, number>;
  /** Optional per-parent child percentage overrides (0..100) keyed by parent ID. */
  parentPcts?: Record<string, number>;
  c?: IsoCountry;
  cp?: CountryPeriod[];
}

export interface V2ScenarioPayload {
  v: 2;
  modelId: RulesetModelId;
  year: number;
  child: {
    id: string; // pseudonymized ID, e.g. "child_1"
    ageBracket?: AgeBracket;
    /** Optional birth date (`YYYY`, `YYYY-MM`, or `YYYY-MM-DD`). */
    birth?: string;
    careShareA: number; // 0..1 (inactive when payoutMode === 'direct_to_child')
    payoutMode?: ChildPayoutMode; // omitted on wire when 'between_parents'
    parentShares?: Record<string, number>;
    parentPcts?: Record<string, number>;
    c?: IsoCountry;
    cp?: CountryPeriod[];
  };
  /** Optional additional children (child_2..child_8). Omitted on wire when empty. */
  children?: V2ChildEntry[];
  parents: {
    a: ParentInput;
    b: ParentInput;
  };
  /** Optional additional parents (parent_c..parent_f). Omitted on wire when empty. */
  extraParents?: V2ExtraParent[];
  /** Omitted on wire when disabled. */
  spousal?: SpousalSupportInput;
}

export interface NormalizedV2Child {
  id: string;
  ageBracket?: AgeBracket;
  birth?: string;
  careShareA: number;
  payoutMode: ChildPayoutMode;
  pctA: number;
  pctB: number;
  parentIds: readonly string[];
  parentShares: Readonly<Record<string, number>>;
  parentPcts: Readonly<Record<string, number>>;
  c?: IsoCountry;
  cp?: CountryPeriod[];
}

function compareNatural(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * Returns all parents (`parent_a`, `parent_b`, plus optional `extraParents[]`)
 * sorted alphabetically/numerically.
 */
export function getAllV2Parents(payload: V2ScenarioPayload): V2ExtraParent[] {
  return [
    { id: 'parent_a', netAnnual: payload.parents.a.netAnnual, pct: payload.parents.a.pct },
    { id: 'parent_b', netAnnual: payload.parents.b.netAnnual, pct: payload.parents.b.pct },
    ...(payload.extraParents ?? []).map((p) => ({ ...p })),
  ].sort((a, b) => compareNatural(a.id, b.id));
}

function resolveChildParents(
  entry: {
    careShareA: number;
    pctA?: number;
    pctB?: number;
    parentShares?: Record<string, number>;
    parentPcts?: Record<string, number>;
  },
  allParents: readonly V2ExtraParent[],
): {
  parentIds: string[];
  parentShares: Record<string, number>;
  parentPcts: Record<string, number>;
} {
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  let parentIds: string[];
  const parentShares: Record<string, number> = {};

  if (entry.parentShares && Object.keys(entry.parentShares).length >= 2) {
    parentIds = Object.keys(entry.parentShares)
      .filter((id) => parentMap.has(id))
      .sort(compareNatural);
    if (parentIds.length >= 2) {
      for (const id of parentIds) {
        parentShares[id] = entry.parentShares[id];
      }
    } else {
      parentIds = ['parent_a', 'parent_b'];
      parentShares.parent_a = entry.careShareA;
      parentShares.parent_b = 1 - entry.careShareA;
    }
  } else {
    parentIds = ['parent_a', 'parent_b'];
    parentShares.parent_a = entry.careShareA;
    parentShares.parent_b = 1 - entry.careShareA;
  }

  const parentPcts: Record<string, number> = {};
  for (const id of parentIds) {
    const basePct = parentMap.get(id)?.pct ?? 0;
    const override =
      entry.parentPcts?.[id] !== undefined
        ? entry.parentPcts[id]
        : id === 'parent_a' && entry.pctA !== undefined
          ? entry.pctA
          : id === 'parent_b' && entry.pctB !== undefined
            ? entry.pctB
            : basePct;
    parentPcts[id] = override;
  }

  return { parentIds, parentShares, parentPcts };
}

/**
 * Returns all children (`child_1` plus optional `children[]`) with resolved parent sets,
 * care shares, percentages, and payoutMode.
 */
export function getAllV2Children(payload: V2ScenarioPayload): NormalizedV2Child[] {
  const allParents = getAllV2Parents(payload);

  const firstResolved = resolveChildParents(payload.child, allParents);
  const firstAgeBracket =
    payload.child.ageBracket ??
    (payload.child.birth !== undefined
      ? deriveAgeInfoForYear(payload.child.birth, payload.year)?.bracketAtYearEnd
      : undefined);
  const first: NormalizedV2Child = {
    id: payload.child.id,
    careShareA: payload.child.careShareA,
    payoutMode: payload.child.payoutMode ?? 'between_parents',
    pctA: firstResolved.parentPcts.parent_a ?? payload.parents.a.pct,
    pctB: firstResolved.parentPcts.parent_b ?? payload.parents.b.pct,
    parentIds: firstResolved.parentIds,
    parentShares: firstResolved.parentShares,
    parentPcts: firstResolved.parentPcts,
    ...(firstAgeBracket !== undefined ? { ageBracket: firstAgeBracket } : {}),
    ...(payload.child.birth !== undefined ? { birth: payload.child.birth } : {}),
    ...(payload.child.c !== undefined ? { c: payload.child.c } : {}),
    ...(payload.child.cp !== undefined ? { cp: payload.child.cp } : {}),
  };

  const extras: NormalizedV2Child[] = (payload.children ?? []).map((entry) => {
    const resolved = resolveChildParents(entry, allParents);
    const derivedBracket =
      entry.ageBracket ??
      (entry.birth !== undefined
        ? deriveAgeInfoForYear(entry.birth, payload.year)?.bracketAtYearEnd
        : undefined);
    return {
      id: entry.id,
      careShareA: entry.careShareA,
      payoutMode: entry.payoutMode ?? 'between_parents',
      pctA: resolved.parentPcts.parent_a ?? entry.pctA ?? payload.parents.a.pct,
      pctB: resolved.parentPcts.parent_b ?? entry.pctB ?? payload.parents.b.pct,
      parentIds: resolved.parentIds,
      parentShares: resolved.parentShares,
      parentPcts: resolved.parentPcts,
      ...(derivedBracket !== undefined ? { ageBracket: derivedBracket } : {}),
      ...(entry.birth !== undefined ? { birth: entry.birth } : {}),
      ...(entry.c !== undefined ? { c: entry.c } : {}),
      ...(entry.cp !== undefined ? { cp: entry.cp } : {}),
    };
  });

  return [first, ...extras].sort((a, b) => compareNatural(a.id, b.id));
}

export interface DirectedTransfer {
  from: ParentPartyId;
  to: PartyId;
  category: TransferCategory;
  annualAmount: number;
  monthlyAmount: number;
  childId?: string;
}

export interface InformativeParentNetSummary {
  direction: FlowDirection;
  annualNet: number;
  monthlyNet: number;
  informativeOnly: true;
  /** Only populated when the spouse pair is NOT the default `['parent_a', 'parent_b']`. */
  pairIds?: readonly [ParentPartyId, ParentPartyId];
}

export interface V2ChildParentBreakdown {
  pct: number;
  contribution: number;
  careShare: number;
  expectedByCare: number;
  delta: number;
}

export interface V2ChildCalculation {
  childId: string;
  ageBracket?: AgeBracket;
  payoutMode: ChildPayoutMode;
  pctA: number;
  pctB: number;
  contributionA: number;
  contributionB: number;
  totalDemand: number;
  careShareA: number;
  careShareB: number;
  expectedByCareA: number;
  expectedByCareB: number;
  deltaA: number;
  direction: FlowDirection | 'direct_to_child' | 'multi_parent';
  transfers: readonly DirectedTransfer[];
  parentBreakdown: Readonly<Record<string, V2ChildParentBreakdown>>;
}

export interface V2ParentTotals {
  netAnnual: number;
  totalChildContribution: number;
  postChildBase: number;
  childCount: number;
  totalCashOutgoing: number;
  totalCashIncoming: number;
  /** `totalCashIncoming - totalCashOutgoing` (positive = net receiver, negative = net payer). */
  netCashFlow: number;
}

export interface V2CalculationResult {
  modelId: RulesetModelId;
  payoutMode: ChildPayoutMode;
  parentTotals: Readonly<Record<string, V2ParentTotals>>;
  childSupport: {
    contributionA: number;
    contributionB: number;
    totalDemand: number;
    careShareA: number;
    careShareB: number;
    expectedByCareA: number;
    expectedByCareB: number;
    deltaA: number;
    direction: FlowDirection | 'direct_to_child' | 'mixed' | 'multi_parent';
    transfers: readonly DirectedTransfer[];
    perChild: readonly V2ChildCalculation[];
    betweenParentsTransfer: DirectedTransfer | null;
    /** Pairwise-netted inter-parent transfers across all between_parents children (supports patchwork & 3+ co-parenting). */
    interParentTransfers: readonly DirectedTransfer[];
    directChildTransfers: readonly DirectedTransfer[];
  };
  spousalSupport: {
    enabled: boolean;
    mode?: SpousalSupportMode;
    spouseIds: readonly [ParentPartyId, ParentPartyId];
    postChildBaseA: number;
    postChildBaseB: number;
    direction: FlowDirection;
    transfer: DirectedTransfer | null;
  };
  transfers: readonly DirectedTransfer[];
  /**
   * Populated ONLY when `parent_a <-> parent_b` child support AND `spousalSupport.enabled === true`.
   * Strictly `null` whenever all children use `'direct_to_child'` or when no child involves `parent_a <-> parent_b`.
   */
  parentNetSummary: InformativeParentNetSummary | null;
}

export function createDefaultV2Scenario(): V2ScenarioPayload {
  return {
    v: 2,
    modelId: 'generic_v1',
    year: 2026,
    child: {
      id: 'child_1',
      careShareA: 0.57,
    },
    parents: {
      a: { netAnnual: 48000, pct: 20 },
      b: { netAnnual: 36000, pct: 20 },
    },
  };
}

/**
 * Generates the next unused pseudonymized child ID (`child_2`, `child_3`, ...).
 */
export function nextChildId(payload: V2ScenarioPayload): string {
  const used = new Set([payload.child.id, ...(payload.children ?? []).map((c) => c.id)]);
  for (let i = 2; i <= MAX_CHILDREN + 10; i++) {
    const candidate = `child_${i}`;
    if (!used.has(candidate)) return candidate;
  }
  return `child_${Date.now()}`;
}

/**
 * Generates the next unused pseudonymized extra parent ID (`parent_c`, `parent_d`, ...).
 */
export function nextParentId(payload: V2ScenarioPayload): string {
  const used = new Set(['parent_a', 'parent_b', ...(payload.extraParents ?? []).map((p) => p.id)]);
  const letters = 'cdefghijklmnopqrstuvwxyz';
  for (const ch of letters) {
    const candidate = `parent_${ch}`;
    if (!used.has(candidate)) return candidate;
  }
  return `parent_${Date.now()}`;
}
