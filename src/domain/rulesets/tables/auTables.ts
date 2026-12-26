import type { TableSourceMeta } from '../tableMeta';
export interface AuYearTable {
  year: number;
  /** Services Australia annual self-support amount (AUD/yr). */
  selfSupportAmountAnnual: number;
  /** Simplified child-cost percentage of combined ATI for <13 vs 13+ (per child, capped orientation). */
  childCostRateUnder13: readonly [number, number, number];
  childCostRate13Plus: readonly [number, number, number];
  /** Family Tax Benefit (FTB) Part A base annual rate orientation (AUD/yr, under 18). */
  ftbPartABaseAnnual: number;
  /** Indicative deduction per additional dependent child (AUD/yr). */
  otherDependentAllowanceAnnual: number;
}

export const AU_TABLES: Readonly<Record<number, AuYearTable>> = {
  2025: {
    year: 2025,
    selfSupportAmountAnnual: 29841,
    childCostRateUnder13: [0.16, 0.24, 0.27],
    childCostRate13Plus: [0.22, 0.29, 0.32],
    ftbPartABaseAnnual: 1901.66,
    otherDependentAllowanceAnnual: 4500,
  },
  2026: {
    year: 2026,
    selfSupportAmountAnnual: 30800,
    childCostRateUnder13: [0.16, 0.24, 0.27],
    childCostRate13Plus: [0.22, 0.29, 0.32],
    ftbPartABaseAnnual: 1952.75,
    otherDependentAllowanceAnnual: 4500,
  },
};

export function resolveAuTable(year: number): { table: AuYearTable; fallbackUsed: boolean } {
  if (year in AU_TABLES) {
    return { table: AU_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(AU_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: AU_TABLES[nearest], fallbackUsed: true };
}

/**
 * Services Australia care-% to cost-% table (statutory orientation):
 * - 0%–<14% (<52 nights): 0%
 * - 14%–<35% (52–127 nights): 24%
 * - 35%–<48% (128–175 nights): 25% + 2% per % above 35%
 * - 48%–52%: 50%
 * - >52%–65%: 51% + 2% per % above 53% (symmetric complement)
 * - >65%–86%: 76%
 * - >86%–100%: 100%
 */
export function resolveAuCostPctFromCare(careShare: number): number {
  const pct = Math.max(0, Math.min(100, careShare * 100));
  if (pct < 14) return 0;
  if (pct < 35) return 0.24;
  if (pct < 48) return Math.min(0.49, 0.25 + (pct - 35) * 0.02);
  if (pct <= 52) return 0.5;
  if (pct <= 65) return Math.max(0.51, 0.75 - (65 - pct) * 0.02);
  if (pct <= 86) return 0.76;
  return 1;
}

/**
 * Orientation calculation of Services Australia cost of the child (AUD/yr).
 */
export function resolveAuChildCostAnnual(
  table: AuYearTable,
  combinedCsIncome: number,
  childCount: number,
  age: number,
): number {
  if (combinedCsIncome <= 0) return 0;
  const count = Math.max(1, Math.round(childCount));
  const idx = Math.min(2, count - 1);
  const rates = age >= 13 ? table.childCostRate13Plus : table.childCostRateUnder13;
  // Cap combined CSI at ~2.5x average weekly earnings orientation (AUD 210k/yr)
  const capped = Math.min(210000, combinedCsIncome);
  const totalCost = capped * rates[idx];
  return Math.round((totalCost / count) * 100) / 100;
}

export function resolveAuFtbPartABaseAnnual(table: AuYearTable, age: number): number {
  if (age >= 18) return 0;
  return table.ftbPartABaseAnnual;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Child Support (Assessment) Act 1989 (Services Australia)",
  sourceUrl: "https://www.servicesaustralia.gov.au/",
  status: 'orientation_estimate',
  modelDepth: 'statutory_table',
  asOf: '2026-01',
};
