import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { HU_TABLES, TABLE_META } from './tables/huTables';

export const huV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'hu_v1',
  country: 'HU',
  currency: 'HUF',
  legalBasis: TABLE_META.legalBasis,
  tables: HU_TABLES,
  maxTotalNetShareForParent: (table) => table.maxTotalNetShare,
  spousalRate: 0.3,
  computeChildContribution: ({ age, netAnnual1, netAnnual2, floorAnnual, ownIncomeAnnual }) => {
    const pct = age <= 5 ? 0.16 : age <= 11 ? 0.18 : age <= 17 ? 0.2 : 0.22;
    const raw1 = Math.min(Math.max(0, netAnnual1 - floorAnnual), netAnnual1 * pct);
    const raw2 = Math.min(Math.max(0, netAnnual2 - floorAnnual), netAnnual2 * pct);
    const sum = raw1 + raw2;
    const factor = sum > 0 && ownIncomeAnnual > 0 ? Math.max(0, sum - ownIncomeAnnual) / sum : 1;
    return {
      c1: raw1 * factor,
      c2: raw2 * factor,
      formula: `Ptk. ${Math.round(pct * 100)}% (cap 50%)`,
    };
  },
});

export const calculateHuV1 = huV1Adapter.calculate;
