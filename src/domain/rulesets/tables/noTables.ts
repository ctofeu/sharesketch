import type { TableSourceMeta } from '../tableMeta';
export interface NoYearTable {
  year: number;
  /** NAV Kostnadsmodellen monthly base cost (NOK/mo). */
  kostnadMonthly: { age0To5: number; age6To10: number; age11To14: number; age15To17: number };
  bidragsevneFloorMonthly: number;
  barnetrygdMonthly: number;
}

export const NO_TABLES: Readonly<Record<number, NoYearTable>> = {
  2025: {
    year: 2025,
    kostnadMonthly: { age0To5: 5500, age6To10: 6800, age11To14: 8300, age15To17: 9800 },
    bidragsevneFloorMonthly: 19000,
    barnetrygdMonthly: 1766,
  },
  2026: {
    year: 2026,
    kostnadMonthly: { age0To5: 5700, age6To10: 7000, age11To14: 8600, age15To17: 10100 },
    bidragsevneFloorMonthly: 19500,
    barnetrygdMonthly: 1968,
  },
};

export function resolveNoTable(year: number): { table: NoYearTable; fallbackUsed: boolean } {
  if (year in NO_TABLES) return { table: NO_TABLES[year], fallbackUsed: false };
  const years = Object.keys(NO_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: NO_TABLES[nearest], fallbackUsed: true };
}

export function resolveNoKostnadMonthly(table: NoYearTable, age: number): number {
  if (age <= 5) return table.kostnadMonthly.age0To5;
  if (age <= 10) return table.kostnadMonthly.age6To10;
  if (age <= 14) return table.kostnadMonthly.age11To14;
  return table.kostnadMonthly.age15To17;
}

export function resolveNoBarnetrygdMonthly(table: NoYearTable, age: number): number {
  return age < 18 ? table.barnetrygdMonthly : 0;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Barnelova (NAV Kostnadsmodellen)",
  sourceUrl: "https://www.nav.no/",
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2026-01',
};
