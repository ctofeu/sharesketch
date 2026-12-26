import type { GrossNetCountry } from './types';

export interface ProgressiveTaxBracket {
  readonly upTo: number | null; // null = infinity
  readonly rate: number;
}

export interface StandardGrossNetYearTable {
  readonly year: number;
  readonly ssEmployeeRate: number;
  readonly ssEmployeeCapAnnual?: number;
  readonly healthEmployeeRate?: number;
  readonly healthCapAnnual?: number;
  readonly healthAfterSocial?: boolean;
  readonly ssSelfEmployedRate: number;
  readonly ssSelfEmployedCapAnnual?: number;
  readonly standardDeductionAnnual?: number;
  readonly basicAllowanceAnnual: number;
  readonly basicTaxCreditAnnual?: number;
  readonly brackets: readonly ProgressiveTaxBracket[];
  readonly summaryHint: string;
  readonly originalTerm: string;
}

/**
 * Data-driven tax & social-contribution tables for Wave 1–3 EU countries.
 * Evaluated by `standardEngine.ts` without bloating `engine.ts`.
 */
export const EU_STANDARD_GROSS_NET_TABLES: Partial<
  Readonly<Record<GrossNetCountry, Readonly<Record<number, StandardGrossNetYearTable>>>>
> = {};
