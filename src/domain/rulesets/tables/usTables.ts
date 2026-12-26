import type { TableSourceMeta } from '../tableMeta';
import type { AgeBracket } from '../../types';

export type UsAgeTier = '0-5' | '6-11' | '12-17' | '18+';

export { SUPPORTED_US_STATE_CODES, type UsStateCode } from '../../regionCodes';
import type { UsStateCode } from '../../regionCodes';

export interface UsStateGuideline {
  code: UsStateCode;
  label: string;
  model: 'income_shares' | 'percentage_of_obligor' | 'cssa';
  costFactor?: number;
  obligorPctByChildren?: readonly [number, number, number, number];
  monthlyNetCap?: number;
  combinedAnnualCap?: number;
}

export interface UsYearTable {
  year: number;
  selfSupportReserveMonthly: number;
  incomeSharesPctByChildren: readonly [number, number, number, number];
  minNeedMonthly: Readonly<Record<UsAgeTier, number>>;
  maxNeedMonthly: Readonly<Record<UsAgeTier, number>>;
  /** IRS Child Tax Credit per qualifying child under age 17 (USD/year). */
  childTaxCreditAnnual: number;
  stateOverrides: Readonly<Record<UsStateCode, UsStateGuideline>>;
}

const US_SHARED = {
  incomeSharesPctByChildren: [0.17, 0.25, 0.29, 0.31],
  minNeedMonthly: {
    '0-5': 450,
    '6-11': 550,
    '12-17': 680,
    '18+': 750,
  },
  maxNeedMonthly: {
    '0-5': 1600,
    '6-11': 1950,
    '12-17': 2350,
    '18+': 2600,
  },
} as const;

export const US_TABLES: Readonly<Record<number, UsYearTable>> = {
  2025: {
    year: 2025,
    selfSupportReserveMonthly: 1305,
    ...US_SHARED,
    childTaxCreditAnnual: 2000,
    stateOverrides: {
      'US-TX': {
        code: 'US-TX',
        label: 'Texas (TX Family Code § 154.125)',
        model: 'percentage_of_obligor',
        obligorPctByChildren: [0.2, 0.25, 0.3, 0.35],
        monthlyNetCap: 9200,
      },
      'US-NY': {
        code: 'US-NY',
        label: 'New York (CSSA)',
        model: 'cssa',
        obligorPctByChildren: [0.17, 0.25, 0.29, 0.31],
        combinedAnnualCap: 183000,
      },
      'US-CA': { code: 'US-CA', label: 'California (guideline factor)', model: 'income_shares', costFactor: 1.15 },
      'US-WA': { code: 'US-WA', label: 'Washington (guideline factor)', model: 'income_shares', costFactor: 1.08 },
      'US-IL': { code: 'US-IL', label: 'Illinois (guideline factor)', model: 'income_shares', costFactor: 1.02 },
      'US-FL': { code: 'US-FL', label: 'Florida (guideline factor)', model: 'income_shares', costFactor: 0.95 },
    },
  },
  2026: {
    year: 2026,
    selfSupportReserveMonthly: 1340,
    ...US_SHARED,
    childTaxCreditAnnual: 2200,
    stateOverrides: {
      'US-TX': {
        code: 'US-TX',
        label: 'Texas (TX Family Code § 154.125)',
        model: 'percentage_of_obligor',
        obligorPctByChildren: [0.2, 0.25, 0.3, 0.35],
        monthlyNetCap: 11700,
      },
      'US-NY': {
        code: 'US-NY',
        label: 'New York (CSSA)',
        model: 'cssa',
        obligorPctByChildren: [0.17, 0.25, 0.29, 0.31],
        combinedAnnualCap: 193000,
      },
      'US-CA': { code: 'US-CA', label: 'California (guideline factor)', model: 'income_shares', costFactor: 1.15 },
      'US-WA': { code: 'US-WA', label: 'Washington (guideline factor)', model: 'income_shares', costFactor: 1.08 },
      'US-IL': { code: 'US-IL', label: 'Illinois (guideline factor)', model: 'income_shares', costFactor: 1.02 },
      'US-FL': { code: 'US-FL', label: 'Florida (guideline factor)', model: 'income_shares', costFactor: 0.95 },
    },
  },
};

export function classifyUsAgeTier(age: number): UsAgeTier {
  if (age <= 5) return '0-5';
  if (age <= 11) return '6-11';
  if (age <= 17) return '12-17';
  return '18+';
}

export function fallbackUsAge(bracket: AgeBracket | undefined): {
  tier: UsAgeTier;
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

export function resolveUsTable(year: number): { table: UsYearTable; fallbackUsed: boolean } {
  if (year in US_TABLES) {
    return { table: US_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(US_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: US_TABLES[nearest], fallbackUsed: true };
}

export function resolveUsStateOverride(
  table: UsYearTable,
  localRegion?: string,
): UsStateGuideline | null {
  const code = localRegion?.trim().toUpperCase();
  if (!code || !(code in table.stateOverrides)) return null;
  return table.stateOverrides[code as UsStateCode];
}

export function resolveUsCtcAnnual(table: UsYearTable, age: number): number {
  return age < 17 ? table.childTaxCreditAnnual : 0;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Income Shares Model & IRS Child Tax Credit",
  sourceUrl: "https://www.acf.hhs.gov/css",
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2026-01',
};
