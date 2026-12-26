import type { TableSourceMeta } from '../tableMeta';
export interface MeYearTable {
  year: number;
  /** Porodični zakon CG Art. 265 orientation (15%..50%). */
  pctByChildren: readonly [number, number, number];
  maxCombinedPct: number;
  subsistenceFloorMonthly: number;
  dodatakZaDjecuMonthly: number;
}

export const ME_TABLES: Readonly<Record<number, MeYearTable>> = {
  2025: {
    year: 2025,
    pctByChildren: [0.17, 0.2, 0.23],
    maxCombinedPct: 0.5,
    subsistenceFloorMonthly: 550,
    dodatakZaDjecuMonthly: 30,
  },
  2026: {
    year: 2026,
    pctByChildren: [0.17, 0.2, 0.23],
    maxCombinedPct: 0.5,
    subsistenceFloorMonthly: 580,
    dodatakZaDjecuMonthly: 30,
  },
};

export function resolveMeTable(year: number): { table: MeYearTable; fallbackUsed: boolean } {
  if (year in ME_TABLES) return { table: ME_TABLES[year], fallbackUsed: false };
  const years = Object.keys(ME_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: ME_TABLES[nearest], fallbackUsed: true };
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Porodični zakon CG čl. 265",
  sourceUrl: "https://www.gov.me/",
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
