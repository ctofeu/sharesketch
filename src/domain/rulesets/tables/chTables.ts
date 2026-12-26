import type { TableSourceMeta } from '../tableMeta';
export interface ChYearTable {
  year: number;
  grundbetragSingleMonthly: number;
  grundbetragSingleParentMonthly: number;
  grundbetragChildUnder10Monthly: number;
  grundbetragChild10PlusMonthly: number;
  defaultAdultLivingCostMonthly: number;
  defaultChildLivingCostMonthly: number;
  highSurplusPerChildInfoMonthly: number;
  famzgFederalMonthly: {
    kinder: number; // 0..15
    ausbildung: number; // 16..25
  };
}

const CH_BASE_2025_2027 = {
  grundbetragSingleMonthly: 1200,
  grundbetragSingleParentMonthly: 1350,
  grundbetragChildUnder10Monthly: 400,
  grundbetragChild10PlusMonthly: 600,
  defaultAdultLivingCostMonthly: 1600,
  defaultChildLivingCostMonthly: 400,
  highSurplusPerChildInfoMonthly: 1500,
  famzgFederalMonthly: {
    kinder: 215,
    ausbildung: 268,
  },
};

export const CH_TABLES: Readonly<Record<number, ChYearTable>> = {
  2025: { year: 2025, ...CH_BASE_2025_2027 },
  2026: { year: 2026, ...CH_BASE_2025_2027 },
  2027: { year: 2027, ...CH_BASE_2025_2027 },
};

export function resolveChTable(year: number): { table: ChYearTable; fallbackUsed: boolean } {
  if (year in CH_TABLES) {
    return { table: CH_TABLES[year], fallbackUsed: false };
  }
  const years = Object.keys(CH_TABLES).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: CH_TABLES[nearest], fallbackUsed: true };
}

export { SUPPORTED_CH_CANTON_CODES, type ChCantonCode } from '../../regionCodes';

export function resolveChFamilienzulageMonthly(
  table: ChYearTable,
  age: number,
  childOrderIndex: number,
  localRegion?: string,
): { amountMonthly: number; cantonalApplied: boolean } {
  const region = localRegion?.trim().toUpperCase();
  const isThirdPlus = childOrderIndex >= 2;
  switch (region) {
    case 'CH-ZH':
      return { amountMonthly: age >= 12 ? 268 : 215, cantonalApplied: true };
    case 'CH-GE':
      if (age >= 16) return { amountMonthly: isThirdPlus ? 515 : 415, cantonalApplied: true };
      return { amountMonthly: isThirdPlus ? 411 : 311, cantonalApplied: true };
    case 'CH-ZG':
      return { amountMonthly: age >= 18 ? 385 : 330, cantonalApplied: true };
    case 'CH-VD':
      if (age >= 16) return { amountMonthly: isThirdPlus ? 468 : 425, cantonalApplied: true };
      return { amountMonthly: isThirdPlus ? 365 : 322, cantonalApplied: true };
    case 'CH-BS':
      return { amountMonthly: age >= 16 ? 325 : 275, cantonalApplied: true };
    case 'CH-BE':
      return { amountMonthly: age >= 16 ? 310 : 250, cantonalApplied: true };
    case 'CH-AG':
      if (table.year >= 2026) {
        return { amountMonthly: age >= 16 ? 278 : 225, cantonalApplied: true };
      }
      return { amountMonthly: age >= 16 ? 268 : 215, cantonalApplied: true };
    case 'CH-LU':
      return { amountMonthly: age >= 16 ? 268 : age >= 12 ? 225 : 215, cantonalApplied: true };
    case 'CH-SG':
      return { amountMonthly: age >= 16 ? 280 : 230, cantonalApplied: true };
    case 'CH-TI':
      return { amountMonthly: age >= 16 ? 268 : 215, cantonalApplied: true };
    case 'CH-BL':
      return { amountMonthly: age >= 16 ? 268 : 215, cantonalApplied: true };
    case 'CH-VS':
      if (age >= 16) return { amountMonthly: isThirdPlus ? 545 : 445, cantonalApplied: true };
      return { amountMonthly: isThirdPlus ? 405 : 305, cantonalApplied: true };
    case 'CH-TG':
      return { amountMonthly: age >= 16 ? 268 : 215, cantonalApplied: true };
    case 'CH-FR':
      if (age >= 16) return { amountMonthly: isThirdPlus ? 345 : 325, cantonalApplied: true };
      return { amountMonthly: isThirdPlus ? 285 : 265, cantonalApplied: true };
    default:
      return {
        amountMonthly: age >= 16 ? table.famzgFederalMonthly.ausbildung : table.famzgFederalMonthly.kinder,
        cantonalApplied: false,
      };
  }
}

export const TABLE_META: TableSourceMeta = {
  legalBasis: "ZGB Art. 276 ff. (BGE 147 III 265), FamZG",
  sourceUrl: "https://www.fedlex.admin.ch/",
  status: 'orientation_estimate',
  modelDepth: 'guideline_formula',
  asOf: '2027-01',
};
