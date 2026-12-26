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

// ---- UK (GBP) ----
export interface UkGrossNetTable {
  readonly year: number;
  readonly personalAllowance: number;
  readonly taperStart: number;
  readonly basicUpper: number;
  readonly higherUpper: number;
  readonly basicRate: number;
  readonly higherRate: number;
  readonly additionalRate: number;
  readonly niPrimaryThreshold: number;
  readonly niUpperEarningsLimit: number;
  readonly niClass1MainRate: number;
  readonly niClass1UpperRate: number;
  readonly niClass4MainRate: number;
  readonly niClass4UpperRate: number;
}

const UK_BASE_GN: Omit<UkGrossNetTable, 'year'> = {
  personalAllowance: 12570,
  taperStart: 100000,
  basicUpper: 50270,
  higherUpper: 125140,
  basicRate: 0.2,
  higherRate: 0.4,
  additionalRate: 0.45,
  niPrimaryThreshold: 12570,
  niUpperEarningsLimit: 50270,
  niClass1MainRate: 0.08,
  niClass1UpperRate: 0.02,
  niClass4MainRate: 0.06,
  niClass4UpperRate: 0.02,
};

export const UK_GROSS_NET_TABLES: Readonly<Record<number, UkGrossNetTable>> = {
  2025: { year: 2025, ...UK_BASE_GN },
  2026: { year: 2026, ...UK_BASE_GN },
};

export function resolveUkGrossNetTable(year: number) {
  return resolveNearestTable(UK_GROSS_NET_TABLES, year);
}

// ---- US (USD) ----
export interface UsTaxBracket {
  readonly upperBound: number;
  readonly rate: number;
}

export interface UsGrossNetTable {
  readonly year: number;
  readonly stdDeductionSingle: number;
  readonly stdDeductionHoh: number;
  readonly singleBrackets: readonly UsTaxBracket[];
  readonly hohBrackets: readonly UsTaxBracket[];
  readonly ssWageBase: number;
  readonly ssEmployeeRate: number;
  readonly medicareEmployeeRate: number;
  readonly additionalMedicareThreshold: number;
  readonly additionalMedicareRate: number;
  readonly seEffectiveRate: number;
  readonly seDeductionFactor: number;
}

export const US_GROSS_NET_TABLES: Readonly<Record<number, UsGrossNetTable>> = {
  2025: {
    year: 2025,
    stdDeductionSingle: 15000,
    stdDeductionHoh: 22500,
    singleBrackets: [
      { upperBound: 11925, rate: 0.1 },
      { upperBound: 48475, rate: 0.12 },
      { upperBound: 103350, rate: 0.22 },
      { upperBound: 197300, rate: 0.24 },
      { upperBound: 250525, rate: 0.32 },
      { upperBound: 626350, rate: 0.35 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.37 },
    ],
    hohBrackets: [
      { upperBound: 17000, rate: 0.1 },
      { upperBound: 64850, rate: 0.12 },
      { upperBound: 103350, rate: 0.22 },
      { upperBound: 197300, rate: 0.24 },
      { upperBound: 250500, rate: 0.32 },
      { upperBound: 626350, rate: 0.35 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.37 },
    ],
    ssWageBase: 176100,
    ssEmployeeRate: 0.062,
    medicareEmployeeRate: 0.0145,
    additionalMedicareThreshold: 200000,
    additionalMedicareRate: 0.009,
    seEffectiveRate: 0.1413,
    seDeductionFactor: 0.5,
  },
  2026: {
    year: 2026,
    stdDeductionSingle: 15750,
    stdDeductionHoh: 23625,
    singleBrackets: [
      { upperBound: 12400, rate: 0.1 },
      { upperBound: 50400, rate: 0.12 },
      { upperBound: 105700, rate: 0.22 },
      { upperBound: 201775, rate: 0.24 },
      { upperBound: 256225, rate: 0.32 },
      { upperBound: 640600, rate: 0.35 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.37 },
    ],
    hohBrackets: [
      { upperBound: 17700, rate: 0.1 },
      { upperBound: 67450, rate: 0.12 },
      { upperBound: 105700, rate: 0.22 },
      { upperBound: 201775, rate: 0.24 },
      { upperBound: 256200, rate: 0.32 },
      { upperBound: 640600, rate: 0.35 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.37 },
    ],
    ssWageBase: 184500,
    ssEmployeeRate: 0.062,
    medicareEmployeeRate: 0.0145,
    additionalMedicareThreshold: 200000,
    additionalMedicareRate: 0.009,
    seEffectiveRate: 0.1413,
    seDeductionFactor: 0.5,
  },
};

