import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export type CzAgeTier = '0-5' | '6-10' | '11-15' | '16+';

export interface CzYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  readonly subsistenceFloorMonthly: number;
  readonly pctByAgeAndCount: Readonly<Record<CzAgeTier, readonly [number, number, number, number]>>;
  readonly controlRetentionByCount: readonly [number, number, number, number];
  readonly pridadekMonthly: readonly [number, number, number]; // <6, 6-14, 15+
}

const CZ_MSP_MATRIX: Readonly<Record<CzAgeTier, readonly [number, number, number, number]>> = {
  '0-5': [0.14, 0.12, 0.1, 0.08],
  '6-10': [0.16, 0.14, 0.12, 0.1],
  '11-15': [0.18, 0.16, 0.14, 0.12],
  '16+': [0.2, 0.18, 0.16, 0.14],
};

export const CZ_TABLES: Readonly<Record<number, CzYearTable>> = {
  2025: {
    year: 2025,
    subsistenceFloorMonthly: 14000,
    pctByAgeAndCount: CZ_MSP_MATRIX,
    controlRetentionByCount: [0.66, 0.55, 0.5, 0.4],
    pridadekMonthly: [830, 970, 1080],
  },
  2026: {
    year: 2026,
    subsistenceFloorMonthly: 14500,
    pctByAgeAndCount: CZ_MSP_MATRIX,
    controlRetentionByCount: [0.66, 0.55, 0.5, 0.4],
    pridadekMonthly: [830, 970, 1080],
  },
  2027: {
    year: 2027,
    subsistenceFloorMonthly: 15000,
    pctByAgeAndCount: CZ_MSP_MATRIX,
    controlRetentionByCount: [0.66, 0.55, 0.5, 0.4],
    pridadekMonthly: [830, 970, 1080],
  },
};

export function classifyCzAgeTier(age: number): CzAgeTier {
  if (age <= 5) return '0-5';
  if (age <= 10) return '6-10';
  if (age <= 15) return '11-15';
  return '16+';
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Občanský zákoník §§ 910–923 / Doporučující tabulka MSp',
  sourceUrl: 'https://vyzivne.justice.cz/',
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2027-01',
};
