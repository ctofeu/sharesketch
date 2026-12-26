import type { TableSourceMeta } from '../tableMeta';
export interface CaYearTable {
  year: number;
  /** Federal Child Support Guidelines low-income threshold (orientation, CAD/yr). */
  lowIncomeFloorAnnual: number;
  /** Simplified table marginal rates above low-income floor for 1, 2, 3+ children. */
  baseRateByChildren: readonly [number, number, number];
  /** CRA Canada Child Benefit (CCB) maximum annual rates (2025/2026 orientation). */
  ccbAnnual: {
    under6: number;
    age6To17: number;
  };
}

export const CA_TABLES: Readonly<Record<number, CaYearTable>> = {
  2025: {
    year: 2025,
    lowIncomeFloorAnnual: 14400,
    baseRateByChildren: [0.105, 0.165, 0.215],
    ccbAnnual: {
      under6: 7787,
      age6To17: 6570,
    },
  },
  2026: {
    year: 2026,
    lowIncomeFloorAnnual: 14400,
    baseRateByChildren: [0.105, 0.165, 0.215],
    ccbAnnual: {
      under6: 7997,
      age6To17: 6748,
    },
  },
};

export function resolveCaTable(year: number): { table: CaYearTable; fallbackUsed: boolean } {
  if (year in CA_TABLES) {
    return { table: CA_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(CA_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: CA_TABLES[nearest], fallbackUsed: true };
}

/**
 * Orientation calculation of the Federal Child Support Guidelines table amount (per child, CAD/yr).
 */
export function resolveCaTableAnnualPerChild(
  table: CaYearTable,
  incomeAnnual: number,
  childCount: number,
): number {
  const safeIncome = Math.max(0, incomeAnnual);
  if (safeIncome <= table.lowIncomeFloorAnnual) return 0;
  const count = Math.max(1, Math.round(childCount));
  const idx = Math.min(2, count - 1);
  const extraChildren = Math.max(0, count - 3);
  const rate = table.baseRateByChildren[idx] + extraChildren * 0.035;
  const totalAnnual = (safeIncome - table.lowIncomeFloorAnnual) * rate;
  return Math.round((totalAnnual / count) * 100) / 100;
}

/**
 * CRA Canada Child Benefit (CCB) maximum annual rate by age (under 6 vs 6–17).
 * Note: actual CCB is income-tested against Adjusted Family Net Income (AFNI).
 */
export function resolveCaCcbAnnual(table: CaYearTable, age: number): number {
  if (age < 6) return table.ccbAnnual.under6;
  if (age <= 17) return table.ccbAnnual.age6To17;
  return 0;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Federal Child Support Guidelines (SOR/97-175)",
  sourceUrl: "https://laws-lois.justice.gc.ca/",
  status: 'orientation_estimate',
  modelDepth: 'statutory_table',
  asOf: '2026-01',
};