export function resolveUsGrossNetTable(year: number) {
  return resolveNearestTable(US_GROSS_NET_TABLES, year);
}

// ---- FR (EUR) ----
export interface FrGrossNetTable {
  readonly year: number;
  readonly cotisationsSalarieRate: number;
  readonly cotisationsIndependantRate: number;
  readonly abattementSalarieRate: number;
  readonly abattementSalarieCap: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
  readonly maxAdvantagePerHalfPart: number;
}

export const FR_GROSS_NET_TABLES: Readonly<Record<number, FrGrossNetTable>> = {
  2025: {
    year: 2025,
    cotisationsSalarieRate: 0.22,
    cotisationsIndependantRate: 0.3,
    abattementSalarieRate: 0.1,
    abattementSalarieCap: 14426,
    brackets: [
      { upperBound: 11497, rate: 0 },
      { upperBound: 29315, rate: 0.11 },
      { upperBound: 83823, rate: 0.3 },
      { upperBound: 180294, rate: 0.41 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.45 },
    ],
    maxAdvantagePerHalfPart: 1791,
  },
  2026: {
    year: 2026,
    cotisationsSalarieRate: 0.22,
    cotisationsIndependantRate: 0.3,
    abattementSalarieRate: 0.1,
    abattementSalarieCap: 14714,
    brackets: [
      { upperBound: 11727, rate: 0 },
      { upperBound: 29901, rate: 0.11 },
      { upperBound: 85499, rate: 0.3 },
      { upperBound: 183900, rate: 0.41 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.45 },
    ],
    maxAdvantagePerHalfPart: 1827,
  },
};

export function resolveFrGrossNetTable(year: number) {
  return resolveNearestTable(FR_GROSS_NET_TABLES, year);
}

// ---- NL (EUR) ----
export interface NlGrossNetTable {
  readonly year: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
  readonly ahkMax: number;
  readonly ahkPhaseOutStart: number;
  readonly ahkPhaseOutRate: number;
  readonly akMax: number;
  readonly akPhaseOutStart: number;
  readonly akPhaseOutRate: number;
  readonly zelfstandigenaftrek: number;
  readonly mkbWinstvrijstellingRate: number;
}

export const NL_GROSS_NET_TABLES: Readonly<Record<number, NlGrossNetTable>> = {
  2025: {
    year: 2025,
    brackets: [
      { upperBound: 38441, rate: 0.3582 },
      { upperBound: 76817, rate: 0.3748 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.495 },
    ],
    ahkMax: 3068,
    ahkPhaseOutStart: 28406,
    ahkPhaseOutRate: 0.06337,
    akMax: 5599,
    akPhaseOutStart: 43071,
    akPhaseOutRate: 0.0651,
    zelfstandigenaftrek: 2470,
    mkbWinstvrijstellingRate: 0.127,
  },
  2026: {
    year: 2026,
    brackets: [
      { upperBound: 38883, rate: 0.3582 },
      { upperBound: 78426, rate: 0.3748 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.495 },
    ],
    ahkMax: 3115,
    ahkPhaseOutStart: 29000,
    ahkPhaseOutRate: 0.06337,
    akMax: 5685,
    akPhaseOutStart: 43900,
    akPhaseOutRate: 0.0651,
    zelfstandigenaftrek: 1200,
    mkbWinstvrijstellingRate: 0.127,
  },
};

export function resolveNlGrossNetTable(year: number) {
  return resolveNearestTable(NL_GROSS_NET_TABLES, year);
}

// ---- CA (CAD) ----
export interface CaGrossNetTable {
  readonly year: number;
  readonly basicPersonalAmount: number;
  readonly federalBrackets: readonly { readonly upperBound: number; readonly rate: number }[];
  readonly cppBasicExemption: number;
  readonly cppYmpe: number;
  readonly cppEmployeeRate: number;
  readonly eiMaxInsurable: number;
  readonly eiEmployeeRate: number;
}

