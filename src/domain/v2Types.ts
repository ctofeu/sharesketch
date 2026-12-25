import type { RulesetModelId } from './rulesetAdapter';
import type { AgeBracket, CountryPeriod, FlowDirection, IsoCountry, ParentInput } from './types';

export type ParentPartyId = 'parent_a' | 'parent_b';
export type ChildPartyId = string; // pseudonymized: "child_1", "child_2", ...
export type PartyId = ParentPartyId | ChildPartyId;
export type TransferCategory = 'child' | 'spousal';
export type ChildPayoutMode = 'between_parents' | 'direct_to_child';
export type SpousalSupportMode = 'manual' | 'income_diff_pct';

export const MAX_CHILDREN = 8;

export interface SpousalSupportInput {
  enabled: boolean;
  /** Generic V2 sketch mode; national rules differ significantly. */
  mode: SpousalSupportMode;
  manualAnnual?: number; // >= 0 when mode === 'manual'
  manualPayer?: ParentPartyId; // required when mode === 'manual'
  diffPct?: number; // 0..100 when mode === 'income_diff_pct'
}

export interface V2ChildEntry {
  id: string; // pseudonymized ID, e.g. "child_2"
  ageBracket?: AgeBracket;
  careShareA: number; // 0..1 (inactive when payoutMode === 'direct_to_child')
  payoutMode?: ChildPayoutMode; // omitted on wire when 'between_parents'
  pctA?: number; // 0..100, optional override (defaults to parents.a.pct)
  pctB?: number; // 0..100, optional override (defaults to parents.b.pct)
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
    careShareA: number; // 0..1 (inactive when payoutMode === 'direct_to_child')
    payoutMode?: ChildPayoutMode; // omitted on wire when 'between_parents'
    c?: IsoCountry;
    cp?: CountryPeriod[];
  };
  /** Optional additional children (child_2..child_8). Omitted on wire when empty. */
  children?: V2ChildEntry[];
  parents: {
    a: ParentInput;
    b: ParentInput;
  };
  /** Omitted on wire when disabled. */
  spousal?: SpousalSupportInput;
}

export interface NormalizedV2Child {
  id: string;
  ageBracket?: AgeBracket;
  careShareA: number;
  payoutMode: ChildPayoutMode;
  pctA: number;
  pctB: number;
  c?: IsoCountry;
  cp?: CountryPeriod[];
}

/**
 * Returns all children (`child_1` plus optional `children[]`) with resolved pctA/pctB and payoutMode.
 */
export function getAllV2Children(payload: V2ScenarioPayload): NormalizedV2Child[] {
  const first: NormalizedV2Child = {
    id: payload.child.id,
    careShareA: payload.child.careShareA,
    payoutMode: payload.child.payoutMode ?? 'between_parents',
    pctA: payload.parents.a.pct,
    pctB: payload.parents.b.pct,
    ...(payload.child.ageBracket !== undefined ? { ageBracket: payload.child.ageBracket } : {}),
    ...(payload.child.c !== undefined ? { c: payload.child.c } : {}),
    ...(payload.child.cp !== undefined ? { cp: payload.child.cp } : {}),
  };

  const extras: NormalizedV2Child[] = (payload.children ?? []).map((entry) => ({
    id: entry.id,
    careShareA: entry.careShareA,
    payoutMode: entry.payoutMode ?? 'between_parents',
    pctA: entry.pctA ?? payload.parents.a.pct,
    pctB: entry.pctB ?? payload.parents.b.pct,
    ...(entry.ageBracket !== undefined ? { ageBracket: entry.ageBracket } : {}),
    ...(entry.c !== undefined ? { c: entry.c } : {}),
    ...(entry.cp !== undefined ? { cp: entry.cp } : {}),
  }));

  return [first, ...extras];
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
  direction: FlowDirection | 'direct_to_child';
  transfers: readonly DirectedTransfer[];
}

export interface V2CalculationResult {
  modelId: RulesetModelId;
  payoutMode: ChildPayoutMode;
  childSupport: {
    contributionA: number;
    contributionB: number;
    totalDemand: number;
    careShareA: number;
    careShareB: number;
    expectedByCareA: number;
    expectedByCareB: number;
    deltaA: number;
    direction: FlowDirection | 'direct_to_child' | 'mixed';
    transfers: readonly DirectedTransfer[];
    perChild: readonly V2ChildCalculation[];
    betweenParentsTransfer: DirectedTransfer | null;
    directChildTransfers: readonly DirectedTransfer[];
  };
  spousalSupport: {
    enabled: boolean;
    mode?: SpousalSupportMode;
    postChildBaseA: number;
    postChildBaseB: number;
    direction: FlowDirection;
    transfer: DirectedTransfer | null;
  };
  transfers: readonly DirectedTransfer[];
  /**
   * Populated ONLY when at least one child uses `'between_parents'` AND `spousalSupport.enabled === true`.
   * Strictly `null` whenever all children use `'direct_to_child'` (never nets across recipients).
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
