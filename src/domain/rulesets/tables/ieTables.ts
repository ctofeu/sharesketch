import type { TableSourceMeta } from '../tableMeta';
import type { AgeBracket } from '../../types';

export type IeAgeTier = '0-5' | '6-11' | '12-17' | '18+';

export interface IeYearTable {
  year: number;
  refNeedMonthly: Readonly<Record<IeAgeTier, number>>;
  subsistenceFloorMonthly: number;
  childBenefitMonthly: number;
}

export const IE_TABLES: Readonly<Record<number, IeYearTable>> = {
  2025: {
    year: 2025,
    refNeedMonthly: {
      '0-5': 420,
      '6-11': 520,
      '12-17': 640,
      '18+': 740,
    },
    subsistenceFloorMonthly: 1250,
    childBenefitMonthly: 140,
  },
  2026: {
    year: 2026,
    refNeedMonthly: {
      '0-5': 435,
      '6-11': 540,
      '12-17': 665,
      '18+': 770,
    },
    subsistenceFloorMonthly: 1300,
    childBenefitMonthly: 140,
  },
};

export function classifyIeAgeTier(age: number): IeAgeTier {
  if (age <= 5) return '0-5';
  if (age <= 11) return '6-11';
  if (age <= 17) return '12-17';
  return '18+';
}

export function fallbackIeAge(bracket: AgeBracket | undefined): {
  tier: IeAgeTier;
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

export function resolveIeTable(year: number): { table: IeYearTable; fallbackUsed: boolean } {
  if (year in IE_TABLES) {
    return { table: IE_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(IE_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: IE_TABLES[nearest], fallbackUsed: true };
}

export function resolveIeChildBenefitMonthly(table: IeYearTable, age: number): number {
  return age < 19 ? table.childBenefitMonthly : 0;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Family Law (Maintenance of Spouses and Children) Act",
  sourceUrl: "https://www.irishstatutebook.ie/",
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
