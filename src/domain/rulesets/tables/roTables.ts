import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export interface RoYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  readonly subsistenceFloorMonthly: number;
  readonly alocatieUnder2Monthly: number;
  readonly alocatie2PlusMonthly: number;
}

export const RO_TABLES: Readonly<Record<number, RoYearTable>> = {
  2025: { year: 2025, subsistenceFloorMonthly: 2000, alocatieUnder2Monthly: 719, alocatie2PlusMonthly: 292 },
  2026: { year: 2026, subsistenceFloorMonthly: 2100, alocatieUnder2Monthly: 719, alocatie2PlusMonthly: 292 },
};

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Codul Civil Art. 529–533',
  sourceUrl: 'https://legislatie.just.ro/',
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2026-01',
};
