import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { RO_TABLES, TABLE_META } from './tables/roTables';

export const roV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'ro_v1',
  country: 'RO',
  currency: 'RON',
  legalBasis: TABLE_META.legalBasis,
  tables: RO_TABLES,
  nonDeductibleBenefitName: 'Alocație de stat pentru copii',
  // Art. 529 Codul Civil statutory ceilings: 1/4 (1 child), 1/3 (2 children), 1/2 (3+ children)
  maxTotalNetShareForParent: (_table, count) => (count <= 1 ? 0.25 : count === 2 ? 1 / 3 : 0.5),
  spousalRate: 0.25,
  computeChildContribution: ({ netAnnual1, netAnnual2, obligations1, obligations2, floorAnnual, ownIncomeAnnual }) => {
    const shareFor = (count: number) => (count <= 1 ? 0.25 : count === 2 ? 1 / 6 : 0.5 / count);
    const p1Pct = shareFor(obligations1);
    const p2Pct = shareFor(obligations2);
    const raw1 = Math.min(Math.max(0, netAnnual1 - floorAnnual), netAnnual1 * p1Pct);
    const raw2 = Math.min(Math.max(0, netAnnual2 - floorAnnual), netAnnual2 * p2Pct);
    const sum = raw1 + raw2;
    const factor = sum > 0 && ownIncomeAnnual > 0 ? Math.max(0, sum - ownIncomeAnnual) / sum : 1;
    return {
      c1: raw1 * factor,
      c2: raw2 * factor,
      formula: `Codul Civil ${Math.round(p1Pct * 1000) / 10}% / ${Math.round(p2Pct * 1000) / 10}%`,
    };
  },
});

export const calculateRoV1 = roV1Adapter.calculate;
