import type { TableSourceMeta } from '../tableMeta';
export interface EsYearTable {
  year: number;
  /** Indicative CGPJ Tablas orientadoras share per child (0..1 of net income). */
  cgpjRateByChildren: readonly [number, number, number];
  /** Indicative mínimo vital floor (EUR/mo). */
  minimoVitalMonthly: number;
  /** IMV Complemento de Ayuda para la Infancia (orientation, EUR/mo). */
  complementoInfanciaMonthly: {
    under3: number;
    age3To5: number;
    age6To17: number;
  };
}

export const ES_TABLES: Readonly<Record<number, EsYearTable>> = {
  2025: {
    year: 2025,
    cgpjRateByChildren: [0.16, 0.24, 0.3],
    minimoVitalMonthly: 1000,
    complementoInfanciaMonthly: { under3: 115, age3To5: 80.5, age6To17: 57.5 },
  },
  2026: {
    year: 2026,
    cgpjRateByChildren: [0.16, 0.24, 0.3],
    minimoVitalMonthly: 1020,
    complementoInfanciaMonthly: { under3: 115, age3To5: 80.5, age6To17: 57.5 },
  },
};

export function resolveEsTable(year: number): { table: EsYearTable; fallbackUsed: boolean } {
  if (year in ES_TABLES) return { table: ES_TABLES[year], fallbackUsed: false };
  const years = Object.keys(ES_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) => (Math.abs(cur - year) < Math.abs(best - year) ? cur : best));
  return { table: ES_TABLES[nearest], fallbackUsed: true };
}

export function resolveEsComplementoMonthly(table: EsYearTable, age: number): number {
  if (age < 3) return table.complementoInfanciaMonthly.under3;
  if (age <= 5) return table.complementoInfanciaMonthly.age3To5;
  if (age <= 17) return table.complementoInfanciaMonthly.age6To17;
  return 0;
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "Código Civil Art. 142 ff., Tablas orientadoras CGPJ",
  sourceUrl: "https://www.poderjudicial.es/",
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2026-01',
};
