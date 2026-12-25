import type { ChAgeBand } from './types';

export interface AtTaxBracket {
  readonly upperBound: number;
  readonly rate: number;
}

export interface AtGrossNetTable {
  readonly year: number;
  readonly brackets: readonly AtTaxBracket[];
  readonly asvgOngoingRate: number;
  readonly asvgSonderzahlungRate: number;
  readonly hbglMonthly: number;
  readonly geringfuegigkeitMonthly: number;
  readonly szFreibetrag: number;
  readonly szFlatRate: number;
  readonly szFreigrenze: number;
  readonly svsRate: number;
  readonly svsHbglAnnual: number;
  readonly svsUvAnnual: number;
  readonly grundfreibetragRate: number;
  readonly grundfreibetragCapProfit: number;
  readonly vabAnnual: number;
  readonly avab: {
    readonly oneChild: number;
    readonly twoChildren: number;
    readonly extraChild: number;
  };
  readonly familienbonusUnder18: number;
  readonly familienbonus18Plus: number;
  readonly unterhaltsabsetzbetragMonthly: readonly [number, number, number];
}

export const AT_GROSS_NET_TABLES: Readonly<Record<number, AtGrossNetTable>> = {
  2025: {
    year: 2025,
    brackets: [
      { upperBound: 13308, rate: 0 },
      { upperBound: 21617, rate: 0.2 },
      { upperBound: 35836, rate: 0.3 },
      { upperBound: 69166, rate: 0.4 },
      { upperBound: 103072, rate: 0.48 },
      { upperBound: 1000000, rate: 0.5 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.55 },
    ],
    asvgOngoingRate: 0.1807,
    asvgSonderzahlungRate: 0.1707,
    hbglMonthly: 6450,
    geringfuegigkeitMonthly: 551.1,
    szFreibetrag: 620,
    szFlatRate: 0.06,
    szFreigrenze: 2570,
    svsRate: 0.2683,
    svsHbglAnnual: 90300,
    svsUvAnnual: 155.4,
    grundfreibetragRate: 0.15,
    grundfreibetragCapProfit: 33000,
    vabAnnual: 487,
    avab: { oneChild: 601, twoChildren: 813, extraChild: 268 },
    familienbonusUnder18: 2000.16,
    familienbonus18Plus: 700.08,
    unterhaltsabsetzbetragMonthly: [38, 56, 75],
  },
  2026: {
    year: 2026,
    brackets: [
      { upperBound: 13539, rate: 0 },
      { upperBound: 21992, rate: 0.2 },
      { upperBound: 36458, rate: 0.3 },
      { upperBound: 70365, rate: 0.4 },
      { upperBound: 104859, rate: 0.48 },
      { upperBound: 1000000, rate: 0.5 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.55 },
    ],
    asvgOngoingRate: 0.1807,
    asvgSonderzahlungRate: 0.1707,
    hbglMonthly: 6930,
    geringfuegigkeitMonthly: 551.1,
    szFreibetrag: 620,
    szFlatRate: 0.06,
    szFreigrenze: 2615,
    svsRate: 0.2683,
    svsHbglAnnual: 97020,
    svsUvAnnual: 155.4,
    grundfreibetragRate: 0.15,
    grundfreibetragCapProfit: 33000,
    vabAnnual: 496,
    avab: { oneChild: 612, twoChildren: 828, extraChild: 273 },
    familienbonusUnder18: 2000.16,
    familienbonus18Plus: 700.08,
    unterhaltsabsetzbetragMonthly: [38, 56, 75],
  },
};

