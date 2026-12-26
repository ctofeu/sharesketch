import type { TableSourceMeta } from '../tableMeta';
import type { AgeBracket } from '../../types';

export type NlAgeTier = '0-5' | '6-11' | '12-17' | '18+';

export interface NlYearTable {
  year: number;
  draagkrachtloosMonthly: number;
  woonbudgetPct: number;
  draagkrachtFactor: number;
  minDraagkrachtMonthly: {
    oneChild: number;
    multiChild: number;
  };
  behoeftePct: Readonly<Record<NlAgeTier, number>>;
  minNeedMonthly: Readonly<Record<NlAgeTier, number>>;
  maxNeedMonthly: Readonly<Record<NlAgeTier, number>>;
  /** SVB Kinderbijslag (quarterly amount divided by 3, EUR/month). */
  kinderbijslagMonthly: Readonly<Record<NlAgeTier, number>>;
}

const NL_SHARED = {
  woonbudgetPct: 0.3,
  draagkrachtFactor: 0.7,
  minDraagkrachtMonthly: {
    oneChild: 25,
    multiChild: 50,
  },
  behoeftePct: {
    '0-5': 0.14,
    '6-11': 0.16,
    '12-17': 0.18,
    '18+': 0.2,
  },
  minNeedMonthly: {
    '0-5': 320,
    '6-11': 420,
    '12-17': 520,
    '18+': 640,
  },
  maxNeedMonthly: {
    '0-5': 1050,
    '6-11': 1280,
    '12-17': 1550,
    '18+': 1850,
  },
} as const;

export const NL_TABLES: Readonly<Record<number, NlYearTable>> = {
  2025: {
    year: 2025,
    draagkrachtloosMonthly: 1310,
    ...NL_SHARED,
    kinderbijslagMonthly: {
      '0-5': 95.48,
      '6-11': 115.95,
      '12-17': 136.41,
      '18+': 0,
    },
  },
  2026: {
    year: 2026,
    draagkrachtloosMonthly: 1365,
    ...NL_SHARED,
    kinderbijslagMonthly: {
      '0-5': 98.35,
      '6-11': 119.43,
      '12-17': 140.51,
      '18+': 0,
    },
  },
};

export function classifyNlAgeTier(age: number): NlAgeTier {
  if (age <= 5) return '0-5';
  if (age <= 11) return '6-11';
  if (age <= 17) return '12-17';
  return '18+';
}

export function fallbackNlAge(bracket: AgeBracket | undefined): {
  tier: NlAgeTier;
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

export function resolveNlTable(year: number): { table: NlYearTable; fallbackUsed: boolean } {
  if (year in NL_TABLES) {
    return { table: NL_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(NL_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: NL_TABLES[nearest], fallbackUsed: true };
}

export function resolveNlKinderbijslagMonthly(table: NlYearTable, age: number): number {
  return table.kinderbijslagMonthly[classifyNlAgeTier(age)];
}

export function resolveNlZorgkortingPct(careShare: number): number {
  if (careShare >= 0.4) return 0.35;
  if (careShare >= 0.25) return 0.25;
  if (careShare >= 0.12) return 0.15;
  return 0.05;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "BW Boek 1, Tremanormen (Expertgroep Alimentatie)",
  sourceUrl: "https://www.rechtspraak.nl/",
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2026-01',
};
