import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export interface LvYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  readonly minWageMonthly: number;
  readonly subsistenceFloorMonthly: number;
  readonly pctUnder7: number;
  readonly pct7Plus: number;
  readonly gimenesPabalstsMonthly: readonly [number, number, number]; // per child for 1, 2, 3+ children
}

export const LV_TABLES: Readonly<Record<number, LvYearTable>> = {
  2025: {
    year: 2025,
    minWageMonthly: 740,
    subsistenceFloorMonthly: 600,
    pctUnder7: 0.25,
    pct7Plus: 0.3,
    gimenesPabalstsMonthly: [25, 50, 75],
  },
  2026: {
    year: 2026,
    minWageMonthly: 780,
    subsistenceFloorMonthly: 640,
    pctUnder7: 0.25,
    pct7Plus: 0.3,
    gimenesPabalstsMonthly: [25, 50, 75],
  },
  2027: {
    year: 2027,
    minWageMonthly: 820,
    subsistenceFloorMonthly: 680,
    pctUnder7: 0.25,
    pct7Plus: 0.3,
    gimenesPabalstsMonthly: [25, 50, 75],
  },
};

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Civillikums 179. pants (minimālie uzturlīdzekļi)',
  sourceUrl: 'https://likumi.lv/',
  status: 'orientation_estimate',
  modelDepth: 'statutory_table',
  asOf: '2027-01',
};