export const CA_GROSS_NET_TABLES: Readonly<Record<number, CaGrossNetTable>> = {
  2025: {
    year: 2025,
    basicPersonalAmount: 16129,
    federalBrackets: [
      { upperBound: 57375, rate: 0.15 },
      { upperBound: 114750, rate: 0.205 },
      { upperBound: 177882, rate: 0.26 },
      { upperBound: 253414, rate: 0.29 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.33 },
    ],
    cppBasicExemption: 3500,
    cppYmpe: 71300,
    cppEmployeeRate: 0.0595,
    eiMaxInsurable: 65700,
    eiEmployeeRate: 0.0164,
  },
  2026: {
    year: 2026,
    basicPersonalAmount: 16452,
    federalBrackets: [
      { upperBound: 58523, rate: 0.15 },
      { upperBound: 117045, rate: 0.205 },
      { upperBound: 181440, rate: 0.26 },
      { upperBound: 258482, rate: 0.29 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.33 },
    ],
    cppBasicExemption: 3500,
    cppYmpe: 74600,
    cppEmployeeRate: 0.0595,
    eiMaxInsurable: 68500,
    eiEmployeeRate: 0.0164,
  },
};

export function resolveCaGrossNetTable(year: number) {
  return resolveNearestTable(CA_GROSS_NET_TABLES, year);
}

// ---- AU (AUD) ----
export interface AuGrossNetTable {
  readonly year: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
  readonly litoMax: number;
  readonly litoPhase1Start: number;
  readonly litoPhase1Rate: number;
  readonly litoPhase2Start: number;
  readonly litoPhase2Rate: number;
  readonly medicareThreshold: number;
  readonly medicareRate: number;
}

export const AU_GROSS_NET_TABLES: Readonly<Record<number, AuGrossNetTable>> = {
  2025: {
    year: 2025,
    brackets: [
      { upperBound: 18200, rate: 0 },
      { upperBound: 45000, rate: 0.16 },
      { upperBound: 135000, rate: 0.3 },
      { upperBound: 190000, rate: 0.37 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.45 },
    ],
    litoMax: 700,
    litoPhase1Start: 37500,
    litoPhase1Rate: 0.05,
    litoPhase2Start: 45000,
    litoPhase2Rate: 0.015,
    medicareThreshold: 27222,
    medicareRate: 0.02,
  },
  2026: {
    year: 2026,
    brackets: [
      { upperBound: 18200, rate: 0 },
      { upperBound: 45000, rate: 0.16 },
      { upperBound: 135000, rate: 0.3 },
      { upperBound: 190000, rate: 0.37 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.45 },
    ],
    litoMax: 700,
    litoPhase1Start: 37500,
    litoPhase1Rate: 0.05,
    litoPhase2Start: 45000,
    litoPhase2Rate: 0.015,
    medicareThreshold: 28000,
    medicareRate: 0.02,
  },
};

export function resolveAuGrossNetTable(year: number) {
  return resolveNearestTable(AU_GROSS_NET_TABLES, year);
}

// ---- ES (EUR) ----
export interface EsGrossNetTable {
  readonly year: number;
  readonly employeeSsRate: number;
  readonly ssCapAnnual: number;
  readonly autonomoFlatAnnual: number;
  readonly minimoPersonal: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
}

export const ES_GROSS_NET_TABLES: Readonly<Record<number, EsGrossNetTable>> = {
  2025: {
    year: 2025,
    employeeSsRate: 0.0647,
    ssCapAnnual: 58914,
    autonomoFlatAnnual: 4200,
    minimoPersonal: 5550,
    brackets: [
      { upperBound: 12450, rate: 0.19 },
      { upperBound: 20200, rate: 0.24 },
      { upperBound: 35200, rate: 0.3 },
      { upperBound: 60000, rate: 0.37 },
      { upperBound: 300000, rate: 0.45 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.47 },
    ],
  },
  2026: {
    year: 2026,
    employeeSsRate: 0.0647,
    ssCapAnnual: 60500,
    autonomoFlatAnnual: 4400,
    minimoPersonal: 5550,
    brackets: [
      { upperBound: 12450, rate: 0.19 },
      { upperBound: 20200, rate: 0.24 },
      { upperBound: 35200, rate: 0.3 },
      { upperBound: 60000, rate: 0.37 },
      { upperBound: 300000, rate: 0.45 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.47 },
    ],
  },
};

export function resolveEsGrossNetTable(year: number) {
  return resolveNearestTable(ES_GROSS_NET_TABLES, year);
}

