import type { TableSourceMeta } from '../tableMeta';
export interface DkYearTable {
  year: number;
  normalbidragMonthly: number;
  subsistenceFloorMonthly: number;
  /** Børne- og ungeydelse monthly equivalent (DKK/mo). */
  ydelseMonthly: {
    age0To2: number;
    age3To6: number;
    age7To14: number;
    age15To17: number;
  };
}

export const DK_TABLES: Readonly<Record<number, DkYearTable>> = {
  2025: {
    year: 2025,
    normalbidragMonthly: 1603,
    subsistenceFloorMonthly: 12000,
    ydelseMonthly: { age0To2: 1756, age3To6: 1390, age7To14: 1094, age15To17: 1094 },
  },
  2026: {
    year: 2026,
    normalbidragMonthly: 1655,
    subsistenceFloorMonthly: 12300,
    ydelseMonthly: { age0To2: 1805, age3To6: 1430, age7To14: 1125, age15To17: 1125 },
  },
};

export function resolveDkTable(year: number): { table: DkYearTable; fallbackUsed: boolean } {
  if (year in DK_TABLES) return { table: DK_TABLES[year], fallbackUsed: false };
  const years = Object.keys(DK_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: DK_TABLES[nearest], fallbackUsed: true };
}

export function resolveDkYdelseMonthly(table: DkYearTable, age: number): number {
  if (age <= 2) return table.ydelseMonthly.age0To2;
  if (age <= 6) return table.ydelseMonthly.age3To6;
  if (age <= 14) return table.ydelseMonthly.age7To14;
  if (age <= 17) return table.ydelseMonthly.age15To17;
  return 0;
}

/** Familieretshuset orientation multiplier on Normalbidrag (1x, +100%, +200%, +300%). */
export function resolveDkMultiplier(grossAnnualEstimate: number): number {
  if (grossAnnualEstimate >= 1300000) return 4;
  if (grossAnnualEstimate >= 900000) return 3;
  if (grossAnnualEstimate >= 600000) return 2;
  return 1;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Lov om børns forsørgelse (Normalbidrag)",
  sourceUrl: "https://familieretshuset.dk/",
  status: 'orientation_estimate',
  modelDepth: 'statutory_table',
  asOf: '2026-01',
};
