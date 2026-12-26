import type { TableSourceMeta } from '../tableMeta';
export interface UkYearTable {
  year: number;
  basicWeeklyCap: number;
  maxWeeklyCap: number;
  flatRateWeekly: number;
  lowIncomeThresholdWeekly: number;
  reducedThresholdWeekly: number;
  /** CMS Basic rates for 1, 2, 3+ qualifying children (share of weekly income). */
  basicPctByChildren: readonly [number, number, number];
  /** CMS Basic Plus rates on weekly slice between £800 and £3,000. */
  basicPlusPctByChildren: readonly [number, number, number];
  /** Relevant other children deduction (0, 1, 2, 3+ other children). */
  relevantOtherChildDeduction: readonly [number, number, number, number];
  /** HMRC Child Benefit weekly rates (under 18/19). */
  childBenefitWeekly: {
    first: number;
    additional: number;
  };
}

const UK_SHARED = {
  basicWeeklyCap: 800,
  maxWeeklyCap: 3000,
  flatRateWeekly: 7,
  lowIncomeThresholdWeekly: 100,
  reducedThresholdWeekly: 200,
  basicPctByChildren: [0.12, 0.16, 0.19],
  basicPlusPctByChildren: [0.09, 0.12, 0.15],
  relevantOtherChildDeduction: [0, 0.11, 0.14, 0.16],
} as const;

export const UK_TABLES: Readonly<Record<number, UkYearTable>> = {
  2025: {
    year: 2025,
    ...UK_SHARED,
    childBenefitWeekly: {
      first: 26.05,
      additional: 17.25,
    },
  },
  2026: {
    year: 2026,
    ...UK_SHARED,
    childBenefitWeekly: {
      first: 26.5,
      additional: 17.55,
    },
  },
};

export function resolveUkTable(year: number): { table: UkYearTable; fallbackUsed: boolean } {
  if (year in UK_TABLES) {
    return { table: UK_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(UK_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: UK_TABLES[nearest], fallbackUsed: true };
}

/**
 * CMS shared-care reduction bands based on overnight care share (0..1):
 * - < 52 nights/yr (~14%): 0 reduction
 * - 52–103 nights (~14%–28%): 1/7
 * - 104–155 nights (~28%–42%): 2/7
 * - 156–174 nights (~42%–48%): 3/7
 * - ~175+ nights (~48%+ / equal care): 0.5 (handled as equal shared care)
 */
export function resolveUkSharedCareReduction(careShare: number): number {
  if (careShare >= 0.48) return 0.5;
  if (careShare >= 0.42) return 3 / 7;
  if (careShare >= 0.28) return 2 / 7;
  if (careShare >= 0.14) return 1 / 7;
  return 0;
}

export function resolveUkChildBenefitAnnual(
  table: UkYearTable,
  childOrderIndex: number,
  age: number,
): number {
  if (age >= 19) return 0;
  const weekly =
    childOrderIndex === 0 ? table.childBenefitWeekly.first : table.childBenefitWeekly.additional;
  return Math.round(weekly * 52 * 100) / 100;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Child Support Act 1991 / CMS Basic Formula",
  sourceUrl: "https://www.gov.uk/calculate-child-maintenance",
  status: 'orientation_estimate',
  modelDepth: 'statutory_table',
  asOf: '2026-01',
};
