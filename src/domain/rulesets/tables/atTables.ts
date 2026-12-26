import type { TableSourceMeta } from '../tableMeta';
export type AtAgeTier = '0-5' | '6-9' | '10-14' | '15+';
export type AtRegelbedarfTier = '0-5' | '6-9' | '10-14' | '15-19' | '20+';

export interface AtYearTable {
  year: number;
  regelbedarfMonthly: Readonly<Record<AtRegelbedarfTier, number>>;
  existenzminimumMonthlyInfo: number;
  unterhaltsabsetzbetragMonthlyInfo: readonly [number, number, number];
  familienbonusPlusAnnual: {
    under18: number;
    age18Plus: number;
  };
  familienbeihilfeMonthly: {
    '0-2': number;
    '3-9': number;
    '10-18': number;
    '19+': number;
  };
  geschwisterStaffelMonthly: readonly [number, number, number, number, number, number, number];
  kinderabsetzbetragMonthly: number;
  schulstartgeldAnnual: number;
  extendedContactThresholdCare: number;
  extendedContactStepPerDay: number;
  extendedContactMaxReduction: number;
  spousalSingleEarnerRate: number;
  spousalDualEarnerCombinedRate: number;
}

export const AT_BASE_PCT: Readonly<Record<AtAgeTier, number>> = {
  '0-5': 16,
  '6-9': 18,
  '10-14': 20,
  '15+': 22,
};

export const AT_LUXUSGRENZE_MULTIPLIER: Readonly<Record<AtAgeTier, number>> = {
  '0-5': 2.0,
  '6-9': 2.0,
  '10-14': 2.5,
  '15+': 2.5,
};

export const AT_TABLES: Readonly<Record<number, AtYearTable>> = {
  2025: {
    year: 2025,
    regelbedarfMonthly: {
      '0-5': 350,
      '6-9': 440,
      '10-14': 540,
      '15-19': 670,
      '20+': 770,
    },
    existenzminimumMonthlyInfo: 1274,
    unterhaltsabsetzbetragMonthlyInfo: [38, 56, 75],
    familienbonusPlusAnnual: {
      under18: 2000.16,
      age18Plus: 700.08,
    },
    familienbeihilfeMonthly: {
      '0-2': 138.4,
      '3-9': 148.0,
      '10-18': 171.8,
      '19+': 200.4,
    },
    geschwisterStaffelMonthly: [0, 8.6, 21.1, 32.1, 38.9, 43.4, 63.1],
    kinderabsetzbetragMonthly: 70.9,
    schulstartgeldAnnual: 121.4,
    extendedContactThresholdCare: 0.15,
    extendedContactStepPerDay: 0.1,
    extendedContactMaxReduction: 0.35,
    spousalSingleEarnerRate: 0.33,
    spousalDualEarnerCombinedRate: 0.4,
  },
  2026: {
    year: 2026,
    regelbedarfMonthly: {
      '0-5': 360,
      '6-9': 460,
      '10-14': 560,
      '15-19': 700,
      '20+': 800,
    },
    existenzminimumMonthlyInfo: 1300,
    unterhaltsabsetzbetragMonthlyInfo: [38, 56, 75],
    familienbonusPlusAnnual: {
      under18: 2000.16,
      age18Plus: 700.08,
    },
    familienbeihilfeMonthly: {
      '0-2': 138.4,
      '3-9': 148.0,
      '10-18': 171.8,
      '19+': 200.4,
    },
    geschwisterStaffelMonthly: [0, 8.6, 21.1, 32.1, 38.9, 43.4, 63.1],
    kinderabsetzbetragMonthly: 70.9,
    schulstartgeldAnnual: 121.4,
    extendedContactThresholdCare: 0.15,
    extendedContactStepPerDay: 0.1,
    extendedContactMaxReduction: 0.35,
    spousalSingleEarnerRate: 0.33,
    spousalDualEarnerCombinedRate: 0.4,
  },
  2027: {
    year: 2027,
    regelbedarfMonthly: {
      '0-5': 370,
      '6-9': 470,
      '10-14': 580,
      '15-19': 720,
      '20+': 830,
    },
    existenzminimumMonthlyInfo: 1351,
    unterhaltsabsetzbetragMonthlyInfo: [39, 58, 77],
    familienbonusPlusAnnual: {
      under18: 2000.16,
      age18Plus: 700.08,
    },
    familienbeihilfeMonthly: {
      '0-2': 138.4,
      '3-9': 148.0,
      '10-18': 171.8,
      '19+': 200.4,
    },
    geschwisterStaffelMonthly: [0, 8.6, 21.1, 32.1, 38.9, 43.4, 63.1],
    kinderabsetzbetragMonthly: 70.9,
    schulstartgeldAnnual: 121.4,
    extendedContactThresholdCare: 0.15,
    extendedContactStepPerDay: 0.1,
    extendedContactMaxReduction: 0.35,
    spousalSingleEarnerRate: 0.33,
    spousalDualEarnerCombinedRate: 0.4,
  },
};

export function resolveAtTable(year: number): { table: AtYearTable; fallbackUsed: boolean } {
  if (year in AT_TABLES) {
    return { table: AT_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(AT_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: AT_TABLES[nearest], fallbackUsed: true };
}

export function classifyAtAgeTier(age: number): AtAgeTier {
  if (age <= 5) return '0-5';
  if (age <= 9) return '6-9';
  if (age <= 14) return '10-14';
  return '15+';
}

export function classifyAtRegelbedarfTier(age: number): AtRegelbedarfTier {
  if (age <= 5) return '0-5';
  if (age <= 9) return '6-9';
  if (age <= 14) return '10-14';
  if (age <= 19) return '15-19';
  return '20+';
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "ABGB § 231 / OGH Prozentmethode, FLAG, EStG",
  sourceUrl: "https://www.ris.bka.gv.at/",
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2027-01',
};
