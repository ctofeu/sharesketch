import type { TableSourceMeta } from '../tableMeta';
export interface RsYearTable {
  year: number;
  /** Porodični zakon Art. 162 orientation (15%..50%). */
  pctByChildren: readonly [number, number, number];
  maxCombinedPct: number;
  subsistenceFloorMonthly: number;
  decijiDodatakMonthly: number;
}

export const RS_TABLES: Readonly<Record<number, RsYearTable>> = {
  2025: {
    year: 2025,
    pctByChildren: [0.17, 0.2, 0.23],
    maxCombinedPct: 0.5,
    subsistenceFloorMonthly: 55000,
    decijiDodatakMonthly: 4400,
  },
  2026: {
    year: 2026,
    pctByChildren: [0.17, 0.2, 0.23],
    maxCombinedPct: 0.5,
    subsistenceFloorMonthly: 58000,
    decijiDodatakMonthly: 4600,
  },
};

export function resolveRsTable(year: number): { table: RsYearTable; fallbackUsed: boolean } {
  if (year in RS_TABLES) return { table: RS_TABLES[year], fallbackUsed: false };
  const years = Object.keys(RS_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: RS_TABLES[nearest], fallbackUsed: true };
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Porodični zakon čl. 160–162",
  sourceUrl: "https://www.minrzs.gov.rs/",
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
