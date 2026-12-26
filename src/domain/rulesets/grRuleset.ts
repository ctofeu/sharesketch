import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { GR_TABLES, TABLE_META } from './tables/grTables';

export const grV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'gr_v1',
  country: 'GR',
  currency: 'EUR',
  legalBasis: TABLE_META.legalBasis,
  tables: GR_TABLES,
  spousalRate: 0.3,
  computeChildContribution: ({ age, netAnnual1, netAnnual2, obligations1, obligations2, floorAnnual, ownIncomeAnnual }) => {
    const basePct = age <= 5 ? 0.15 : age <= 11 ? 0.17 : age <= 17 ? 0.19 : 0.21;
    const pct1 = Math.max(0.1, basePct - Math.max(0, obligations1 - 1) * 0.02);
    const pct2 = Math.max(0.1, basePct - Math.max(0, obligations2 - 1) * 0.02);
    const raw1 = Math.min(Math.max(0, netAnnual1 - floorAnnual), netAnnual1 * pct1);
    const raw2 = Math.min(Math.max(0, netAnnual2 - floorAnnual), netAnnual2 * pct2);
    const sum = raw1 + raw2;
    const factor = sum > 0 && ownIncomeAnnual > 0 ? Math.max(0, sum - ownIncomeAnnual) / sum : 1;
    return { c1: raw1 * factor, c2: raw2 * factor, formula: `${Math.round(pct1 * 100)}% / ${Math.round(pct2 * 100)}%` };
  },
});

export const calculateGrV1 = grV1Adapter.calculate;
