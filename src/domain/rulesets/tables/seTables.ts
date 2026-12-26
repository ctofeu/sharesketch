import type { TableSourceMeta } from '../tableMeta';
export interface SeYearTable {
  year: number;
  /** Försäkringskassan schablonbelopp (SEK/mo). */
  schablonMonthly: { age0To6: number; age7To12: number; age13Plus: number };
  forbehallsbeloppMonthly: number;
  barnbidragMonthly: number;
}

export const SE_TABLES: Readonly<Record<number, SeYearTable>> = {
  2025: {
    year: 2025,
    schablonMonthly: { age0To6: 3900, age7To12: 4500, age13Plus: 5200 },
    forbehallsbeloppMonthly: 16200,
    barnbidragMonthly: 1250,
  },
  2026: {
    year: 2026,
    schablonMonthly: { age0To6: 4050, age7To12: 4650, age13Plus: 5350 },
    forbehallsbeloppMonthly: 16500,
    barnbidragMonthly: 1250,
  },
};

export function resolveSeTable(year: number): { table: SeYearTable; fallbackUsed: boolean } {
  if (year in SE_TABLES) return { table: SE_TABLES[year], fallbackUsed: false };
  const years = Object.keys(SE_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: SE_TABLES[nearest], fallbackUsed: true };
}

export function resolveSeSchablonMonthly(table: SeYearTable, age: number): number {
  if (age <= 6) return table.schablonMonthly.age0To6;
  if (age <= 12) return table.schablonMonthly.age7To12;
  return table.schablonMonthly.age13Plus;
}

export function resolveSeBarnbidragMonthly(table: SeYearTable, age: number): number {
  return age < 16 ? table.barnbidragMonthly : 0;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Föräldrabalken kap. 7 (Försäkringskassan)",
  sourceUrl: "https://www.forsakringskassan.se/",
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2026-01',
};
