import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export interface LtYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  readonly minWageMonthly: number;
  readonly subsistenceFloorMonthly: number;
  readonly vaikoPinigaiMonthly: number;
}

export const LT_TABLES: Readonly<Record<number, LtYearTable>> = {
  2025: { year: 2025, minWageMonthly: 1038, subsistenceFloorMonthly: 750, vaikoPinigaiMonthly: 122.5 },
  2026: { year: 2026, minWageMonthly: 1153, subsistenceFloorMonthly: 800, vaikoPinigaiMonthly: 129.5 },
  2027: { year: 2027, minWageMonthly: 1245, subsistenceFloorMonthly: 850, vaikoPinigaiMonthly: 136.5 },
};

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Civilinis kodeksas 3.192 str. (MMA benchmark)',
  sourceUrl: 'https://www.e-tar.lt/',
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2027-01',
};
