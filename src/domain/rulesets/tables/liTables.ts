import type { TableSourceMeta } from '../tableMeta';
import type { AgeBracket } from '../../types';

export type LiAgeTier = '0-5' | '6-9' | '10-14' | '15+';

export interface LiYearTable {
  year: number;
  regelbedarfMonthly: Readonly<Record<LiAgeTier, number>>;
  existenzminimumMonthlyInfo: number;
  familienzulageMonthly: {
    base: number;
    age10OrThreePlus: number;
  };
}

export const LI_BASE_PCT: Readonly<Record<LiAgeTier, number>> = {
  '0-5': 16,
  '6-9': 18,
  '10-14': 20,
  '15+': 22,
};

export const LI_LUXUSGRENZE_MULTIPLIER: Readonly<Record<LiAgeTier, number>> = {
  '0-5': 2.0,
  '6-9': 2.0,
  '10-14': 2.5,
  '15+': 2.5,
};

const LI_BASE_2025_2026 = {
  regelbedarfMonthly: {
    '0-5': 550,
    '6-9': 700,
    '10-14': 850,
    '15+': 1050,
  },
  existenzminimumMonthlyInfo: 2600,
  familienzulageMonthly: {
    base: 290,
    age10OrThreePlus: 340,
  },
} as const;

export const LI_TABLES: Readonly<Record<number, LiYearTable>> = {
  2025: { year: 2025, ...LI_BASE_2025_2026 },
  2026: { year: 2026, ...LI_BASE_2025_2026 },
};

export function classifyLiAgeTier(age: number): LiAgeTier {
  if (age <= 5) return '0-5';
  if (age <= 9) return '6-9';
  if (age <= 14) return '10-14';
  return '15+';
}

export function fallbackLiAge(bracket: AgeBracket | undefined): {
  tier: LiAgeTier;
  age: number;
  coarse: boolean;
} {
  switch (bracket) {
    case '0-2':
      return { tier: '0-5', age: 1, coarse: false };
    case '3-9':
      return { tier: '6-9', age: 7, coarse: true };
    case '10-18':
      return { tier: '10-14', age: 13, coarse: true };
    case '19+':
      return { tier: '15+', age: 20, coarse: false };
    default:
      return { tier: '10-14', age: 12, coarse: true };
  }
}

export function resolveLiTable(year: number): { table: LiYearTable; fallbackUsed: boolean } {
  if (year in LI_TABLES) {
    return { table: LI_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(LI_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: LI_TABLES[nearest], fallbackUsed: true };
}

/**
 * Liechtenstein AHV-IV-FAK Familienzulagen (CHF/month):
 * 290 CHF/mo standard, 340 CHF/mo from age 10 OR in families with 3+ children.
 */
export function resolveLiFamilienzulageMonthly(
  table: LiYearTable,
  age: number,
  totalChildrenCount: number,
): number {
  return age >= 10 || totalChildrenCount >= 3
    ? table.familienzulageMonthly.age10OrThreePlus
    : table.familienzulageMonthly.base;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "ABGB FL § 140, EheG FL, FamZG FL",
  sourceUrl: "https://www.gesetze.li/",
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2026-01',
};
