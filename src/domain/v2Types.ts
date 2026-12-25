import type { RulesetModelId } from './rulesetAdapter';
import type { AgeBracket, CountryPeriod, FlowDirection, IsoCountry, ParentInput } from './types';

export type ParentPartyId = 'parent_a' | 'parent_b';
export type PartyId = ParentPartyId | 'child_1';
export type TransferCategory = 'child' | 'spousal';
export type ChildPayoutMode = 'between_parents' | 'direct_to_child';
export type SpousalSupportMode = 'manual' | 'income_diff_pct';

export interface SpousalSupportInput {
  enabled: boolean;
  /** Generic V2 sketch mode; national rules differ significantly. */
  mode: SpousalSupportMode;
  manualAnnual?: number; // >= 0 when mode === 'manual'
  manualPayer?: ParentPartyId; // required when mode === 'manual'
  diffPct?: number; // 0..100 when mode === 'income_diff_pct'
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
  parents: {
    a: ParentInput;
    b: ParentInput;
  };
  /** Omitted on wire when disabled. */
  spousal?: SpousalSupportInput;
}

export interface DirectedTransfer {
  from: ParentPartyId;
  to: PartyId;
  category: TransferCategory;
  annualAmount: number;
  monthlyAmount: number;
}

export interface InformativeParentNetSummary {
  direction: FlowDirection;
  annualNet: number;
  monthlyNet: number;
  informativeOnly: true;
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
    direction: FlowDirection | 'direct_to_child';
    transfers: readonly DirectedTransfer[];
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
   * Populated ONLY when `payoutMode === 'between_parents'` AND `spousalSupport.enabled === true`.
   * Strictly `null` whenever `payoutMode === 'direct_to_child'` (never nets across recipients).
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
