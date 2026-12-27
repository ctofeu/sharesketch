import { deriveAgeInfoForYear } from './birthDate';
import type { AgeBracket, CountryPeriod, FlowDirection, IsoCountry, ParentInput } from './types';

export type RulesetModelId =
  | 'generic_v1'
  | 'at_v1'
  | 'de_v1'
  | 'ch_v1'
  | 'li_v1'
  | 'lu_v1'
  | 'be_v1'
  | 'it_v1'
  | 'fr_v1'
  | 'nl_v1'
  | 'ie_v1'
  | 'mt_v1'
  | 'uk_v1'
  | 'us_v1'
  | 'ca_v1'
  | 'au_v1'
  | 'es_v1'
  | 'nz_v1'
  | 'dk_v1'
  | 'se_v1'
  | 'no_v1'
  | 'fi_v1'
  | 'is_v1'
  | 'hr_v1'
  | 'ba_v1'
  | 'rs_v1'
  | 'me_v1'
  | 'si_v1'
  | 'pl_v1'
  | 'cz_v1'
  | 'sk_v1'
  | 'hu_v1'
  | 'pt_v1'
  | 'gr_v1'
  | 'cy_v1'
  | 'ro_v1'
  | 'bg_v1'
  | 'ee_v1'
  | 'lv_v1'
  | 'lt_v1';

export const KNOWN_RULESET_MODEL_IDS: ReadonlySet<RulesetModelId> = new Set<RulesetModelId>([
  'generic_v1',
  'at_v1',
  'de_v1',
  'ch_v1',
  'li_v1',
  'lu_v1',
  'be_v1',
  'it_v1',
  'fr_v1',
  'nl_v1',
  'ie_v1',
  'mt_v1',
  'uk_v1',
  'us_v1',
  'ca_v1',
  'au_v1',
  'es_v1',
  'nz_v1',
  'dk_v1',
  'se_v1',
  'no_v1',
  'fi_v1',
  'is_v1',
  'hr_v1',
  'ba_v1',
  'rs_v1',
  'me_v1',
  'si_v1',
  'pl_v1',
  'cz_v1',
  'sk_v1',
  'hu_v1',
  'pt_v1',
  'gr_v1',
  'cy_v1',
  'ro_v1',
  'bg_v1',
  'ee_v1',
  'lv_v1',
  'lt_v1',
]);

export type ParentPartyId = string; // pseudonymized: "parent_a", "parent_b", "parent_c", ...
export type ChildPartyId = string; // pseudonymized: "child_1", "child_2", ...
export type PartyId = ParentPartyId | ChildPartyId;
export type TransferCategory = 'child' | 'spousal';
export type ChildPayoutMode = 'between_parents' | 'direct_to_child';
export type SpousalSupportMode = 'manual' | 'income_diff_pct';
export type CurrencyCode =
  | 'EUR'
  | 'CHF'
  | 'GBP'
  | 'USD'
  | 'CAD'
  | 'AUD'
  | 'NZD'
  | 'DKK'
  | 'SEK'
  | 'NOK'
  | 'ISK'
  | 'BAM'
  | 'RSD'
  | 'PLN'
  | 'CZK'
  | 'HUF'
  | 'RON';
export type EmploymentStatus = 'employed' | 'not_employed';
export type BenefitRecipient = ParentPartyId | 'split' | 'child';

export const MAX_CHILDREN = 12;
export const MAX_PARENTS = 6;
export const MAX_SPOUSALS = 6;

export interface V2ParentInput extends ParentInput {
  employmentStatus?: EmploymentStatus;
  livingCostAnnual?: number;
  /** @internal Populated by singleParentChildren.ts for ruleset evaluation; never serialized on wire. */
  otherChildObligations?: number;
  /** @internal Populated by singleParentChildren.ts for AT/LI (-2% deduction each); never serialized on wire. */
  otherChildObligations10Plus?: number;
}

export interface V2ExtraParent {
  id: string; // e.g. "parent_c"
  netAnnual: number;
  pct: number; // default child percentage (0..100)
  employmentStatus?: EmploymentStatus;
  livingCostAnnual?: number;
  /** @internal Populated by singleParentChildren.ts for ruleset evaluation; never serialized on wire. */
  otherChildObligations?: number;
  /** @internal Populated by singleParentChildren.ts for AT/LI (-2% deduction each); never serialized on wire. */
  otherChildObligations10Plus?: number;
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
  ownIncomeAnnual?: number;
  childcareCostAnnual?: number;
  specialNeedsAnnual?: number;
  benefitRecipient?: BenefitRecipient;
  taxCreditRecipient?: BenefitRecipient;
  c?: IsoCountry;
  cp?: CountryPeriod[];
}

