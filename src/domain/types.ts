export type IsoCountry = string; // ISO-3166-1 alpha-2, uppercase
export type YearMonth = string; // YYYY-MM
export type CountryPeriod = [IsoCountry, YearMonth?, YearMonth?];
export type AgeBracket = '0-2' | '3-9' | '10-18' | '19+';
export type ModelId = 'generic_v1';

export interface ParentInput {
  netAnnual: number;
  pct: number; // 0..100
}

export interface V1ScenarioPayload {
  v: 1;
  modelId: ModelId;
  year: number;
  child: {
    id: string; // pseudonymized ID, e.g. "child_1"
    ageBracket?: AgeBracket;
    careShareA: number; // 0..1
    c?: IsoCountry;
    cp?: CountryPeriod[];
  };
  parents: {
    a: ParentInput;
    b: ParentInput;
  };
}

export type FlowDirection = 'a_to_b' | 'b_to_a' | 'balanced';

export interface CalculationResult {
  modelId: ModelId;
  contributionA: number;
  contributionB: number;
  totalDemand: number;
  careShareA: number;
  careShareB: number;
  expectedByCareA: number;
  expectedByCareB: number;
  /**
   * Computed per SPECS.md Section 3:
   * deltaA = contributionA - expectedByCareA
   *        = contributionA * careShareB - contributionB * careShareA
   *
   * Positive deltaA: parent_a's contribution exceeds parent_a's care-weighted share -> parent_a pays parent_b (a_to_b).
   * Negative deltaA: parent_a's contribution is below parent_a's care-weighted share -> parent_b pays parent_a (b_to_a).
   */
  deltaA: number;
  direction: FlowDirection;
  annualTransfer: number;
  monthlyTransfer: number;
}

export interface LocalScenarioMeta {
  /** Local-only pseudonymized slot label (e.g. "Variante A"). Never exported in share payloads. */
  label?: string;
  region?: string; // local-only ISO-3166-2, e.g. AT-9, DE-BY, CH-ZH
  countryPeriods: CountryPeriod[];
}

export interface LocalScenarioRecord {
  id: string;
  updatedAt: number;
  payload: V1ScenarioPayload | import('./v2Types').V2ScenarioPayload;
  localMeta: LocalScenarioMeta;
}

export const DEFAULT_COUNTRY: IsoCountry = 'AT';
export const DEFAULT_SCENARIO_ID = 'active_scenario';
export const AGE_BRACKETS: readonly AgeBracket[] = ['0-2', '3-9', '10-18', '19+'];

export function createDefaultScenario(): V1ScenarioPayload {
  return {
    v: 1,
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
