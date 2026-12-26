import type { TableSourceMeta } from '../tableMeta';
export interface IsYearTable {
  year: number;
  baseMedlagMonthly: number;
  subsistenceFloorMonthly: number;
  barnabaturAnnualOrientation: number;
}

export const IS_TABLES: Readonly<Record<number, IsYearTable>> = {
  2025: {
    year: 2025,
    baseMedlagMonthly: 46500,
    subsistenceFloorMonthly: 290000,
    barnabaturAnnualOrientation: 320000,
  },
  2026: {
    year: 2026,
    baseMedlagMonthly: 48000,
    subsistenceFloorMonthly: 300000,
    barnabaturAnnualOrientation: 335000,
  },
};

export function resolveIsTable(year: number): { table: IsYearTable; fallbackUsed: boolean } {
  if (year in IS_TABLES) return { table: IS_TABLES[year], fallbackUsed: false };
  const years = Object.keys(IS_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: IS_TABLES[nearest], fallbackUsed: true };
}

export function resolveIsBarnabaturAnnual(table: IsYearTable, age: number): number {
  return age < 18 ? table.barnabaturAnnualOrientation : 0;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Barnalög nr. 76/2003 (Tryggingastofnun)",
  sourceUrl: "https://island.is/",
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
