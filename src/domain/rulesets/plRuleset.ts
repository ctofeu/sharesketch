import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { PL_TABLES, TABLE_META } from './tables/plTables';

export const plV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'pl_v1',
  country: 'PL',
  currency: 'PLN',
  legalBasis: TABLE_META.legalBasis,
  tables: PL_TABLES,
  nonDeductibleBenefitName: 'Rodzina 800+',
  spousalRate: 0.3,
  computeChildContribution: ({ age, netAnnual1, netAnnual2, obligations1, obligations2, floorAnnual, ownIncomeAnnual }) => {
    const basePct = age <= 5 ? 0.16 : age <= 11 ? 0.18 : age <= 17 ? 0.2 : 0.22;
    const pct1 = Math.max(0.1, basePct - Math.max(0, obligations1 - 1) * 0.02);
    const pct2 = Math.max(0.1, basePct - Math.max(0, obligations2 - 1) * 0.02);
    const raw1 = Math.min(Math.max(0, netAnnual1 - floorAnnual), netAnnual1 * pct1);
    const raw2 = Math.min(Math.max(0, netAnnual2 - floorAnnual), netAnnual2 * pct2);
    const sum = raw1 + raw2;
    if (sum <= 0 || ownIncomeAnnual <= 0) {
      return { c1: raw1, c2: raw2, formula: `${Math.round(pct1 * 100)}% / ${Math.round(pct2 * 100)}% PLN/yr` };
    }
    const factor = Math.max(0, sum - ownIncomeAnnual) / sum;
    return { c1: raw1 * factor, c2: raw2 * factor };
  },
});

export const calculatePlV1 = plV1Adapter.calculate;