// ---- DK (DKK) ----
export interface DkGrossNetTable {
  readonly year: number;
  readonly amBidragRate: number;
  readonly personfradrag: number;
  readonly baseAndMunicipalRate: number;
  readonly topskatThreshold: number;
  readonly topskatRate: number;
}

export const DK_GROSS_NET_TABLES: Readonly<Record<number, DkGrossNetTable>> = {
  2025: {
    year: 2025,
    amBidragRate: 0.08,
    personfradrag: 51600,
    baseAndMunicipalRate: 0.372,
    topskatThreshold: 611800,
    topskatRate: 0.15,
  },
  2026: {
    year: 2026,
    amBidragRate: 0.08,
    personfradrag: 53000,
    baseAndMunicipalRate: 0.372,
    topskatThreshold: 641200,
    topskatRate: 0.15,
  },
};

export function resolveDkGrossNetTable(year: number) {
  return resolveNearestTable(DK_GROSS_NET_TABLES, year);
}

// ---- SE (SEK) ----
export interface SeGrossNetTable {
  readonly year: number;
  readonly grundavdrag: number;
  readonly municipalRate: number;
  readonly stateThreshold: number;
  readonly stateRate: number;
  readonly jobbskatteavdragMax: number;
}

export const SE_GROSS_NET_TABLES: Readonly<Record<number, SeGrossNetTable>> = {
  2025: {
    year: 2025,
    grundavdrag: 24000,
    municipalRate: 0.324,
    stateThreshold: 625800,
    stateRate: 0.2,
    jobbskatteavdragMax: 38000,
  },
  2026: {
    year: 2026,
    grundavdrag: 24500,
    municipalRate: 0.324,
    stateThreshold: 643100,
    stateRate: 0.2,
    jobbskatteavdragMax: 38500,
  },
};

export function resolveSeGrossNetTable(year: number) {
  return resolveNearestTable(SE_GROSS_NET_TABLES, year);
}

// ---- NO (NOK) ----
export interface NoGrossNetTable {
  readonly year: number;
  readonly trygdeavgiftEmployedRate: number;
  readonly trygdeavgiftSeRate: number;
  readonly minstefradragRate: number;
  readonly minstefradragCap: number;
  readonly personfradrag: number;
  readonly baseTaxRate: number;
  readonly trinnskatt: readonly { readonly threshold: number; readonly rate: number }[];
}

export const NO_GROSS_NET_TABLES: Readonly<Record<number, NoGrossNetTable>> = {
  2025: {
    year: 2025,
    trygdeavgiftEmployedRate: 0.077,
    trygdeavgiftSeRate: 0.109,
    minstefradragRate: 0.46,
    minstefradragCap: 92000,
    personfradrag: 108550,
    baseTaxRate: 0.22,
    trinnskatt: [
      { threshold: 217400, rate: 0.017 },
      { threshold: 306050, rate: 0.04 },
      { threshold: 697150, rate: 0.137 },
      { threshold: 942400, rate: 0.167 },
      { threshold: 1410750, rate: 0.177 },
    ],
  },
  2026: {
    year: 2026,
    trygdeavgiftEmployedRate: 0.077,
    trygdeavgiftSeRate: 0.109,
    minstefradragRate: 0.46,
    minstefradragCap: 95000,
    personfradrag: 112000,
    baseTaxRate: 0.22,
    trinnskatt: [
      { threshold: 224000, rate: 0.017 },
      { threshold: 315000, rate: 0.04 },
      { threshold: 718000, rate: 0.137 },
      { threshold: 970000, rate: 0.167 },
      { threshold: 1450000, rate: 0.177 },
    ],
  },
};

export function resolveNoGrossNetTable(year: number) {
  return resolveNearestTable(NO_GROSS_NET_TABLES, year);
}

// ---- FI (EUR) ----
export interface FiGrossNetTable {
  readonly year: number;
  readonly employeePensionUiRate: number;
  readonly municipalRate: number;
  readonly stateBrackets: readonly { readonly upperBound: number; readonly rate: number }[];
  readonly workIncomeCreditMax: number;
}