export interface DeGrossNetTable {
  readonly year: number;
  readonly estg: {
    readonly gfb: number;
    readonly z1Max: number;
    readonly z2Max: number;
    readonly z3Max: number;
    readonly z1A: number;
    readonly z1B: number;
    readonly z2A: number;
    readonly z2B: number;
    readonly z2C: number;
    readonly z3Sub: number;
    readonly z4Sub: number;
  };
  readonly bbgKvPvAnnual: number;
  readonly bbgRvAvAnnual: number;
  readonly rvEmployeeRate: number;
  readonly avEmployeeRate: number;
  readonly kvEmployeeBaseRate: number;
  readonly defaultKvZusatzbeitragPct: number;
  readonly pvEmployeeBaseRate: number;
  readonly pvEmployeeSaxonyRate: number;
  readonly pvChildlessSurcharge: number;
  readonly pvExtraChildDiscount: number;
  readonly arbeitnehmerPauschbetrag: number;
  readonly entlastungsbetragBase: number;
  readonly entlastungsbetragExtraChild: number;
  readonly soliRate: number;
  readonly soliGleitzoneRate: number;
  readonly soliFreigrenze: number;
  readonly workExpensesRate: number;
  readonly workExpensesMinAnnual: number;
  readonly workExpensesMaxAnnual: number;
}

export const DE_GROSS_NET_TABLES: Readonly<Record<number, DeGrossNetTable>> = {
  2025: {
    year: 2025,
    estg: {
      gfb: 12096,
      z1Max: 17443,
      z2Max: 68480,
      z3Max: 277825,
      z1A: 932.3,
      z1B: 1400,
      z2A: 176.64,
      z2B: 2397,
      z2C: 1015.13,
      z3Sub: 10911.92,
      z4Sub: 19246.67,
    },
    bbgKvPvAnnual: 66150,
    bbgRvAvAnnual: 96600,
    rvEmployeeRate: 0.093,
    avEmployeeRate: 0.013,
    kvEmployeeBaseRate: 0.073,
    defaultKvZusatzbeitragPct: 2.5,
    pvEmployeeBaseRate: 0.018,
    pvEmployeeSaxonyRate: 0.023,
    pvChildlessSurcharge: 0.006,
    pvExtraChildDiscount: 0.0025,
    arbeitnehmerPauschbetrag: 1230,
    entlastungsbetragBase: 4260,
    entlastungsbetragExtraChild: 240,
    soliRate: 0.055,
    soliGleitzoneRate: 0.119,
    soliFreigrenze: 19950,
    workExpensesRate: 0.05,
    workExpensesMinAnnual: 600,
    workExpensesMaxAnnual: 1800,
  },
  2026: {
    year: 2026,
    estg: {
      gfb: 12348,
      z1Max: 17799,
      z2Max: 69878,
      z3Max: 277825,
      z1A: 914.51,
      z1B: 1400,
      z2A: 173.1,
      z2B: 2397,
      z2C: 1034.87,
      z3Sub: 11135.63,
      z4Sub: 19470.38,
    },
    bbgKvPvAnnual: 69750,
    bbgRvAvAnnual: 101400,
    rvEmployeeRate: 0.093,
    avEmployeeRate: 0.013,
    kvEmployeeBaseRate: 0.073,
    defaultKvZusatzbeitragPct: 2.7,
    pvEmployeeBaseRate: 0.018,
    pvEmployeeSaxonyRate: 0.023,
    pvChildlessSurcharge: 0.006,
    pvExtraChildDiscount: 0.0025,
    arbeitnehmerPauschbetrag: 1230,
    entlastungsbetragBase: 4260,
    entlastungsbetragExtraChild: 240,
    soliRate: 0.055,
    soliGleitzoneRate: 0.119,
    soliFreigrenze: 20350,
    workExpensesRate: 0.05,
    workExpensesMinAnnual: 600,
    workExpensesMaxAnnual: 1800,
  },
};

export interface ChGrossNetTable {
  readonly year: number;
  readonly ahvEmployeeRate: number;
  readonly alvEmployeeRate: number;
  readonly alvMaxAnnual: number;
  readonly bvgEntryThreshold: number;
  readonly bvgCoordinationDeduction: number;
  readonly bvgMaxSalary: number;
  readonly bvgMinCoordinated: number;
  readonly bvgMaxCoordinated: number;
  readonly bvgRiskRate: number;
  readonly bvgAgeRates: Readonly<Record<ChAgeBand, number>>;
  readonly selfEmployedMinThreshold: number;
  readonly selfEmployedMinContribution: number;
  readonly selfEmployedMaxThreshold: number;
  readonly selfEmployedFullRate: number;
  readonly selfEmployedScaleStartRate: number;
  readonly selfEmployedScaleEndRate: number;
  readonly pillar3aCapWithBvg: number;
  readonly pillar3aCapWithoutBvg: number;
  readonly pillar3aRateWithoutBvg: number;
  readonly childTaxDeductionDefault: number;
}

