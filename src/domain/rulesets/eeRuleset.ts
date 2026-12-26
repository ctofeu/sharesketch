import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { EE_TABLES, TABLE_META } from './tables/eeTables';

export const eeV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'ee_v1',
  country: 'EE',
  currency: 'EUR',
  legalBasis: TABLE_META.legalBasis,
  tables: EE_TABLES,
  spousalRate: 0.25,
  computeChildContribution: ({ table, childIndex, netAnnual1, netAnnual2, floorAnnual, ownIncomeAnnual }) => {
    const benefitMo =
      childIndex >= 2 ? table.lapsetoetus3PlusMonthly : table.lapsetoetusFirst2Monthly;
    // Perekonnaseadus § 101: base + 3% prior avg wage - 1/2 child allowance
    const perParentStatutoryMo = Math.max(
      0,
      table.baseAmountMonthly + table.avgWage3PctMonthly - benefitMo * 0.5,
    );
    const statutoryAnnual = Math.max(0, perParentStatutoryMo * 12 - ownIncomeAnnual * 0.5);
    const raw1 = netAnnual1 > 0 ? Math.min(Math.max(0, netAnnual1 - floorAnnual), statutoryAnnual) : 0;
    const raw2 = netAnnual2 > 0 ? Math.min(Math.max(0, netAnnual2 - floorAnnual), statutoryAnnual) : 0;
    return {
      c1: raw1,
      c2: raw2,
      formula: `§ 101: (${table.baseAmountMonthly.toFixed(2)} + ${table.avgWage3PctMonthly.toFixed(2)} - ${(benefitMo * 0.5).toFixed(2)}) × 12`,
    };
  },
});

export const calculateEeV1 = eeV1Adapter.calculate;
