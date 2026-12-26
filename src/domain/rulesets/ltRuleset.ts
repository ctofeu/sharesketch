import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { LT_TABLES, TABLE_META } from './tables/ltTables';

export const ltV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'lt_v1',
  country: 'LT',
  currency: 'EUR',
  legalBasis: TABLE_META.legalBasis,
  tables: LT_TABLES,
  spousalRate: 0.25,
  computeChildContribution: ({ table, netAnnual1, netAnnual2, floorAnnual, ownIncomeAnnual }) => {
    // Half minimum wage (MMA) benchmark total child need, split proportionally by net income
    const needAnnual = Math.max(0, table.minWageMonthly * 0.5 * 12 - ownIncomeAnnual);
    const totalNet = netAnnual1 + netAnnual2;
    const ratio1 = totalNet > 0 ? netAnnual1 / totalNet : 0.5;
    const ratio2 = 1 - ratio1;
    const raw1 = netAnnual1 > 0 ? Math.min(Math.max(0, netAnnual1 - floorAnnual), needAnnual * ratio1) : 0;
    const raw2 = netAnnual2 > 0 ? Math.min(Math.max(0, netAnnual2 - floorAnnual), needAnnual * ratio2) : 0;
    return {
      c1: raw1,
      c2: raw2,
      formula: `½ MMA (${(table.minWageMonthly * 0.5).toFixed(2)} €/mo) split ${Math.round(ratio1 * 100)}%/${Math.round(ratio2 * 100)}%`,
    };
  },
});

export const calculateLtV1 = ltV1Adapter.calculate;