export interface V2ScenarioPayload {
  v: 2;
  modelId: RulesetModelId;
  year: number;
  /** Optional display/calculation currency. Omitted on wire when matching model default. */
  currency?: CurrencyCode;
  /** Optional alternative Child-Pool mode: benefits + parent % belong to the child first, then split by care share. */
  childBenefitsPoolMode?: boolean;
  child: {
    id: string; // pseudonymized ID, e.g. "child_1"
    ageBracket?: AgeBracket;
    /** Optional birth date (`YYYY`, `YYYY-MM`, or `YYYY-MM-DD`). */
    birth?: string;
    careShareA: number; // 0..1 (inactive when payoutMode === 'direct_to_child')
    payoutMode?: ChildPayoutMode; // omitted on wire when 'between_parents'
    parentShares?: Record<string, number>;
    parentPcts?: Record<string, number>;
    ownIncomeAnnual?: number;
    childcareCostAnnual?: number;
    specialNeedsAnnual?: number;
    benefitRecipient?: BenefitRecipient;
    taxCreditRecipient?: BenefitRecipient;
    c?: IsoCountry;
    cp?: CountryPeriod[];
  };
  /** Optional additional children (child_2..child_8). Omitted on wire when empty. */
  children?: V2ChildEntry[];
  parents: {
    a: V2ParentInput;
    b: V2ParentInput;
  };
  /** Optional additional parents (parent_c..parent_f). Omitted on wire when empty. */
  extraParents?: V2ExtraParent[];
  /** Primary spousal support claim (omitted on wire when disabled). */
  spousal?: SpousalSupportInput;
  /** Optional additional spousal support claims (omitted on wire when empty). */
  extraSpousals?: SpousalSupportInput[];
}

export interface NormalizedV2Spousal {
  id: string; // "spousal_1", "spousal_2", ...
  mode: SpousalSupportMode;
  spouseIds: readonly [ParentPartyId, ParentPartyId];
  manualAnnual?: number;
  manualPayer?: ParentPartyId;
  diffPct?: number;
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
  ownIncomeAnnual?: number;
  childcareCostAnnual?: number;
  specialNeedsAnnual?: number;
  benefitRecipient?: BenefitRecipient;
  taxCreditRecipient?: BenefitRecipient;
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
    {
      id: 'parent_a',
      netAnnual: payload.parents.a.netAnnual,
      pct: payload.parents.a.pct,
      ...(payload.parents.a.employmentStatus !== undefined
        ? { employmentStatus: payload.parents.a.employmentStatus }
        : {}),
      ...(payload.parents.a.livingCostAnnual !== undefined
        ? { livingCostAnnual: payload.parents.a.livingCostAnnual }
        : {}),
      ...(payload.parents.a.otherChildObligations !== undefined
        ? { otherChildObligations: payload.parents.a.otherChildObligations }
        : {}),
      ...(payload.parents.a.otherChildObligations10Plus !== undefined
        ? { otherChildObligations10Plus: payload.parents.a.otherChildObligations10Plus }
        : {}),
    },
    {
      id: 'parent_b',
      netAnnual: payload.parents.b.netAnnual,
      pct: payload.parents.b.pct,
      ...(payload.parents.b.employmentStatus !== undefined
        ? { employmentStatus: payload.parents.b.employmentStatus }
        : {}),
      ...(payload.parents.b.livingCostAnnual !== undefined
        ? { livingCostAnnual: payload.parents.b.livingCostAnnual }
        : {}),
      ...(payload.parents.b.otherChildObligations !== undefined
        ? { otherChildObligations: payload.parents.b.otherChildObligations }
        : {}),
      ...(payload.parents.b.otherChildObligations10Plus !== undefined
        ? { otherChildObligations10Plus: payload.parents.b.otherChildObligations10Plus }
        : {}),
    },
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

  if (entry.parentShares && Object.keys(entry.parentShares).length >= 1) {
    parentIds = Object.keys(entry.parentShares)
      .filter((id) => parentMap.has(id))
      .sort(compareNatural);
    if (parentIds.length === 1) {
      parentShares[parentIds[0]] = 1;
    } else if (parentIds.length >= 2) {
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
    ...(payload.child.ownIncomeAnnual !== undefined
      ? { ownIncomeAnnual: payload.child.ownIncomeAnnual }
      : {}),
    ...(payload.child.childcareCostAnnual !== undefined
      ? { childcareCostAnnual: payload.child.childcareCostAnnual }
      : {}),
    ...(payload.child.specialNeedsAnnual !== undefined
      ? { specialNeedsAnnual: payload.child.specialNeedsAnnual }
      : {}),
    ...(payload.child.benefitRecipient !== undefined
      ? { benefitRecipient: payload.child.benefitRecipient }
      : {}),
    ...(payload.child.taxCreditRecipient !== undefined
      ? { taxCreditRecipient: payload.child.taxCreditRecipient }
      : {}),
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
      ...(entry.ownIncomeAnnual !== undefined
        ? { ownIncomeAnnual: entry.ownIncomeAnnual }
        : {}),
      ...(entry.childcareCostAnnual !== undefined
        ? { childcareCostAnnual: entry.childcareCostAnnual }
        : {}),
      ...(entry.specialNeedsAnnual !== undefined
        ? { specialNeedsAnnual: entry.specialNeedsAnnual }
        : {}),
      ...(entry.benefitRecipient !== undefined
        ? { benefitRecipient: entry.benefitRecipient }
        : {}),
      ...(entry.taxCreditRecipient !== undefined
        ? { taxCreditRecipient: entry.taxCreditRecipient }
        : {}),
      ...(entry.c !== undefined ? { c: entry.c } : {}),
      ...(entry.cp !== undefined ? { cp: entry.cp } : {}),
    };
  });

  return [first, ...extras].sort((a, b) => compareNatural(a.id, b.id));
}

