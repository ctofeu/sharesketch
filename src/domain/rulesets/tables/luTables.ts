import type { TableSourceMeta } from '../tableMeta';
import type { AgeBracket } from '../../types';

export type LuAgeTier = '0-5' | '6-11' | '12-17' | '18+';

export interface LuYearTable {
  year: number;
  referenceNeedMonthly: Readonly<Record<LuAgeTier, number>>;
  subsistenceFloorMonthly: number;
  caeBaseMonthly: number;
  caeAge6SupplementMonthly: number;
  caeAge12SupplementMonthly: number;
}

const LU_BASE_2025_2026 = {
  referenceNeedMonthly: {
    '0-5': 450,
    '6-11': 550,
    '12-17': 680,
    '18+': 820,
  },
  subsistenceFloorMonthly: 1850,
  caeBaseMonthly: 299.86,
  caeAge6SupplementMonthly: 23.52,
  caeAge12SupplementMonthly: 58.72,
} as const;

export const LU_TABLES: Readonly<Record<number, LuYearTable>> = {
  2025: { year: 2025, ...LU_BASE_2025_2026 },
  2026: { year: 2026, ...LU_BASE_2025_2026 },
};

export function classifyLuAgeTier(age: number): LuAgeTier {
  if (age <= 5) return '0-5';
  if (age <= 11) return '6-11';
  if (age <= 17) return '12-17';
  return '18+';
}

export function fallbackLuAge(bracket: AgeBracket | undefined): {
  tier: LuAgeTier;
  age: number;
  coarse: boolean;
} {
  switch (bracket) {
    case '0-2':
      return { tier: '0-5', age: 1, coarse: false };
    case '3-9':
      return { tier: '6-11', age: 7, coarse: true };
    case '10-18':
      return { tier: '12-17', age: 14, coarse: true };
    case '19+':
      return { tier: '18+', age: 20, coarse: false };
    default:
      return { tier: '6-11', age: 10, coarse: true };
  }
}

export function resolveLuTable(year: number): { table: LuYearTable; fallbackUsed: boolean } {
  if (year in LU_TABLES) {
    return { table: LU_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(LU_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: LU_TABLES[nearest], fallbackUsed: true };
}

/**
 * Luxembourg CAE Allocation familiale (EUR/month):
 * < 6 yrs: 299.86 EUR | 6–11 yrs: 323.38 EUR | 12+ yrs: 358.58 EUR.
 */
export function resolveLuAllocationFamilialeMonthly(
  table: LuYearTable,
  age: number,
): number {
  const raw =
    age >= 12
      ? table.caeBaseMonthly + table.caeAge12SupplementMonthly
      : age >= 6
        ? table.caeBaseMonthly + table.caeAge6SupplementMonthly
        : table.caeBaseMonthly;
  return Math.round(raw * 100) / 100;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Code civil LU, Loi CAE",
  sourceUrl: "https://legilux.public.lu/",
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