export const FI_GROSS_NET_TABLES: Readonly<Record<number, FiGrossNetTable>> = {
  2025: {
    year: 2025,
    employeePensionUiRate: 0.0795,
    municipalRate: 0.075,
    stateBrackets: [
      { upperBound: 21200, rate: 0.1264 },
      { upperBound: 31500, rate: 0.19 },
      { upperBound: 52100, rate: 0.3025 },
      { upperBound: 88200, rate: 0.34 },
      { upperBound: 150000, rate: 0.4175 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.44 },
    ],
    workIncomeCreditMax: 3225,
  },
  2026: {
    year: 2026,
    employeePensionUiRate: 0.0795,
    municipalRate: 0.075,
    stateBrackets: [
      { upperBound: 21800, rate: 0.1264 },
      { upperBound: 32400, rate: 0.19 },
      { upperBound: 53600, rate: 0.3025 },
      { upperBound: 90700, rate: 0.34 },
      { upperBound: 154500, rate: 0.4175 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.44 },
    ],
    workIncomeCreditMax: 3225,
  },
};

export function resolveFiGrossNetTable(year: number) {
  return resolveNearestTable(FI_GROSS_NET_TABLES, year);
}

// ---- BE (EUR) ----
export interface BeGrossNetTable {
  readonly year: number;
  readonly rszEmployedRate: number;
  readonly seRate: number;
  readonly seCap: number;
  readonly taxFreeAllowance: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
  readonly municipalSurtaxRate: number;
}

export const BE_GROSS_NET_TABLES: Readonly<Record<number, BeGrossNetTable>> = {
  2025: {
    year: 2025,
    rszEmployedRate: 0.1307,
    seRate: 0.205,
    seCap: 108238,
    taxFreeAllowance: 10570,
    brackets: [
      { upperBound: 15820, rate: 0.25 },
      { upperBound: 27920, rate: 0.4 },
      { upperBound: 48320, rate: 0.45 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.5 },
    ],
    municipalSurtaxRate: 0.07,
  },
  2026: {
    year: 2026,
    rszEmployedRate: 0.1307,
    seRate: 0.205,
    seCap: 111500,
    taxFreeAllowance: 10910,
    brackets: [
      { upperBound: 16320, rate: 0.25 },
      { upperBound: 28800, rate: 0.4 },
      { upperBound: 49840, rate: 0.45 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.5 },
    ],
    municipalSurtaxRate: 0.07,
  },
};

export function resolveBeGrossNetTable(year: number) {
  return resolveNearestTable(BE_GROSS_NET_TABLES, year);
}

// ---- IT (EUR) ----
export interface ItGrossNetTable {
  readonly year: number;
  readonly inpsEmployedRate: number;
  readonly inpsEmployedCap: number;
  readonly inpsSeRate: number;
  readonly inpsSeCap: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
  readonly workCreditMax: number;
  readonly addizionaliRate: number;
}

export const IT_GROSS_NET_TABLES: Readonly<Record<number, ItGrossNetTable>> = {
  2025: {
    year: 2025,
    inpsEmployedRate: 0.0919,
    inpsEmployedCap: 119650,
    inpsSeRate: 0.24,
    inpsSeCap: 119650,
    brackets: [
      { upperBound: 28000, rate: 0.23 },
      { upperBound: 50000, rate: 0.35 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.43 },
    ],
    workCreditMax: 1955,
    addizionaliRate: 0.02,
  },
  2026: {
    year: 2026,
    inpsEmployedRate: 0.0919,
    inpsEmployedCap: 122000,
    inpsSeRate: 0.24,
    inpsSeCap: 122000,
    brackets: [
      { upperBound: 28000, rate: 0.23 },
      { upperBound: 50000, rate: 0.35 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.43 },
    ],
    workCreditMax: 1955,
    addizionaliRate: 0.02,
  },
};

export function resolveItGrossNetTable(year: number) {
  return resolveNearestTable(IT_GROSS_NET_TABLES, year);
}

// ---- LU (EUR) ----
export interface LuGrossNetTable {
  readonly year: number;
  readonly ssEmployedRate: number;
  readonly ssCapAnnual: number;
  readonly ssSeRate: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
  readonly solidaritySurchargeRate: number;
}

