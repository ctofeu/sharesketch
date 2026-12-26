import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export interface SkYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  readonly subsistenceFloorMonthly: number;
  readonly zivotneMinimumAdultMonthly: number;
  readonly zivotneMinimumChildMonthly: number;
  /** Statutory minimum share of child subsistence minimum per parent (30% up to 2026, 100% from 2027). */
  readonly statutoryMinShare: number;
  readonly pridavokMonthly: number;
}

export const SK_TABLES: Readonly<Record<number, SkYearTable>> = {
  2025: {
    year: 2025,
    subsistenceFloorMonthly: 480,
    zivotneMinimumAdultMonthly: 273.99,
    zivotneMinimumChildMonthly: 125.11,
    statutoryMinShare: 0.3,
    pridavokMonthly: 60,
  },
  2026: {
    year: 2026,
    subsistenceFloorMonthly: 500,
    zivotneMinimumAdultMonthly: 284.13,
    zivotneMinimumChildMonthly: 129.74,
    statutoryMinShare: 0.3,
    pridavokMonthly: 60,
  },
  2027: {
    year: 2027,
    subsistenceFloorMonthly: 520,
    zivotneMinimumAdultMonthly: 295.22,
    zivotneMinimumChildMonthly: 134.8,
    statutoryMinShare: 1.0,
    pridavokMonthly: 60,
  },
};

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Zákon o rodine (36/2005 Z.z.) §§ 62–75 / Tabuľka MS SR',
  sourceUrl: 'https://www.slov-lex.sk/',
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2027-01',
};
