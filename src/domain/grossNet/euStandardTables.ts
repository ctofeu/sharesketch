import type { GrossNetCountry } from './types';

export interface ProgressiveTaxBracket {
  readonly upTo: number | null; // null = infinity
  readonly rate: number;
}

export interface StandardGrossNetYearTable {
  readonly year: number;
  readonly ssEmployeeRate: number;
  readonly ssEmployeeCapAnnual?: number;
  readonly ssEmployeeThreshold?: number;
  readonly ssEmployeeAboveThresholdRate?: number;
  readonly healthEmployeeRate?: number;
  readonly healthCapAnnual?: number;
  readonly healthAfterSocial?: boolean;
  readonly ssSelfEmployedRate: number;
  readonly ssSelfEmployedCapAnnual?: number;
  readonly ssSelfEmployedFlatAnnual?: number;
  readonly svDeductibleFromTaxBase?: boolean;
  readonly applySsToOtherTaxable?: boolean;
  readonly standardDeductionAnnual?: number;
  readonly basicAllowanceAnnual: number;
  readonly allowanceAsTaxCredit?: boolean;
  readonly basicTaxCreditAnnual?: number;
  readonly taxSurchargeMultiplier?: number;
  readonly brackets: readonly ProgressiveTaxBracket[];
  readonly summaryHint: string;
  readonly originalTerm: string;
  readonly warningCode?: string;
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
  PT: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.11,
      ssSelfEmployedRate: 0.214,
      standardDeductionAnnual: 4462,
      basicAllowanceAnnual: 0,
      brackets: [
        { upTo: 8059, rate: 0.13 },
        { upTo: 12160, rate: 0.165 },
        { upTo: 17233, rate: 0.22 },
        { upTo: 22306, rate: 0.25 },
        { upTo: 28400, rate: 0.32 },
        { upTo: 41629, rate: 0.355 },
        { upTo: 44987, rate: 0.435 },
        { upTo: 83696, rate: 0.45 },
        { upTo: null, rate: 0.48 },
      ],
      summaryHint: 'Segurança Social 11% + IRS 13%–48% (14 payments)',
      originalTerm: 'IRS & Segurança Social (PT)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.11,
      ssSelfEmployedRate: 0.214,
      standardDeductionAnnual: 4462,
      basicAllowanceAnnual: 0,
      brackets: [
        { upTo: 8342, rate: 0.13 },
        { upTo: 12587, rate: 0.165 },
        { upTo: 17838, rate: 0.22 },
        { upTo: 23089, rate: 0.25 },
        { upTo: 29397, rate: 0.32 },
        { upTo: 43090, rate: 0.355 },
        { upTo: 46566, rate: 0.435 },
        { upTo: 86634, rate: 0.45 },
        { upTo: null, rate: 0.48 },
      ],
      summaryHint: 'Segurança Social 11% + IRS 13%–48% (14 payments)',
      originalTerm: 'IRS & Segurança Social (PT)',
    },
    2027: {
      year: 2027,
      ssEmployeeRate: 0.11,
      ssSelfEmployedRate: 0.214,
      standardDeductionAnnual: 4462,
      basicAllowanceAnnual: 0,
      brackets: [
        { upTo: 8666, rate: 0.13 },
        { upTo: 13075, rate: 0.165 },
        { upTo: 18530, rate: 0.22 },
        { upTo: 23985, rate: 0.25 },
        { upTo: 30538, rate: 0.32 },
        { upTo: 44762, rate: 0.355 },
        { upTo: 48373, rate: 0.435 },
        { upTo: 89995, rate: 0.45 },
        { upTo: null, rate: 0.48 },
      ],
      summaryHint: 'Segurança Social 11% + IRS 13%–48% (14 payments)',
      originalTerm: 'IRS & Segurança Social (PT)',
    },
  },
  GR: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.1337,
      ssEmployeeCapAnnual: 93143,
      ssSelfEmployedRate: 0.2,
      basicAllowanceAnnual: 0,
      basicTaxCreditAnnual: 777,
      brackets: [
        { upTo: 10000, rate: 0.09 },
        { upTo: 20000, rate: 0.22 },
        { upTo: 30000, rate: 0.28 },
        { upTo: 40000, rate: 0.36 },
        { upTo: null, rate: 0.44 },
      ],
      summaryHint: 'e-EFKA 13.37% + PIT 9%–44% (777 € credit, 14 payments)',
      originalTerm: 'Φόρος εισοδήματος & e-EFKA (GR)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.1337,
      ssEmployeeCapAnnual: 93143,
      ssSelfEmployedRate: 0.2,
      basicAllowanceAnnual: 0,
      basicTaxCreditAnnual: 777,
      brackets: [
        { upTo: 10000, rate: 0.09 },
        { upTo: 20000, rate: 0.2 },
        { upTo: 30000, rate: 0.26 },
        { upTo: 40000, rate: 0.34 },
        { upTo: 60000, rate: 0.39 },
        { upTo: null, rate: 0.44 },
      ],
      summaryHint: 'e-EFKA 13.37% + PIT 9%–44% (777 € credit, 14 payments)',
      originalTerm: 'Φόρος εισοδήματος & e-EFKA (GR)',
    },
  },
  CY: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.088,
      ssEmployeeCapAnnual: 66612,
      healthEmployeeRate: 0.0265,
      healthCapAnnual: 180000,
      healthAfterSocial: false,
      ssSelfEmployedRate: 0.166,
      basicAllowanceAnnual: 0,
      brackets: [
        { upTo: 19500, rate: 0 },
        { upTo: 28000, rate: 0.2 },
        { upTo: 36300, rate: 0.25 },
        { upTo: 60000, rate: 0.3 },
        { upTo: null, rate: 0.35 },
      ],
      summaryHint: 'SI 8.8% + GESY 2.65% + PIT 0%–35%',
      originalTerm: 'Income Tax & SI/GESY (CY)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.088,
      ssEmployeeCapAnnual: 68904,
      healthEmployeeRate: 0.0265,
      healthCapAnnual: 180000,
      healthAfterSocial: false,
      ssSelfEmployedRate: 0.166,
      basicAllowanceAnnual: 0,
      brackets: [
        { upTo: 22000, rate: 0 },
        { upTo: 32000, rate: 0.2 },
        { upTo: 42000, rate: 0.25 },
        { upTo: 72000, rate: 0.3 },
        { upTo: null, rate: 0.35 },
      ],
      summaryHint: 'SI 8.8% + GESY 2.65% + PIT 0%–35% (22k € tax-free)',
      originalTerm: 'Income Tax & SI/GESY (CY)',
    },
  },
  RO: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.35,
      ssSelfEmployedRate: 0.35,
      basicAllowanceAnnual: 0,
      brackets: [{ upTo: null, rate: 0.1 }],
      summaryHint: 'CAS 25% + CASS 10% + flat PIT 10%',
      originalTerm: 'CAS/CASS & Impozit pe venit (RO)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.35,
      ssSelfEmployedRate: 0.35,
      basicAllowanceAnnual: 0,
      brackets: [{ upTo: null, rate: 0.1 }],
      summaryHint: 'CAS 25% + CASS 10% + flat PIT 10%',
      originalTerm: 'CAS/CASS & Impozit pe venit (RO)',
    },
  },
  BG: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.1378,
      ssEmployeeCapAnnual: 25360,
      ssSelfEmployedRate: 0.278,
      basicAllowanceAnnual: 0,
      brackets: [{ upTo: null, rate: 0.1 }],
      summaryHint: 'SSC 13.78% + flat PIT 10% (EUR equiv.)',
      originalTerm: 'ДОД & Осигуровки (BG)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.1378,
      ssEmployeeCapAnnual: 27600,
      ssSelfEmployedRate: 0.278,
      basicAllowanceAnnual: 0,
      brackets: [{ upTo: null, rate: 0.1 }],
      summaryHint: 'SSC 13.78% (cap 2,300 €/mo) + flat PIT 10%',
      originalTerm: 'ДОД & Осигуровки (BG)',
    },
    2027: {
      year: 2027,
      ssEmployeeRate: 0.1378,
      ssEmployeeCapAnnual: 28800,
      ssSelfEmployedRate: 0.278,
      basicAllowanceAnnual: 0,
      brackets: [{ upTo: null, rate: 0.1 }],
      summaryHint: 'SSC 13.78% (cap 2,400 €/mo) + flat PIT 10%',
      originalTerm: 'ДОД & Осигуровки (BG)',
    },
  },
  EE: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.036,
      ssSelfEmployedRate: 0.33,
      basicAllowanceAnnual: 7848,
      brackets: [{ upTo: null, rate: 0.22 }],
      summaryHint: 'UI 1.6% + II pillar 2% + flat PIT 22%',
      originalTerm: 'Tulumaks & Töötuskindlustus (EE)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.036,
      ssSelfEmployedRate: 0.33,
      basicAllowanceAnnual: 8400,
      brackets: [{ upTo: null, rate: 0.22 }],
      summaryHint: 'UI 1.6% + II pillar 2% + flat PIT 22% (8,400 € allowance)',
      originalTerm: 'Tulumaks & Töötuskindlustus (EE)',
    },
    2027: {
      year: 2027,
      ssEmployeeRate: 0.036,
      ssSelfEmployedRate: 0.33,
      basicAllowanceAnnual: 8400,
      brackets: [{ upTo: null, rate: 0.22 }],
      summaryHint: 'UI 1.6% + II pillar 2% + flat PIT 22% (8,400 € allowance)',
      originalTerm: 'Tulumaks & Töötuskindlustus (EE)',
    },
  },
  LV: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.105,
      ssEmployeeCapAnnual: 105300,
      ssSelfEmployedRate: 0.3107,
      basicAllowanceAnnual: 6120,
      brackets: [
        { upTo: 105300, rate: 0.255 },
        { upTo: null, rate: 0.33 },
      ],
      summaryHint: 'VSAOI 10.5% + IIN 25.5%/33% (510 €/mo allowance)',
      originalTerm: 'IIN & VSAOI (LV)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.105,
      ssEmployeeCapAnnual: 105300,
      ssSelfEmployedRate: 0.3107,
      basicAllowanceAnnual: 6600,
      brackets: [
        { upTo: 105300, rate: 0.255 },
        { upTo: null, rate: 0.33 },
      ],
      summaryHint: 'VSAOI 10.5% + IIN 25.5%/33% (550 €/mo allowance)',
      originalTerm: 'IIN & VSAOI (LV)',
    },
    2027: {
      year: 2027,
      ssEmployeeRate: 0.105,
      ssEmployeeCapAnnual: 105300,
      ssSelfEmployedRate: 0.3107,
      basicAllowanceAnnual: 6840,
      brackets: [
        { upTo: 105300, rate: 0.255 },
        { upTo: null, rate: 0.33 },
      ],
      summaryHint: 'VSAOI 10.5% + IIN 25.5%/33% (570 €/mo allowance)',
      originalTerm: 'IIN & VSAOI (LV)',
    },
  },
  LT: {
    2025: {
      year: 2025,
      ssEmployeeRate: 0.195,
      ssSelfEmployedRate: 0.195,
      basicAllowanceAnnual: 8964,
      brackets: [
        { upTo: 60000, rate: 0.2 },
        { upTo: 120000, rate: 0.25 },
        { upTo: null, rate: 0.32 },
      ],
      summaryHint: 'Sodra 19.5% + GPM 20%/25%/32%',
      originalTerm: 'GPM & Sodra (LT)',
    },
    2026: {
      year: 2026,
      ssEmployeeRate: 0.195,
      ssSelfEmployedRate: 0.195,
      basicAllowanceAnnual: 9600,
      brackets: [
        { upTo: 60000, rate: 0.2 },
        { upTo: 120000, rate: 0.25 },
        { upTo: null, rate: 0.32 },
      ],
      summaryHint: 'Sodra 19.5% + GPM 20%/25%/32%',
      originalTerm: 'GPM & Sodra (LT)',
    },
    2027: {
      year: 2027,
      ssEmployeeRate: 0.195,
      ssSelfEmployedRate: 0.195,
      basicAllowanceAnnual: 10200,
      brackets: [
        { upTo: 60000, rate: 0.2 },
        { upTo: 120000, rate: 0.25 },
        { upTo: null, rate: 0.32 },
      ],
      summaryHint: 'Sodra 19.5% + GPM 20%/25%/32%',
      originalTerm: 'GPM & Sodra (LT)',
    },
  },
};