export const LU_GROSS_NET_TABLES: Readonly<Record<number, LuGrossNetTable>> = {
  2025: {
    year: 2025,
    ssEmployedRate: 0.1245,
    ssCapAnnual: 158268,
    ssSeRate: 0.245,
    brackets: [
      { upperBound: 13230, rate: 0 },
      { upperBound: 15435, rate: 0.08 },
      { upperBound: 24255, rate: 0.16 },
      { upperBound: 37485, rate: 0.26 },
      { upperBound: 52920, rate: 0.34 },
      { upperBound: 110403, rate: 0.39 },
      { upperBound: 165600, rate: 0.4 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.42 },
    ],
    solidaritySurchargeRate: 0.07,
  },
  2026: {
    year: 2026,
    ssEmployedRate: 0.1245,
    ssCapAnnual: 162200,
    ssSeRate: 0.245,
    brackets: [
      { upperBound: 13560, rate: 0 },
      { upperBound: 15820, rate: 0.08 },
      { upperBound: 24860, rate: 0.16 },
      { upperBound: 38420, rate: 0.26 },
      { upperBound: 54240, rate: 0.34 },
      { upperBound: 113160, rate: 0.39 },
      { upperBound: 169740, rate: 0.4 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.42 },
    ],
    solidaritySurchargeRate: 0.07,
  },
};

export function resolveLuGrossNetTable(year: number) {
  return resolveNearestTable(LU_GROSS_NET_TABLES, year);
}

// ---- LI (CHF) ----
export interface LiGrossNetTable {
  readonly year: number;
  readonly ahvIvFakAlvRate: number;
  readonly bvgRate: number;
  readonly bvgCoordinationThreshold: number;
  readonly seAhvRate: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
  readonly municipalMultiplier: number;
}

export const LI_GROSS_NET_TABLES: Readonly<Record<number, LiGrossNetTable>> = {
  2025: {
    year: 2025,
    ahvIvFakAlvRate: 0.0535,
    bvgRate: 0.05,
    bvgCoordinationThreshold: 14760,
    seAhvRate: 0.096,
    brackets: [
      { upperBound: 15000, rate: 0 },
      { upperBound: 20000, rate: 0.01 },
      { upperBound: 40000, rate: 0.03 },
      { upperBound: 70000, rate: 0.045 },
      { upperBound: 100000, rate: 0.06 },
      { upperBound: 150000, rate: 0.07 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.08 },
    ],
    municipalMultiplier: 1.5, // total effective = state * (1 + 1.5) ≈ up to 20–22%
  },
  2026: {
    year: 2026,
    ahvIvFakAlvRate: 0.0535,
    bvgRate: 0.05,
    bvgCoordinationThreshold: 15120,
    seAhvRate: 0.096,
    brackets: [
      { upperBound: 15000, rate: 0 },
      { upperBound: 20000, rate: 0.01 },
      { upperBound: 40000, rate: 0.03 },
      { upperBound: 70000, rate: 0.045 },
      { upperBound: 100000, rate: 0.06 },
      { upperBound: 150000, rate: 0.07 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.08 },
    ],
    municipalMultiplier: 1.5,
  },
};

export function resolveLiGrossNetTable(year: number) {
  return resolveNearestTable(LI_GROSS_NET_TABLES, year);
}

// ---- IE (EUR) ----
export interface IeGrossNetTable {
  readonly year: number;
  readonly standardRateBand: number;
  readonly baseRate: number;
  readonly higherRate: number;
  readonly personalAndEmployeeCredits: number;
  readonly prsiRate: number;
  readonly uscExemptThreshold: number;
  readonly uscBrackets: readonly { readonly upperBound: number; readonly rate: number }[];
}

export const IE_GROSS_NET_TABLES: Readonly<Record<number, IeGrossNetTable>> = {
  2025: {
    year: 2025,
    standardRateBand: 44000,
    baseRate: 0.2,
    higherRate: 0.4,
    personalAndEmployeeCredits: 4000,
    prsiRate: 0.041,
    uscExemptThreshold: 13000,
    uscBrackets: [
      { upperBound: 12012, rate: 0.005 },
      { upperBound: 27382, rate: 0.02 },
      { upperBound: 70044, rate: 0.03 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.08 },
    ],
  },
  2026: {
    year: 2026,
    standardRateBand: 45000,
    baseRate: 0.2,
    higherRate: 0.4,
    personalAndEmployeeCredits: 4000,
    prsiRate: 0.042,
    uscExemptThreshold: 13000,
    uscBrackets: [
      { upperBound: 12012, rate: 0.005 },
      { upperBound: 28700, rate: 0.02 },
      { upperBound: 70044, rate: 0.03 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.08 },
    ],
  },
};

export function resolveIeGrossNetTable(year: number) {
  return resolveNearestTable(IE_GROSS_NET_TABLES, year);
}

