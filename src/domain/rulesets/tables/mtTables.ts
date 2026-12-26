import type { TableSourceMeta } from '../tableMeta';
import type { AgeBracket } from '../../types';

export type MtAgeTier = '0-5' | '6-11' | '12-17' | '18+';

export interface MtYearTable {
  year: number;
  refNeedMonthly: Readonly<Record<MtAgeTier, number>>;
  subsistenceFloorMonthly: number;
  childrensAllowanceMonthly: number;
}

export const MT_TABLES: Readonly<Record<number, MtYearTable>> = {
  2025: {
    year: 2025,
    refNeedMonthly: {
      '0-5': 310,
      '6-11': 390,
      '12-17': 480,
      '18+': 560,
    },
    subsistenceFloorMonthly: 950,
    childrensAllowanceMonthly: 37.5,
  },
  2026: {
    year: 2026,
    refNeedMonthly: {
      '0-5': 320,
      '6-11': 405,
      '12-17': 500,
      '18+': 580,
    },
    subsistenceFloorMonthly: 980,
    childrensAllowanceMonthly: 58.33,
  },
};

export function classifyMtAgeTier(age: number): MtAgeTier {
  if (age <= 5) return '0-5';
  if (age <= 11) return '6-11';
  if (age <= 17) return '12-17';
  return '18+';
}

export function fallbackMtAge(bracket: AgeBracket | undefined): {
  tier: MtAgeTier;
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

export function resolveMtTable(year: number): { table: MtYearTable; fallbackUsed: boolean } {
  if (year in MT_TABLES) {
    return { table: MT_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(MT_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: MT_TABLES[nearest], fallbackUsed: true };
}

export function resolveMtAllowanceMonthly(table: MtYearTable, age: number): number {
  return age < 18 ? table.childrensAllowanceMonthly : 0;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Civil Code (Cap. 16), Social Security Act",
  sourceUrl: "https://legislation.mt/",
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
