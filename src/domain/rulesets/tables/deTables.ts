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
  selbstbehaltSpousalNotEmployedMonthly?: number;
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
    selbstbehaltSpousalNotEmployedMonthly: 1475,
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
    selbstbehaltSpousalNotEmployedMonthly: 1475,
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
  2027: {
    year: 2027,
    kindergeldMonthly: 259,
    selbstbehaltEmployedMonthly: 1490,
    selbstbehaltNotEmployedMonthly: 1240,
    selbstbehaltAngemessenMonthly: 1800,
    selbstbehaltSpousalMonthly: 1645,
    selbstbehaltSpousalNotEmployedMonthly: 1520,
    groups: [
      { group: 1, maxNetMonthly: 2100, amountsMonthly: { '0-5': 497, '6-11': 571, '12-17': 669, '18+': 714 }, bedarfskontrollbetragMonthly: 1490 },
      { group: 2, maxNetMonthly: 2500, amountsMonthly: { '0-5': 522, '6-11': 600, '12-17': 703, '18+': 750 }, bedarfskontrollbetragMonthly: 1800 },
      { group: 3, maxNetMonthly: 2900, amountsMonthly: { '0-5': 547, '6-11': 629, '12-17': 736, '18+': 786 }, bedarfskontrollbetragMonthly: 1900 },
      { group: 4, maxNetMonthly: 3300, amountsMonthly: { '0-5': 572, '6-11': 657, '12-17': 770, '18+': 822 }, bedarfskontrollbetragMonthly: 2000 },
      { group: 5, maxNetMonthly: 3700, amountsMonthly: { '0-5': 597, '6-11': 686, '12-17': 803, '18+': 857 }, bedarfskontrollbetragMonthly: 2100 },
      { group: 6, maxNetMonthly: 4100, amountsMonthly: { '0-5': 637, '6-11': 731, '12-17': 857, '18+': 914 }, bedarfskontrollbetragMonthly: 2200 },
      { group: 7, maxNetMonthly: 4500, amountsMonthly: { '0-5': 676, '6-11': 777, '12-17': 910, '18+': 972 }, bedarfskontrollbetragMonthly: 2300 },
      { group: 8, maxNetMonthly: 4900, amountsMonthly: { '0-5': 716, '6-11': 823, '12-17': 964, '18+': 1029 }, bedarfskontrollbetragMonthly: 2400 },
      { group: 9, maxNetMonthly: 5300, amountsMonthly: { '0-5': 756, '6-11': 868, '12-17': 1017, '18+': 1086 }, bedarfskontrollbetragMonthly: 2500 },
      { group: 10, maxNetMonthly: 5700, amountsMonthly: { '0-5': 796, '6-11': 914, '12-17': 1071, '18+': 1143 }, bedarfskontrollbetragMonthly: 2600 },
      { group: 11, maxNetMonthly: 6400, amountsMonthly: { '0-5': 835, '6-11': 960, '12-17': 1124, '18+': 1200 }, bedarfskontrollbetragMonthly: 2900 },
      { group: 12, maxNetMonthly: 7200, amountsMonthly: { '0-5': 875, '6-11': 1005, '12-17': 1178, '18+': 1257 }, bedarfskontrollbetragMonthly: 3300 },
      { group: 13, maxNetMonthly: 8200, amountsMonthly: { '0-5': 915, '6-11': 1051, '12-17': 1231, '18+': 1314 }, bedarfskontrollbetragMonthly: 3800 },
      { group: 14, maxNetMonthly: 9700, amountsMonthly: { '0-5': 955, '6-11': 1097, '12-17': 1285, '18+': 1371 }, bedarfskontrollbetragMonthly: 4400 },
      { group: 15, maxNetMonthly: 11200, amountsMonthly: { '0-5': 994, '6-11': 1142, '12-17': 1338, '18+': 1428 }, bedarfskontrollbetragMonthly: 5100 },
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
  modelDepth: 'statutory_table',
  asOf: '2027-01',
};