const CH_BASE_TABLE = {
  ahvEmployeeRate: 0.053,
  alvEmployeeRate: 0.011,
  alvMaxAnnual: 148200,
  bvgEntryThreshold: 22680,
  bvgCoordinationDeduction: 26460,
  bvgMaxSalary: 90720,
  bvgMinCoordinated: 3780,
  bvgMaxCoordinated: 64260,
  bvgRiskRate: 0.01,
  bvgAgeRates: {
    under_25: 0,
    '25_34': 0.035,
    '35_44': 0.05,
    '45_54': 0.075,
    '55_65': 0.09,
  },
  selfEmployedMinThreshold: 10100,
  selfEmployedMinContribution: 530,
  selfEmployedMaxThreshold: 60500,
  selfEmployedFullRate: 0.1,
  selfEmployedScaleStartRate: 0.05371,
  selfEmployedScaleEndRate: 0.09321,
  pillar3aCapWithBvg: 7258,
  pillar3aCapWithoutBvg: 36288,
  pillar3aRateWithoutBvg: 0.2,
  childTaxDeductionDefault: 6700,
} as const;

export const CH_GROSS_NET_TABLES: Readonly<Record<number, ChGrossNetTable>> = {
  2025: { year: 2025, ...CH_BASE_TABLE },
  2026: { year: 2026, ...CH_BASE_TABLE },
};

function resolveNearestTable<T>(
  tables: Readonly<Record<number, T>>,
  year: number,
): { table: T; fallbackUsed: boolean } {
  if (year in tables) {
    return { table: tables[year], fallbackUsed: false };
  }
  const years = Object.keys(tables).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: tables[nearest], fallbackUsed: true };
}

export function resolveAtGrossNetTable(year: number): {
  table: AtGrossNetTable;
  fallbackUsed: boolean;
} {
  return resolveNearestTable(AT_GROSS_NET_TABLES, year);
}

export function resolveDeGrossNetTable(year: number): {
  table: DeGrossNetTable;
  fallbackUsed: boolean;
} {
  return resolveNearestTable(DE_GROSS_NET_TABLES, year);
}

export function resolveChGrossNetTable(year: number): {
  table: ChGrossNetTable;
  fallbackUsed: boolean;
} {
  return resolveNearestTable(CH_GROSS_NET_TABLES, year);
}

/**
 * Smooth indicative progressive effective tax rate (%) for Switzerland,
 * lightly shifted for 14 cantons (ZG, LU, ZH, AG, TG, SG, BL, TI, VS, FR, BE, BS, VD, GE).
 */
const CH_TAX_REGION_FACTORS: Readonly<Record<string, number>> = {
  'CH-ZG': 0.62,
  'CH-LU': 0.85,
  'CH-ZH': 0.92,
  'CH-AG': 0.95,
  'CH-TG': 0.95,
  'CH-SG': 0.95,
  'CH-BL': 1.02,
  'CH-TI': 1.02,
  'CH-VS': 1.05,
  'CH-FR': 1.05,
  'CH-BE': 1.08,
  'CH-BS': 1.08,
  'CH-VD': 1.12,
  'CH-GE': 1.15,
};

export function estimateChEffectiveTaxRatePct(
  taxableAnnual: number,
  localRegion?: string,
): number {
  if (taxableAnnual <= 20000) return 0;
  const normalized = Math.min(1, Math.max(0, (taxableAnnual - 20000) / 180000));
  const curve = 3 + 22 * Math.pow(normalized, 0.72);
  const region = localRegion?.trim().toUpperCase() ?? '';
  const regionFactor = CH_TAX_REGION_FACTORS[region] ?? 1.0;
  return Math.min(34, Math.max(0, Math.round(curve * regionFactor * 10) / 10));
}
