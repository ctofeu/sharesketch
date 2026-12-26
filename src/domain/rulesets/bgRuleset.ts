import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { BG_TABLES, TABLE_META } from './tables/bgTables';

export const bgV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'bg_v1',
  country: 'BG',
  currency: 'EUR',
  legalBasis: TABLE_META.legalBasis,
  tables: BG_TABLES,
  spousalRate: 0.3,
  computeChildContribution: ({ table, age, netAnnual1, netAnnual2, obligations1, obligations2, floorAnnual, ownIncomeAnnual }) => {
    const basePct = age <= 5 ? 0.16 : age <= 11 ? 0.18 : age <= 17 ? 0.2 : 0.22;
    const pct1 = Math.max(0.1, basePct - Math.max(0, obligations1 - 1) * 0.02);
    const pct2 = Math.max(0.1, basePct - Math.max(0, obligations2 - 1) * 0.02);
    const minAnnual = table.minWageMonthly * table.minSupportShareOfMinWage * 12;
    const raw1 = netAnnual1 > 0
      ? Math.min(Math.max(0, netAnnual1 - floorAnnual), Math.max(minAnnual, netAnnual1 * pct1))
      : 0;
    const raw2 = netAnnual2 > 0
      ? Math.min(Math.max(0, netAnnual2 - floorAnnual), Math.max(minAnnual, netAnnual2 * pct2))
      : 0;
    const sum = raw1 + raw2;
    const factor = sum > 0 && ownIncomeAnnual > 0 ? Math.max(0, sum - ownIncomeAnnual) / sum : 1;
    return {
      c1: raw1 * factor,
      c2: raw2 * factor,
      formula: `min ${Math.round(minAnnual)} €/yr (25% min wage); ${Math.round(pct1 * 100)}% / ${Math.round(pct2 * 100)}%`,
    };
  },
});

export const calculateBgV1 = bgV1Adapter.calculate;
