import type { TableSourceMeta } from '../tableMeta';
import type { AgeBracket } from '../../types';

export type ItAgeTier = '0-5' | '6-11' | '12-17' | '18+';

export interface ItYearTable {
  year: number;
  referenceNeedMonthly: Readonly<Record<ItAgeTier, number>>;
  subsistenceFloorMonthly: number;
  assegnoUnicoIndicativeMonthly: {
    minor: number;
    adult18To20: number;
  };
  southTyrolLandeskindergeldMonthly: number;
}

const IT_BASE_2025_2026 = {
  referenceNeedMonthly: {
    '0-5': 400,
    '6-11': 500,
    '12-17': 620,
    '18+': 740,
  },
  subsistenceFloorMonthly: 1100,
  assegnoUnicoIndicativeMonthly: {
    minor: 130,
    adult18To20: 65,
  },
  southTyrolLandeskindergeldMonthly: 70,
} as const;

export const IT_TABLES: Readonly<Record<number, ItYearTable>> = {
  2025: { year: 2025, ...IT_BASE_2025_2026 },
  2026: { year: 2026, ...IT_BASE_2025_2026 },
};

export function classifyItAgeTier(age: number): ItAgeTier {
  if (age <= 5) return '0-5';
  if (age <= 11) return '6-11';
  if (age <= 17) return '12-17';
  return '18+';
}

export function fallbackItAge(bracket: AgeBracket | undefined): {
  tier: ItAgeTier;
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

export function resolveItTable(year: number): { table: ItYearTable; fallbackUsed: boolean } {
  if (year in IT_TABLES) {
    return { table: IT_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(IT_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: IT_TABLES[nearest], fallbackUsed: true };
}

/**
 * Indicative Italian Assegno Unico Universale (INPS, EUR/month, ISEE-dependent orientation).
 */
export function resolveItAssegnoUnicoMonthly(table: ItYearTable, age: number): number {
  if (age < 18) return table.assegnoUnicoIndicativeMonthly.minor;
  if (age <= 20) return table.assegnoUnicoIndicativeMonthly.adult18To20;
  return 0;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Codice Civile Art. 337-ter, D.Lgs. 230/2021 (Assegno Unico)",
  sourceUrl: "https://www.normattiva.it/",
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
