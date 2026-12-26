import type { TableSourceMeta } from '../tableMeta';
import type { AgeBracket } from '../../types';

export type BeAgeTier = '0-5' | '6-11' | '12-17' | '18+';

export interface BeYearTable {
  year: number;
  renardPct: Readonly<Record<BeAgeTier, number>>;
  minNeedMonthly: Readonly<Record<BeAgeTier, number>>;
  maxNeedMonthly: Readonly<Record<BeAgeTier, number>>;
  subsistenceFloorMonthly: number;
  nationalBaseAllowanceMonthly: number;
  ostbelgienAllowanceMonthly: {
    base: number;
    thirdPlus: number;
  };
  spousalDiffRate: number;
  spousalMaxShareOfPayerNet: number;
}

const BE_BASE_2025_2026 = {
  renardPct: {
    '0-5': 0.14,
    '6-11': 0.17,
    '12-17': 0.2,
    '18+': 0.23,
  },
  minNeedMonthly: {
    '0-5': 350,
    '6-11': 450,
    '12-17': 560,
    '18+': 680,
  },
  maxNeedMonthly: {
    '0-5': 1100,
    '6-11': 1350,
    '12-17': 1650,
    '18+': 1950,
  },
  subsistenceFloorMonthly: 1450,
  nationalBaseAllowanceMonthly: 185,
  ostbelgienAllowanceMonthly: {
    base: 190,
    thirdPlus: 260,
  },
  spousalDiffRate: 0.33,
  spousalMaxShareOfPayerNet: 1 / 3,
} as const;

export const BE_TABLES: Readonly<Record<number, BeYearTable>> = {
  2025: { year: 2025, ...BE_BASE_2025_2026 },
  2026: { year: 2026, ...BE_BASE_2025_2026 },
};

export function classifyBeAgeTier(age: number): BeAgeTier {
  if (age <= 5) return '0-5';
  if (age <= 11) return '6-11';
  if (age <= 17) return '12-17';
  return '18+';
}

export function fallbackBeAge(bracket: AgeBracket | undefined): {
  tier: BeAgeTier;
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

export function resolveBeTable(year: number): { table: BeYearTable; fallbackUsed: boolean } {
  if (year in BE_TABLES) {
    return { table: BE_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(BE_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: BE_TABLES[nearest], fallbackUsed: true };
}

/**
 * Belgian family allowance (EUR/month) with local-only Ostbelgien (DG) detection
 * for `BE-WLG` / `BE-DG`.
 */
export function resolveBeKindergeldMonthly(
  table: BeYearTable,
  childOrderIndex: number,
  localRegion?: string,
): { amountMonthly: number; regionalApplied: boolean } {
  const region = localRegion?.trim().toUpperCase();
  if (region === 'BE-WLG' || region === 'BE-DG') {
    return {
      amountMonthly:
        childOrderIndex >= 2
          ? table.ostbelgienAllowanceMonthly.thirdPlus
          : table.ostbelgienAllowanceMonthly.base,
      regionalApplied: true,
    };
  }
  return {
    amountMonthly: table.nationalBaseAllowanceMonthly,
    regionalApplied: false,
  };
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Code civil Art. 203 & Art. 301 / Méthode Renard",
  sourceUrl: "https://www.ejustice.just.fgov.be/",
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
