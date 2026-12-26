import type { TableSourceMeta } from '../tableMeta';
export type DeAgeTier = '0-5' | '6-11' | '12-17' | '18+';

export interface DeIncomeGroupRow {
  group: number;
  maxNetMonthly: number;
  amountsMonthly: Readonly<Record<DeAgeTier, number>>;
  bedarfskontrollbetragMonthly: number;
}

export interface DeYearTable {
  year: number;
  kindergeldMonthly: number;
  selbstbehaltEmployedMonthly: number;
  selbstbehaltNotEmployedMonthly: number;
  selbstbehaltAngemessenMonthly: number;
  selbstbehaltSpousalMonthly: number;
  groups: readonly DeIncomeGroupRow[];
}

export const DE_TABLES: Readonly<Record<number, DeYearTable>> = {
  2025: {
    year: 2025,
    kindergeldMonthly: 255,
    selbstbehaltEmployedMonthly: 1450,
    selbstbehaltNotEmployedMonthly: 1200,
    selbstbehaltAngemessenMonthly: 1750,
    selbstbehaltSpousalMonthly: 1600,
    groups: [
      { group: 1, maxNetMonthly: 2100, amountsMonthly: { '0-5': 482, '6-11': 554, '12-17': 649, '18+': 693 }, bedarfskontrollbetragMonthly: 1450 },
      { group: 2, maxNetMonthly: 2500, amountsMonthly: { '0-5': 507, '6-11': 582, '12-17': 682, '18+': 728 }, bedarfskontrollbetragMonthly: 1750 },
      { group: 3, maxNetMonthly: 2900, amountsMonthly: { '0-5': 531, '6-11': 610, '12-17': 714, '18+': 763 }, bedarfskontrollbetragMonthly: 1850 },
      { group: 4, maxNetMonthly: 3300, amountsMonthly: { '0-5': 555, '6-11': 638, '12-17': 747, '18+': 797 }, bedarfskontrollbetragMonthly: 1950 },
      { group: 5, maxNetMonthly: 3700, amountsMonthly: { '0-5': 579, '6-11': 665, '12-17': 779, '18+': 832 }, bedarfskontrollbetragMonthly: 2050 },
      { group: 6, maxNetMonthly: 4100, amountsMonthly: { '0-5': 617, '6-11': 710, '12-17': 831, '18+': 888 }, bedarfskontrollbetragMonthly: 2150 },
      { group: 7, maxNetMonthly: 4500, amountsMonthly: { '0-5': 656, '6-11': 754, '12-17': 883, '18+': 943 }, bedarfskontrollbetragMonthly: 2250 },
      { group: 8, maxNetMonthly: 4900, amountsMonthly: { '0-5': 695, '6-11': 798, '12-17': 935, '18+': 998 }, bedarfskontrollbetragMonthly: 2350 },
      { group: 9, maxNetMonthly: 5300, amountsMonthly: { '0-5': 733, '6-11': 843, '12-17': 987, '18+': 1054 }, bedarfskontrollbetragMonthly: 2450 },
      { group: 10, maxNetMonthly: 5700, amountsMonthly: { '0-5': 772, '6-11': 887, '12-17': 1039, '18+': 1109 }, bedarfskontrollbetragMonthly: 2550 },
      { group: 11, maxNetMonthly: 6400, amountsMonthly: { '0-5': 810, '6-11': 931, '12-17': 1091, '18+': 1165 }, bedarfskontrollbetragMonthly: 2850 },
      { group: 12, maxNetMonthly: 7200, amountsMonthly: { '0-5': 849, '6-11': 976, '12-17': 1143, '18+': 1220 }, bedarfskontrollbetragMonthly: 3250 },
      { group: 13, maxNetMonthly: 8200, amountsMonthly: { '0-5': 887, '6-11': 1020, '12-17': 1195, '18+': 1276 }, bedarfskontrollbetragMonthly: 3750 },
      { group: 14, maxNetMonthly: 9700, amountsMonthly: { '0-5': 926, '6-11': 1064, '12-17': 1247, '18+': 1331 }, bedarfskontrollbetragMonthly: 4350 },
      { group: 15, maxNetMonthly: 11200, amountsMonthly: { '0-5': 964, '6-11': 1108, '12-17': 1298, '18+': 1386 }, bedarfskontrollbetragMonthly: 5050 },
    ],
  },
  2026: {
    year: 2026,
    kindergeldMonthly: 259,
    selbstbehaltEmployedMonthly: 1450,
    selbstbehaltNotEmployedMonthly: 1200,
    selbstbehaltAngemessenMonthly: 1750,
    selbstbehaltSpousalMonthly: 1600,
    groups: [
      { group: 1, maxNetMonthly: 2100, amountsMonthly: { '0-5': 486, '6-11': 558, '12-17': 653, '18+': 698 }, bedarfskontrollbetragMonthly: 1450 },
      { group: 2, maxNetMonthly: 2500, amountsMonthly: { '0-5': 511, '6-11': 586, '12-17': 686, '18+': 733 }, bedarfskontrollbetragMonthly: 1750 },
      { group: 3, maxNetMonthly: 2900, amountsMonthly: { '0-5': 535, '6-11': 614, '12-17': 719, '18+': 768 }, bedarfskontrollbetragMonthly: 1850 },
      { group: 4, maxNetMonthly: 3300, amountsMonthly: { '0-5': 559, '6-11': 642, '12-17': 751, '18+': 803 }, bedarfskontrollbetragMonthly: 1950 },
      { group: 5, maxNetMonthly: 3700, amountsMonthly: { '0-5': 584, '6-11': 670, '12-17': 784, '18+': 838 }, bedarfskontrollbetragMonthly: 2050 },
      { group: 6, maxNetMonthly: 4100, amountsMonthly: { '0-5': 623, '6-11': 715, '12-17': 836, '18+': 894 }, bedarfskontrollbetragMonthly: 2150 },
      { group: 7, maxNetMonthly: 4500, amountsMonthly: { '0-5': 661, '6-11': 759, '12-17': 889, '18+': 950 }, bedarfskontrollbetragMonthly: 2250 },
      { group: 8, maxNetMonthly: 4900, amountsMonthly: { '0-5': 700, '6-11': 804, '12-17': 941, '18+': 1006 }, bedarfskontrollbetragMonthly: 2350 },
      { group: 9, maxNetMonthly: 5300, amountsMonthly: { '0-5': 739, '6-11': 849, '12-17': 993, '18+': 1061 }, bedarfskontrollbetragMonthly: 2450 },
      { group: 10, maxNetMonthly: 5700, amountsMonthly: { '0-5': 778, '6-11': 893, '12-17': 1045, '18+': 1117 }, bedarfskontrollbetragMonthly: 2550 },
      { group: 11, maxNetMonthly: 6400, amountsMonthly: { '0-5': 817, '6-11': 938, '12-17': 1098, '18+': 1173 }, bedarfskontrollbetragMonthly: 2850 },
      { group: 12, maxNetMonthly: 7200, amountsMonthly: { '0-5': 856, '6-11': 983, '12-17': 1150, '18+': 1229 }, bedarfskontrollbetragMonthly: 3250 },
      { group: 13, maxNetMonthly: 8200, amountsMonthly: { '0-5': 895, '6-11': 1027, '12-17': 1202, '18+': 1285 }, bedarfskontrollbetragMonthly: 3750 },
      { group: 14, maxNetMonthly: 9700, amountsMonthly: { '0-5': 934, '6-11': 1072, '12-17': 1254, '18+': 1341 }, bedarfskontrollbetragMonthly: 4350 },
      { group: 15, maxNetMonthly: 11200, amountsMonthly: { '0-5': 972, '6-11': 1116, '12-17': 1306, '18+': 1396 }, bedarfskontrollbetragMonthly: 5050 },
    ],
  },
};

export function resolveDeTable(year: number): { table: DeYearTable; fallbackUsed: boolean } {
  if (year in DE_TABLES) {
    return { table: DE_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(DE_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: DE_TABLES[nearest], fallbackUsed: true };
}

export function classifyDeAgeTier(age: number): DeAgeTier {
  if (age <= 5) return '0-5';
  if (age <= 11) return '6-11';
  if (age <= 17) return '12-17';
  return '18+';
}

export function lookupDeGroupIndex(table: DeYearTable, netMonthly: number): {
  groupIndex: number;
  aboveCap: boolean;
} {
  for (let i = 0; i < table.groups.length; i++) {
    if (netMonthly <= table.groups[i].maxNetMonthly) {
      return { groupIndex: i, aboveCap: false };
    }
  }
  return { groupIndex: table.groups.length - 1, aboveCap: true };
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "BGB §§ 1601, 1612a, 1612b / Düsseldorfer Tabelle",
  sourceUrl: "https://www.olg-duesseldorf.nrw.de/",
  status: 'orientation_estimate',
  asOf: '2026-01',
};
