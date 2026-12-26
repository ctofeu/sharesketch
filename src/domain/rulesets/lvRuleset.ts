import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { LV_TABLES, TABLE_META } from './tables/lvTables';

export const lvV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'lv_v1',
  country: 'LV',
  currency: 'EUR',
  legalBasis: TABLE_META.legalBasis,
  tables: LV_TABLES,
  spousalRate: 0.25,
  computeChildContribution: ({ table, age, netAnnual1, netAnnual2, floorAnnual, ownIncomeAnnual }) => {
    const pct = age < 7 ? table.pctUnder7 : table.pct7Plus;
    const minAnnual = Math.max(0, table.minWageMonthly * pct * 12 - ownIncomeAnnual * 0.5);
    const raw1 = netAnnual1 > 0 ? Math.min(Math.max(0, netAnnual1 - floorAnnual), minAnnual) : 0;
    const raw2 = netAnnual2 > 0 ? Math.min(Math.max(0, netAnnual2 - floorAnnual), minAnnual) : 0;
    return {
      c1: raw1,
      c2: raw2,
      formula: `${Math.round(pct * 100)}% × ${table.minWageMonthly} €/mo × 12`,
    };
  },
});

export const calculateLvV1 = lvV1Adapter.calculate;
