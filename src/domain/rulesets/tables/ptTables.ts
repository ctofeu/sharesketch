import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export interface PtYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  readonly minWageMonthly: number;
  readonly subsistenceFloorMonthly: number;
  readonly abonoUnder3Monthly: number;
  readonly abono3PlusMonthly: number;
}

export const PT_TABLES: Readonly<Record<number, PtYearTable>> = {
  2025: { year: 2025, minWageMonthly: 870, subsistenceFloorMonthly: 780, abonoUnder3Monthly: 120, abono3PlusMonthly: 70 },
  2026: { year: 2026, minWageMonthly: 920, subsistenceFloorMonthly: 820, abonoUnder3Monthly: 120, abono3PlusMonthly: 70 },
  2027: { year: 2027, minWageMonthly: 970, subsistenceFloorMonthly: 860, abonoUnder3Monthly: 120, abono3PlusMonthly: 70 },
};

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Código Civil Art. 2003–2014',
  sourceUrl: 'https://diariodarepublica.pt/',
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2027-01',
};
