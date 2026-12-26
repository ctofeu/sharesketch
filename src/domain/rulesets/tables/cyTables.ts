import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export interface CyYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  readonly subsistenceFloorMonthly: number;
  readonly childBenefitMonthly: number;
}

export const CY_TABLES: Readonly<Record<number, CyYearTable>> = {
  2025: { year: 2025, subsistenceFloorMonthly: 950, childBenefitMonthly: 50 },
  2026: { year: 2026, subsistenceFloorMonthly: 1000, childBenefitMonthly: 50 },
};

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Parents and Children Relations Law (N. 216/1990)',
  sourceUrl: 'https://www.cylaw.org/',
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
