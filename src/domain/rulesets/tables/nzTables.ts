import type { TableSourceMeta } from '../tableMeta';
export interface NzYearTable {
  year: number;
  livingAllowanceAnnual: number;
  childCostRateUnder13: readonly [number, number, number];
  childCostRate13Plus: readonly [number, number, number];
  /** Working for Families Family Tax Credit max base orientation (NZD/yr, <18). */
  familyTaxCreditAnnual: number;
}

export const NZ_TABLES: Readonly<Record<number, NzYearTable>> = {
  2025: {
    year: 2025,
    livingAllowanceAnnual: 24500,
    childCostRateUnder13: [0.17, 0.24, 0.27],
    childCostRate13Plus: [0.23, 0.29, 0.32],
    familyTaxCreditAnnual: 7524,
  },
  2026: {
    year: 2026,
    livingAllowanceAnnual: 25200,
    childCostRateUnder13: [0.17, 0.24, 0.27],
    childCostRate13Plus: [0.23, 0.29, 0.32],
    familyTaxCreditAnnual: 7750,
  },
};

export function resolveNzTable(year: number): { table: NzYearTable; fallbackUsed: boolean } {
  if (year in NZ_TABLES) return { table: NZ_TABLES[year], fallbackUsed: false };
  const years = Object.keys(NZ_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: NZ_TABLES[nearest], fallbackUsed: true };
}

export function resolveNzCostPctFromCare(careShare: number): number {
  const pct = Math.max(0, Math.min(100, careShare * 100));
  if (pct < 28) return 0;
  if (pct < 35) return 0.24;
  if (pct < 48) return Math.min(0.49, 0.25 + (pct - 35) * 0.02);
  if (pct <= 52) return 0.5;
  if (pct <= 65) return Math.max(0.51, 0.75 - (65 - pct) * 0.02);
  if (pct <= 72) return 0.76;
  return 1;
}

export function resolveNzChildCostAnnual(
  table: NzYearTable,
  combinedIncome: number,
  childCount: number,
  age: number,
): number {
  if (combinedIncome <= 0) return 0;
  const count = Math.max(1, Math.round(childCount));
  const idx = Math.min(2, count - 1);
  const rates = age >= 13 ? table.childCostRate13Plus : table.childCostRateUnder13;
  const capped = Math.min(200000, combinedIncome);
  return Math.round(((capped * rates[idx]) / count) * 100) / 100;
}

export function resolveNzFamilyTaxCreditAnnual(table: NzYearTable, age: number): number {
  return age < 18 ? table.familyTaxCreditAnnual : 0;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Child Support Act 1991 (Inland Revenue NZ)",
  sourceUrl: "https://www.ird.govt.nz/",
  status: 'orientation_estimate',
  modelDepth: 'statutory_table',
  asOf: '2026-01',
};
