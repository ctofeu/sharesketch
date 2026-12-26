import type { DeclarativeYearTableBase } from '../declarativeRuleset';
import type { TableSourceMeta } from '../tableMeta';

export interface HuYearTable extends DeclarativeYearTableBase {
  readonly year: number;
  readonly subsistenceFloorMonthly: number;
  readonly maxTotalNetShare: number;
  readonly csaladiPotlekMonthly: readonly [number, number, number]; // 1, 2, 3+ children
}

export const HU_TABLES: Readonly<Record<number, HuYearTable>> = {
  2025: {
    year: 2025,
    subsistenceFloorMonthly: 150000,
    maxTotalNetShare: 0.5,
    csaladiPotlekMonthly: [12200, 13300, 16000],
  },
  2026: {
    year: 2026,
    subsistenceFloorMonthly: 160000,
    maxTotalNetShare: 0.5,
    csaladiPotlekMonthly: [12200, 13300, 16000],
  },
  2027: {
    year: 2027,
    subsistenceFloorMonthly: 170000,
    maxTotalNetShare: 0.5,
    csaladiPotlekMonthly: [12200, 13300, 16000],
  },
};

export const TABLE_META: TableSourceMeta = {
  legalBasis: 'Polgári Törvénykönyv (Ptk.) 4:218 §',
  sourceUrl: 'https://njt.hu/',
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2027-01',
};
