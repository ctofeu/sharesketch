import type { TableSourceMeta } from '../tableMeta';
export type FrCareAmplitude = 'reduit' | 'classique' | 'alterne';

export interface FrYearTable {
  year: number;
  rsaSocleMonthly: number;
  /** Percentages of revenu disponible (net - RSA) for 1..6+ children by care amplitude. */
  pctByAmplitude: Readonly<Record<FrCareAmplitude, readonly [number, number, number, number, number, number]>>;
  /** CAF Allocations familiales (EUR/month, base bracket starting at 2 children). */
  cafAllocationsFamilialesMonthly: {
    twoChildrenTotal: number;
    perExtraChild: number;
  };
}

const FR_PCT_BY_AMPLITUDE: FrYearTable['pctByAmplitude'] = {
  reduit: [0.18, 0.155, 0.133, 0.117, 0.106, 0.095],
  classique: [0.135, 0.115, 0.1, 0.088, 0.08, 0.072],
  alterne: [0.09, 0.078, 0.067, 0.059, 0.053, 0.048],
};

export const FR_TABLES: Readonly<Record<number, FrYearTable>> = {
  2025: {
    year: 2025,
    rsaSocleMonthly: 635,
    pctByAmplitude: FR_PCT_BY_AMPLITUDE,
    cafAllocationsFamilialesMonthly: {
      twoChildrenTotal: 148.52,
      perExtraChild: 190.29,
    },
  },
  2026: {
    year: 2026,
    rsaSocleMonthly: 646,
    pctByAmplitude: FR_PCT_BY_AMPLITUDE,
    cafAllocationsFamilialesMonthly: {
      twoChildrenTotal: 151.05,
      perExtraChild: 193.53,
    },
  },
};

export function resolveFrTable(year: number): { table: FrYearTable; fallbackUsed: boolean } {
  if (year in FR_TABLES) {
    return { table: FR_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(FR_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: FR_TABLES[nearest], fallbackUsed: true };
}

export function classifyFrAmplitude(careShare: number): FrCareAmplitude {
  if (careShare < 0.15) return 'reduit';
  if (careShare < 0.35) return 'classique';
  return 'alterne';
}

export function resolveFrTablePct(
  table: FrYearTable,
  amplitude: FrCareAmplitude,
  childCount: number,
): number {
  const idx = Math.max(0, Math.min(5, Math.round(childCount) - 1));
  return table.pctByAmplitude[amplitude][idx];
}

/**
 * CAF Allocations familiales (EUR/month per child, base rate).
 * In France, standard Allocations familiales start at 2 dependent children.
 */
export function resolveFrCafMonthlyPerChild(
  table: FrYearTable,
  totalChildrenCount: number,
): number {
  const count = Math.max(0, Math.round(totalChildrenCount));
  if (count < 2) return 0;
  const total =
    table.cafAllocationsFamilialesMonthly.twoChildrenTotal +
    (count - 2) * table.cafAllocationsFamilialesMonthly.perExtraChild;
  return Math.round((total / count) * 100) / 100;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Code civil Art. 371-2, Table de référence Justice",
  sourceUrl: "https://www.service-public.fr/",
  status: 'orientation_estimate',
  modelDepth: 'statutory_table',
  asOf: '2026-01',
};
