import type { TableSourceMeta } from '../tableMeta';
export interface FiYearTable {
  year: number;
  elatusTarveMonthly: { age0To6: number; age7To12: number; age13Plus: number };
  elatuskykyReserveMonthly: number;
  lapsilisaByOrderMonthly: readonly [number, number, number, number, number];
}

export const FI_TABLES: Readonly<Record<number, FiYearTable>> = {
  2025: {
    year: 2025,
    elatusTarveMonthly: { age0To6: 350, age7To12: 410, age13Plus: 550 },
    elatuskykyReserveMonthly: 1130,
    lapsilisaByOrderMonthly: [94.88, 104.84, 133.79, 173.24, 192.69],
  },
  2026: {
    year: 2026,
    elatusTarveMonthly: { age0To6: 360, age7To12: 420, age13Plus: 565, },
    elatuskykyReserveMonthly: 1150,
    lapsilisaByOrderMonthly: [94.88, 104.84, 133.79, 173.24, 192.69],
  },
};

export function resolveFiTable(year: number): { table: FiYearTable; fallbackUsed: boolean } {
  if (year in FI_TABLES) return { table: FI_TABLES[year], fallbackUsed: false };
  const years = Object.keys(FI_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: FI_TABLES[nearest], fallbackUsed: true };
}

export function resolveFiTarveMonthly(table: FiYearTable, age: number): number {
  if (age <= 6) return table.elatusTarveMonthly.age0To6;
  if (age <= 12) return table.elatusTarveMonthly.age7To12;
  return table.elatusTarveMonthly.age13Plus;
}

export function resolveFiLapsilisaMonthly(table: FiYearTable, childOrderIndex: number, age: number): number {
  if (age >= 17) return 0;
  const idx = Math.max(0, Math.min(4, childOrderIndex));
  return table.lapsilisaByOrderMonthly[idx];
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Laki lapsen elatuksesta (704/1975)",
  sourceUrl: "https://oikeusministerio.fi/",
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2026-01',
};