// ---- NZ (NZD) ----
export interface NzGrossNetTable {
  readonly year: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
  readonly accLevyRate: number;
  readonly accCap: number;
}

export const NZ_GROSS_NET_TABLES: Readonly<Record<number, NzGrossNetTable>> = {
  2025: {
    year: 2025,
    brackets: [
      { upperBound: 15600, rate: 0.105 },
      { upperBound: 53500, rate: 0.175 },
      { upperBound: 78100, rate: 0.3 },
      { upperBound: 180000, rate: 0.33 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.39 },
    ],
    accLevyRate: 0.016,
    accCap: 142283,
  },
  2026: {
    year: 2026,
    brackets: [
      { upperBound: 15600, rate: 0.105 },
      { upperBound: 53500, rate: 0.175 },
      { upperBound: 78100, rate: 0.3 },
      { upperBound: 180000, rate: 0.33 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.39 },
    ],
    accLevyRate: 0.0167,
    accCap: 152790,
  },
};

export function resolveNzGrossNetTable(year: number) {
  return resolveNearestTable(NZ_GROSS_NET_TABLES, year);
}

// ---- MT (EUR) ----
export interface MtGrossNetTable {
  readonly year: number;
  readonly ssEmployedRate: number;
  readonly ssSeRate: number;
  readonly ssCapAnnual: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
}

export const MT_GROSS_NET_TABLES: Readonly<Record<number, MtGrossNetTable>> = {
  2025: {
    year: 2025,
    ssEmployedRate: 0.1,
    ssSeRate: 0.15,
    ssCapAnnual: 28800,
    brackets: [
      { upperBound: 12000, rate: 0 },
      { upperBound: 16000, rate: 0.15 },
      { upperBound: 60000, rate: 0.25 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.35 },
    ],
  },
  2026: {
    year: 2026,
    ssEmployedRate: 0.1,
    ssSeRate: 0.15,
    ssCapAnnual: 29800,
    brackets: [
      { upperBound: 12000, rate: 0 },
      { upperBound: 16000, rate: 0.15 },
      { upperBound: 60000, rate: 0.25 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.35 },
    ],
  },
};

export function resolveMtGrossNetTable(year: number) {
  return resolveNearestTable(MT_GROSS_NET_TABLES, year);
}

// ---- IS (ISK) ----
export interface IsGrossNetTable {
  readonly year: number;
  readonly pensionEmployedRate: number;
  readonly pensionSeRate: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
  readonly personalCredit: number;
}

export const IS_GROSS_NET_TABLES: Readonly<Record<number, IsGrossNetTable>> = {
  2025: {
    year: 2025,
    pensionEmployedRate: 0.04,
    pensionSeRate: 0.12,
    brackets: [
      { upperBound: 5665000, rate: 0.3149 },
      { upperBound: 15900000, rate: 0.3799 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.4629 },
    ],
    personalCredit: 824000,
  },
  2026: {
    year: 2026,
    pensionEmployedRate: 0.04,
    pensionSeRate: 0.12,
    brackets: [
      { upperBound: 5850000, rate: 0.3149 },
      { upperBound: 16400000, rate: 0.3799 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.4629 },
    ],
    personalCredit: 850000,
  },
};

export function resolveIsGrossNetTable(year: number) {
  return resolveNearestTable(IS_GROSS_NET_TABLES, year);
}

// ---- HR (EUR) ----
export interface HrGrossNetTable {
  readonly year: number;
  readonly mioRate: number;
  readonly mioCapAnnual: number;
  readonly personalAllowance: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
}

export const HR_GROSS_NET_TABLES: Readonly<Record<number, HrGrossNetTable>> = {
  2025: {
    year: 2025,
    mioRate: 0.2,
    mioCapAnnual: 110000,
    personalAllowance: 7200,
    brackets: [
      { upperBound: 60000, rate: 0.2 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.3 },
    ],
  },
  2026: {
    year: 2026,
    mioRate: 0.2,
    mioCapAnnual: 115000,
    personalAllowance: 7200,
    brackets: [
      { upperBound: 60000, rate: 0.2 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.3 },
    ],
  },
};

export function resolveHrGrossNetTable(year: number) {
  return resolveNearestTable(HR_GROSS_NET_TABLES, year);
}

// ---- BA (BAM) ----
export interface BaGrossNetTable {
  readonly year: number;
  readonly ssEmployedRate: number;
  readonly ssSeRate: number;
  readonly personalAllowance: number;
  readonly flatTaxRate: number;
}

