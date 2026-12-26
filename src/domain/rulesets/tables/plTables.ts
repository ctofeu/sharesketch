import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export interface PlYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  readonly minWageMonthly: number;
  readonly subsistenceFloorMonthly: number;
  readonly rodzina800Monthly: number;
}

export const PL_TABLES: Readonly<Record<number, PlYearTable>> = {
  2025: {
    year: 2025,
    minWageMonthly: 4666,
    subsistenceFloorMonthly: 2200,
    rodzina800Monthly: 800,
  },
  2026: {
    year: 2026,
    minWageMonthly: 4806,
    subsistenceFloorMonthly: 2300,
    rodzina800Monthly: 800,
  },
  2027: {
    year: 2027,
    minWageMonthly: 4950,
    subsistenceFloorMonthly: 2400,
    rodzina800Monthly: 800,
  },
};

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Kodeks rodzinny i opiekuńczy (KRO) Art. 133–135',
  sourceUrl: 'https://isap.sejm.gov.pl/',
  status: 'orientation_estimate',
  modelDepth: 'proportional_heuristic',
  asOf: '2027-01',
};
