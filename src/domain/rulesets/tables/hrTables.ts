import type { TableSourceMeta } from '../tableMeta';
export interface HrYearTable {
  year: number;
  avgNetWageMonthly: number;
  /** Obiteljski zakon minimal maintenance % by age tier (0-6, 7-12, 13-17). */
  minPctByAge: readonly [number, number, number];
  subsistenceFloorMonthly: number;
  doplatakMonthly: number;
}

export const HR_TABLES: Readonly<Record<number, HrYearTable>> = {
  2025: {
    year: 2025,
    avgNetWageMonthly: 1320,
    minPctByAge: [0.17, 0.2, 0.22],
    subsistenceFloorMonthly: 750,
    doplatakMonthly: 45,
  },
  2026: {
    year: 2026,
    avgNetWageMonthly: 1380,
    minPctByAge: [0.17, 0.2, 0.22],
    subsistenceFloorMonthly: 780,
    doplatakMonthly: 48,
  },
};

export function resolveHrTable(year: number): { table: HrYearTable; fallbackUsed: boolean } {
  if (year in HR_TABLES) return { table: HR_TABLES[year], fallbackUsed: false };
  const years = Object.keys(HR_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: HR_TABLES[nearest], fallbackUsed: true };
}

export function resolveHrMinPct(table: HrYearTable, age: number): number {
  if (age <= 6) return table.minPctByAge[0];
  if (age <= 12) return table.minPctByAge[1];
  return table.minPctByAge[2];
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Obiteljski zakon (NN 103/15, min. iznosi)",
  sourceUrl: "https://mrosp.gov.hr/",
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
