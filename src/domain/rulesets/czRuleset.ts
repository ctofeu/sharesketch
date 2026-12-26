import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { classifyCzAgeTier, CZ_TABLES, TABLE_META } from './tables/czTables';

export const czV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'cz_v1',
  country: 'CZ',
  currency: 'CZK',
  legalBasis: TABLE_META.legalBasis,
  tables: CZ_TABLES,
  spousalRate: 0.3,
  computeChildContribution: ({ table, age, netAnnual1, netAnnual2, obligations1, obligations2, floorAnnual, ownIncomeAnnual }) => {
    const tier = classifyCzAgeTier(age);
    const idx1 = Math.min(3, Math.max(0, obligations1 - 1));
    const idx2 = Math.min(3, Math.max(0, obligations2 - 1));
    const pct1 = table.pctByAgeAndCount[tier][idx1];
    const pct2 = table.pctByAgeAndCount[tier][idx2];
    const maxPay1 = Math.min(
      Math.max(0, netAnnual1 - floorAnnual),
      netAnnual1 * (1 - table.controlRetentionByCount[idx1]),
    );
    const maxPay2 = Math.min(
      Math.max(0, netAnnual2 - floorAnnual),
      netAnnual2 * (1 - table.controlRetentionByCount[idx2]),
    );
    const raw1 = Math.min(maxPay1, netAnnual1 * pct1);
    const raw2 = Math.min(maxPay2, netAnnual2 * pct2);
    const sum = raw1 + raw2;
    const factor = sum > 0 && ownIncomeAnnual > 0 ? Math.max(0, sum - ownIncomeAnnual) / sum : 1;
    return {
      c1: raw1 * factor,
      c2: raw2 * factor,
      formula: `MSp ${tier}: ${Math.round(pct1 * 100)}% / ${Math.round(pct2 * 100)}%`,
    };
  },
});

export const calculateCzV1 = czV1Adapter.calculate;
