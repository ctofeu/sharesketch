import type { TableSourceMeta } from '../tableMeta';
export interface BaYearTable {
  year: number;
  pctByChildren: readonly [number, number, number];
  maxCombinedPct: number;
  subsistenceFloorMonthly: number;
  djecijiDodatakMonthly: number;
}

export const BA_TABLES: Readonly<Record<number, BaYearTable>> = {
  2025: {
    year: 2025,
    pctByChildren: [0.17, 0.2, 0.23],
    maxCombinedPct: 0.5,
    subsistenceFloorMonthly: 650,
    djecijiDodatakMonthly: 110,
  },
  2026: {
    year: 2026,
    pctByChildren: [0.17, 0.2, 0.23],
    maxCombinedPct: 0.5,
    subsistenceFloorMonthly: 680,
    djecijiDodatakMonthly: 115,
  },
};

export function resolveBaTable(year: number): { table: BaYearTable; fallbackUsed: boolean } {
  if (year in BA_TABLES) return { table: BA_TABLES[year], fallbackUsed: false };
  const years = Object.keys(BA_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: BA_TABLES[nearest], fallbackUsed: true };
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Porodični zakon (FBiH/RS/BD)",
  sourceUrl: "https://fmrsp.gov.ba/",
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
