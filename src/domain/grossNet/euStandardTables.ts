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
> = {
  PL: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.1371,
      ssEmployeeCapAnnual: 260190,
      healthEmployeeRate: 0.09,
      healthAfterSocial: true,
      ssSelfEmployedRate: 0.23,
      basicAllowanceAnnual: 30000,
      brackets: [
        { upTo: 90000, rate: 0.12 },
        { upTo: null, rate: 0.32 },
      ],
      summaryHint: 'ZUS 13.71% + NFZ 9% + PIT 12%/32% (30k PLN tax-free)',
      originalTerm: 'PIT & ZUS (PL)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.1371,
      ssEmployeeCapAnnual: 282600,
      healthEmployeeRate: 0.09,
      healthAfterSocial: true,
      ssSelfEmployedRate: 0.23,
      basicAllowanceAnnual: 30000,
      brackets: [
        { upTo: 90000, rate: 0.12 },
        { upTo: null, rate: 0.32 },
      ],
      summaryHint: 'ZUS 13.71% + NFZ 9% + PIT 12%/32% (30k PLN tax-free)',
      originalTerm: 'PIT & ZUS (PL)',
    },
    2027: {
      year: 2027,
      ssEmployeeRate: 0.1371,
      ssEmployeeCapAnnual: 300990,
      healthEmployeeRate: 0.09,
      healthAfterSocial: true,
      ssSelfEmployedRate: 0.23,
      basicAllowanceAnnual: 30000,
      brackets: [
        { upTo: 90000, rate: 0.12 },
        { upTo: null, rate: 0.32 },
      ],
      summaryHint: 'ZUS 13.71% + NFZ 9% + PIT 12%/32% (30k PLN tax-free)',
      originalTerm: 'PIT & ZUS (PL)',
    },
  },
  CZ: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.071,
      ssEmployeeCapAnnual: 2234736,
      healthEmployeeRate: 0.045,
      healthAfterSocial: false,
      ssSelfEmployedRate: 0.2,
      basicAllowanceAnnual: 0,
      basicTaxCreditAnnual: 30840,
      brackets: [
        { upTo: 1676052, rate: 0.15 },
        { upTo: null, rate: 0.23 },
      ],
      summaryHint: 'SS 7.1% + health 4.5% + PIT 15%/23% (30,840 CZK credit)',
      originalTerm: 'Daň z příjmů & Pojistné (CZ)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.071,
      ssEmployeeCapAnnual: 2350416,
      healthEmployeeRate: 0.045,
      healthAfterSocial: false,
      ssSelfEmployedRate: 0.2,
      basicAllowanceAnnual: 0,
      basicTaxCreditAnnual: 30840,
      brackets: [
        { upTo: 1762812, rate: 0.15 },
        { upTo: null, rate: 0.23 },
      ],
      summaryHint: 'SS 7.1% + health 4.5% + PIT 15%/23% (30,840 CZK credit)',
      originalTerm: 'Daň z příjmů & Pojistné (CZ)',
    },
    2027: {
      year: 2027,
      ssEmployeeRate: 0.071,
      ssEmployeeCapAnnual: 2479824,
      healthEmployeeRate: 0.045,
      healthAfterSocial: false,
      ssSelfEmployedRate: 0.2,
      basicAllowanceAnnual: 0,
      basicTaxCreditAnnual: 30840,
      brackets: [
        { upTo: 1859868, rate: 0.15 },
        { upTo: null, rate: 0.23 },
      ],
      summaryHint: 'SS 7.1% + health 4.5% + PIT 15%/23% (30,840 CZK credit)',
      originalTerm: 'Daň z příjmů & Pojistné (CZ)',
    },
  },
  SK: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.134,
      ssEmployeeCapAnnual: 120000,
      ssSelfEmployedRate: 0.24,
      basicAllowanceAnnual: 5646,
      brackets: [
        { upTo: 43983, rate: 0.19 },
        { upTo: null, rate: 0.25 },
      ],
      summaryHint: 'Odvody 13.4% + PIT 19%/25% (5,646 € allowance)',
      originalTerm: 'Daň z príjmov & Odvody (SK)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.134,
      ssEmployeeCapAnnual: 120000,
      ssSelfEmployedRate: 0.24,
      basicAllowanceAnnual: 5754,
      brackets: [
        { upTo: 43983, rate: 0.19 },
        { upTo: 60349, rate: 0.25 },
        { upTo: 75010, rate: 0.3 },
        { upTo: null, rate: 0.35 },
      ],
      summaryHint: 'Odvody 13.4% + PIT 19%/25%/30%/35%',
      originalTerm: 'Daň z príjmov & Odvody (SK)',
    },
    2027: {
      year: 2027,
      ssEmployeeRate: 0.134,
      ssEmployeeCapAnnual: 120000,
      ssSelfEmployedRate: 0.24,
      basicAllowanceAnnual: 5967,
      brackets: [
        { upTo: 43983, rate: 0.19 },
        { upTo: 60349, rate: 0.25 },
        { upTo: 75010, rate: 0.3 },
        { upTo: null, rate: 0.35 },
      ],
      summaryHint: 'Odvody 13.4% + PIT 19%/25%/30%/35%',
      originalTerm: 'Daň z príjmov & Odvody (SK)',
    },
  },
  HU: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.185,
      ssSelfEmployedRate: 0.185,
      basicAllowanceAnnual: 0,
      brackets: [{ upTo: null, rate: 0.15 }],
      summaryHint: 'TB 18.5% + flat SZJA 15%',
      originalTerm: 'SZJA & TB járulék (HU)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.185,
      ssSelfEmployedRate: 0.185,
      basicAllowanceAnnual: 0,
      brackets: [{ upTo: null, rate: 0.15 }],
      summaryHint: 'TB 18.5% + flat SZJA 15%',
      originalTerm: 'SZJA & TB járulék (HU)',
    },
    2027: {
      year: 2027,
      ssEmployeeRate: 0.185,
      ssSelfEmployedRate: 0.185,
      basicAllowanceAnnual: 0,
      brackets: [{ upTo: null, rate: 0.15 }],
      summaryHint: 'TB 18.5% + flat SZJA 15%',
      originalTerm: 'SZJA & TB járulék (HU)',
    },
  },
};