export const BA_GROSS_NET_TABLES: Readonly<Record<number, BaGrossNetTable>> = {
  2025: {
    year: 2025,
    ssEmployedRate: 0.31,
    ssSeRate: 0.22,
    personalAllowance: 3600,
    flatTaxRate: 0.1,
  },
  2026: {
    year: 2026,
    ssEmployedRate: 0.31,
    ssSeRate: 0.22,
    personalAllowance: 3600,
    flatTaxRate: 0.1,
  },
};

export function resolveBaGrossNetTable(year: number) {
  return resolveNearestTable(BA_GROSS_NET_TABLES, year);
}

// ---- RS (RSD) ----
export interface RsGrossNetTable {
  readonly year: number;
  readonly ssEmployedRate: number;
  readonly ssCapAnnual: number;
  readonly ssSeRate: number;
  readonly nonTaxableAnnual: number;
  readonly payrollTaxRate: number;
  readonly annualSurtaxLowThreshold: number;
  readonly annualSurtaxHighThreshold: number;
}

export const RS_GROSS_NET_TABLES: Readonly<Record<number, RsGrossNetTable>> = {
  2025: {
    year: 2025,
    ssEmployedRate: 0.199,
    ssCapAnnual: 7500000,
    ssSeRate: 0.24,
    nonTaxableAnnual: 341000,
    payrollTaxRate: 0.1,
    annualSurtaxLowThreshold: 4800000,
    annualSurtaxHighThreshold: 9600000,
  },
  2026: {
    year: 2026,
    ssEmployedRate: 0.199,
    ssCapAnnual: 7900000,
    ssSeRate: 0.24,
    nonTaxableAnnual: 360000,
    payrollTaxRate: 0.1,
    annualSurtaxLowThreshold: 5100000,
    annualSurtaxHighThreshold: 10200000,
  },
};

export function resolveRsGrossNetTable(year: number) {
  return resolveNearestTable(RS_GROSS_NET_TABLES, year);
}

// ---- ME (EUR) ----
export interface MeGrossNetTable {
  readonly year: number;
  readonly pioEmployedRate: number;
  readonly pioSeRate: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
}

export const ME_GROSS_NET_TABLES: Readonly<Record<number, MeGrossNetTable>> = {
  2025: {
    year: 2025,
    pioEmployedRate: 0.1,
    pioSeRate: 0.15,
    brackets: [
      { upperBound: 8400, rate: 0 },
      { upperBound: 12000, rate: 0.09 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.15 },
    ],
  },
  2026: {
    year: 2026,
    pioEmployedRate: 0.1,
    pioSeRate: 0.15,
    brackets: [
      { upperBound: 8400, rate: 0 },
      { upperBound: 12000, rate: 0.09 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.15 },
    ],
  },
};

export function resolveMeGrossNetTable(year: number) {
  return resolveNearestTable(ME_GROSS_NET_TABLES, year);
}

// ---- SI (EUR) ----
export interface SiGrossNetTable {
  readonly year: number;
  readonly ssEmployedRate: number;
  readonly ssSeRate: number;
  readonly generalAllowance: number;
  readonly brackets: readonly { readonly upperBound: number; readonly rate: number }[];
}

export const SI_GROSS_NET_TABLES: Readonly<Record<number, SiGrossNetTable>> = {
  2025: {
    year: 2025,
    ssEmployedRate: 0.221,
    ssSeRate: 0.25,
    generalAllowance: 5260,
    brackets: [
      { upperBound: 9210, rate: 0.16 },
      { upperBound: 27089, rate: 0.26 },
      { upperBound: 54178, rate: 0.33 },
      { upperBound: 78016, rate: 0.39 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.5 },
    ],
  },
  2026: {
    year: 2026,
    ssEmployedRate: 0.221,
    ssSeRate: 0.25,
    generalAllowance: 5500,
    brackets: [
      { upperBound: 9600, rate: 0.16 },
      { upperBound: 28200, rate: 0.26 },
      { upperBound: 56400, rate: 0.33 },
      { upperBound: 81200, rate: 0.39 },
      { upperBound: Number.POSITIVE_INFINITY, rate: 0.5 },
    ],
  },
};

export function resolveSiGrossNetTable(year: number) {
  return resolveNearestTable(SI_GROSS_NET_TABLES, year);
}
