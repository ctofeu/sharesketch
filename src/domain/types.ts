export type IsoCountry = string; // ISO-3166-1 alpha-2, uppercase
export type YearMonth = string; // YYYY-MM
export type CountryPeriod = [IsoCountry, YearMonth?, YearMonth?];
export type AgeBracket = '0-2' | '3-9' | '10-18' | '19+';

export interface ValidationIssue {
  path: string;
  code: string;
  message: string;
}

export interface ParentInput {
  netAnnual: number;
  pct: number; // 0..100
}

export type FlowDirection = 'a_to_b' | 'b_to_a' | 'balanced';

export interface LocalScenarioMeta {
  /** Local-only pseudonymized slot label (e.g. "Variante A"). Never exported in share payloads. */
  label?: string;
  region?: string; // local-only ISO-3166-2, e.g. AT-9, DE-BY, CH-ZH
  countryPeriods: CountryPeriod[];
}

export interface LocalScenarioRecord {
  id: string;
  updatedAt: number;
  payload: import('./v2Types').V2ScenarioPayload;
  localMeta: LocalScenarioMeta;
}

export const DEFAULT_COUNTRY: IsoCountry = 'AT';
export const DEFAULT_SCENARIO_ID = 'active_scenario';
export const AGE_BRACKETS: readonly AgeBracket[] = ['0-2', '3-9', '10-18', '19+'];
