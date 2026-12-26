import type { TableSourceMeta } from '../tableMeta';
export interface SiYearTable {
  year: number;
  /** Družinski zakonik orientation child need tiers (EUR/mo). */
  needMonthly: { age0To5: number; age6To14: number; age15Plus: number };
  subsistenceFloorMonthly: number;
  otroskiDodatekMonthly: number;
}

export const SI_TABLES: Readonly<Record<number, SiYearTable>> = {
  2025: {
    year: 2025,
    needMonthly: { age0To5: 250, age6To14: 320, age15Plus: 400 },
    subsistenceFloorMonthly: 750,
    otroskiDodatekMonthly: 95,
  },
  2026: {
    year: 2026,
    needMonthly: { age0To5: 260, age6To14: 330, age15Plus: 415 },
    subsistenceFloorMonthly: 780,
    otroskiDodatekMonthly: 98,
  },
};

export function resolveSiTable(year: number): { table: SiYearTable; fallbackUsed: boolean } {
  if (year in SI_TABLES) return { table: SI_TABLES[year], fallbackUsed: false };
  const years = Object.keys(SI_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: SI_TABLES[nearest], fallbackUsed: true };
}

export function resolveSiNeedMonthly(table: SiYearTable, age: number): number {
  if (age <= 5) return table.needMonthly.age0To5;
  if (age <= 14) return table.needMonthly.age6To14;
  return table.needMonthly.age15Plus;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Družinski zakonik (DZ)",
  sourceUrl: "https://www.gov.si/",
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
