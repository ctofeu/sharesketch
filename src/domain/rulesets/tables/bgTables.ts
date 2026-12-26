import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export interface BgYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  /** Minimum wage in EUR (BG adopted EUR on 2026-01-01; 2025 converted at fixed 1.95583 BGN/EUR). */
  readonly minWageMonthly: number;
  readonly subsistenceFloorMonthly: number;
  readonly minSupportShareOfMinWage: number;
  readonly childAllowanceMonthly: number;
}

export const BG_TABLES: Readonly<Record<number, BgYearTable>> = {
  2025: { year: 2025, minWageMonthly: 550.66, subsistenceFloorMonthly: 480, minSupportShareOfMinWage: 0.25, childAllowanceMonthly: 25 },
  2026: { year: 2026, minWageMonthly: 620.2, subsistenceFloorMonthly: 510, minSupportShareOfMinWage: 0.25, childAllowanceMonthly: 25 },
  2027: { year: 2027, minWageMonthly: 660.0, subsistenceFloorMonthly: 540, minSupportShareOfMinWage: 0.25, childAllowanceMonthly: 25 },
};

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Семеен кодекс (Family Code) чл. 142–144',
  sourceUrl: 'https://lex.bg/',
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2027-01',
};
