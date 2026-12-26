import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export interface EeYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  readonly subsistenceFloorMonthly: number;
  readonly baseAmountMonthly: number;
  readonly avgWage3PctMonthly: number;
  readonly lapsetoetusFirst2Monthly: number;
  readonly lapsetoetus3PlusMonthly: number;
}

export const EE_TABLES: Readonly<Record<number, EeYearTable>> = {
  2025: {
    year: 2025,
    subsistenceFloorMonthly: 750,
    baseAmountMonthly: 284,
    avgWage3PctMonthly: 59,
    lapsetoetusFirst2Monthly: 80,
    lapsetoetus3PlusMonthly: 100,
  },
  2026: {
    year: 2026,
    subsistenceFloorMonthly: 800,
    baseAmountMonthly: 295.86,
    avgWage3PctMonthly: 62.76,
    lapsetoetusFirst2Monthly: 80,
    lapsetoetus3PlusMonthly: 100,
  },
  2027: {
    year: 2027,
    subsistenceFloorMonthly: 840,
    baseAmountMonthly: 305,
    avgWage3PctMonthly: 65,
    lapsetoetusFirst2Monthly: 80,
    lapsetoetus3PlusMonthly: 100,
  },
};

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Perekonnaseadus § 101 (elatisvalem)',
  sourceUrl: 'https://www.riigiteataja.ee/',
  status: 'orientation_estimate',
  modelDepth: 'statutory_table',
  asOf: '2027-01',
};
