import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { normZero } from './shared';
import { IS_TABLES } from './tables/isTables';

export const isV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'is_v1',
  country: 'IS',
  currency: 'ISK',
  legalBasis: 'Meðlag / Aukið meðlag (IS)',
  tables: IS_TABLES,
  traceCodePrefix: 'is',
  infoWarning: () => ({
    code: 'is_medlag_info',
    severity: 'info',
    message: 'Iceland orientation based on base meðlag plus income-tiered aukið meðlag sketch.',
    originalTerm: 'Meðlag / Aukið meðlag (IS)',
  }),
  subsistenceWarning: (_t, floorMonthly) => ({
    code: 'is_subsistence_warning',
    severity: 'warning',
    message: `Income at or below IS subsistence floor (${floorMonthly} ISK/mo).`,
    originalTerm: 'Framfærsla (IS)',
  }),
  specialNeedsWarning: () => ({
    code: 'is_sonderbedarf_info',
    severity: 'info',
    message: 'Special expenses (baptism, confirmation, dental) are handled separately via sérstakt framlag.',
    originalTerm: 'Sérstakt framlag (IS)',
  }),
  spousalWarning: () => ({
    code: 'is_spousal_sketch_info',
    severity: 'info',
    message: 'IS makalífeyrir sketch: 30% of post-child difference.',
    originalTerm: 'Makalífeyrir (IS)',
  }),
  spousalRate: 0.3,
  spousalSketchCode: 'is_30',
  computeChildContribution: ({ table, netAnnual1, netAnnual2, floorAnnual, ownIncomeAnnual }) => {
    const baseAnnual = table.baseMedlagMonthly * 12;
    const extra1 = Math.max(0, netAnnual1 - floorAnnual) * 0.08;
    const extra2 = Math.max(0, netAnnual2 - floorAnnual) * 0.08;
    const c1 = normZero(netAnnual1 > 0 ? Math.max(baseAnnual, baseAnnual + extra1) : 0);
    const c2 = normZero(netAnnual2 > 0 ? Math.max(baseAnnual, baseAnnual + extra2) : 0);
    return { c1, c2, totalDemand: normZero(Math.max(0, c1 + c2 - ownIncomeAnnual)) };
  },
});

export const calculateIsV1 = isV1Adapter.calculate;
