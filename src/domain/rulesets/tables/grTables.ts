import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export interface GrYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  readonly subsistenceFloorMonthly: number;
  readonly a21ChildMonthly: number;
}

export const GR_TABLES: Readonly<Record<number, GrYearTable>> = {
  2025: { year: 2025, subsistenceFloorMonthly: 720, a21ChildMonthly: 70 },
  2026: { year: 2026, subsistenceFloorMonthly: 750, a21ChildMonthly: 70 },
};

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Αστικός Κώδικας (ΑΚ) Άρθρα 1485–1504',
  sourceUrl: 'https://www.gov.gr/',
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2026-01',
};