/**
 * Returns all enabled spousal support claims (`spousal` + `extraSpousals[]`)
 * with resolved, naturally sorted 2-parent pairs and sequential IDs (`spousal_1`, `spousal_2`, ...).
 */
export function getAllV2Spousals(payload: V2ScenarioPayload): NormalizedV2Spousal[] {
  const allParents = getAllV2Parents(payload);
  const parentIds = new Set(allParents.map((p) => p.id));
  const rawList = [payload.spousal, ...(payload.extraSpousals ?? [])].filter(
    (s): s is SpousalSupportInput => Boolean(s?.enabled),
  );

  return rawList.map((entry, idx) => {
    let spouseIds: [string, string] = ['parent_a', 'parent_b'];
    if (
      entry.parentIds &&
      entry.parentIds.length === 2 &&
      entry.parentIds[0] !== entry.parentIds[1] &&
      parentIds.has(entry.parentIds[0]) &&
      parentIds.has(entry.parentIds[1])
    ) {
      const sorted = [...entry.parentIds].sort(compareNatural);
      spouseIds = [sorted[0], sorted[1]];
    }
    const normalized: NormalizedV2Spousal = {
      id: `spousal_${idx + 1}`,
      mode: entry.mode,
      spouseIds,
    };
    if (entry.mode === 'manual') {
      normalized.manualAnnual = entry.manualAnnual ?? 0;
      normalized.manualPayer =
        entry.manualPayer === spouseIds[1] ? spouseIds[1] : spouseIds[0];
    } else {
      normalized.diffPct = entry.diffPct ?? 0;
    }
    return normalized;
  });
}

export type SpousalSketchCode =
  | 'at_33'
  | 'at_40'
  | 'de_45'
  | 'de_50'
  | 'ch_two_stage'
  | 'li_33'
  | 'li_40'
  | 'lu_33'
  | 'be_33'
  | 'it_30'
  | 'fr_30'
  | 'nl_30'
  | 'ie_30'
  | 'mt_30'
  | 'uk_30'
  | 'us_30'
  | 'ca_30'
  | 'au_30'
  | 'es_30'
  | 'nz_30'
  | 'dk_30'
  | 'se_30'
  | 'no_30'
  | 'fi_30'
  | 'is_30'
  | 'hr_30'
  | 'ba_30'
  | 'rs_30'
  | 'me_30'
  | 'si_30';

export interface V2SpousalClaimResult {
  id: string;
  mode: SpousalSupportMode;
  spouseIds: readonly [ParentPartyId, ParentPartyId];
  postChildBaseA: number;
  postChildBaseB: number;
  direction: FlowDirection;
  transfer: DirectedTransfer | null;
  sketchCode?: SpousalSketchCode;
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

export interface ChMaintenanceBreakdown {
  barunterhaltAnnual: number;
  betreuungsunterhaltAnnual: number;
  surplusShareAnnual: number;
  barShortfallAnnual: number;
  betreuungShortfallAnnual: number;
}

export interface V2ChildCalculation {
  childId: string;
  ageBracket?: AgeBracket;
  payoutMode: ChildPayoutMode;
  /** True for 1-parent obligation-only children (counted in competing obligations, no own transfer). */
  obligationOnly?: true;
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
  chBreakdown?: ChMaintenanceBreakdown;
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
    claims: readonly V2SpousalClaimResult[];
    transfers: readonly DirectedTransfer[];
  };
  transfers: readonly DirectedTransfer[];
  /**
   * Populated ONLY when a spouse pair has BOTH a `between_parents` child claim AND spousal support.
   * Points to `parentNetSummaries[0] ?? null` for backward compatibility.
   */
  parentNetSummary: InformativeParentNetSummary | null;
  /** All pairwise informative net summaries across active spouse pairs sharing a `between_parents` child. */
  parentNetSummaries: readonly InformativeParentNetSummary[];
}

export function createDefaultV2Scenario(): V2ScenarioPayload {
  return {
    v: 2,
    modelId: 'generic_v1',
    year: new Date().getFullYear(),
    child: {
      id: 'child_1',
      careShareA: 0.5,
    },
    parents: {
      a: { netAnnual: 0, pct: 0 },
      b: { netAnnual: 0, pct: 0 },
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
