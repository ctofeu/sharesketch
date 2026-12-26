import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { normZero } from './shared';
import { BA_TABLES } from './tables/baTables';

export const baV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'ba_v1',
  country: 'BA',
  currency: 'BAM',
  legalBasis: 'Porodični zakon (BA)',
  tables: BA_TABLES,
  traceCodePrefix: 'ba',
  infoWarning: () => ({
    code: 'ba_porodicni_info',
    severity: 'info',
    message: 'Bosnia & Herzegovina orientation (FBiH/RS/Brčko Porodični zakon: 17%/20%/23%, 50% cap).',
    originalTerm: 'Porodični zakon (BA)',
  }),
  subsistenceWarning: (_t, floorMonthly) => ({
    code: 'ba_subsistence_warning',
    severity: 'warning',
    message: `Income at or below BA subsistence floor (${floorMonthly} BAM/mo).`,
    originalTerm: 'Minimalni životni standard (BA)',
  }),
  specialNeedsWarning: () => ({
    code: 'ba_sonderbedarf_info',
    severity: 'info',
    message: 'Extraordinary expenses are determined separately by agreement or court.',
    originalTerm: 'Vanredni troškovi (BA)',
  }),
  spousalWarning: () => ({
    code: 'ba_spousal_sketch_info',
    severity: 'info',
    message: 'BA spousal support sketch: 30% of post-child difference.',
    originalTerm: 'Izdržavanje supružnika (BA)',
  }),
  spousalRate: 0.3,
  spousalSketchCode: 'ba_30',
  computeChildContribution: ({ table, p1, p2, netAnnual1, netAnnual2, floorAnnual, ownIncomeAnnual, childCountByParent }) => {
    const k1 = Math.max(1, childCountByParent[p1] ?? 0);
    const k2 = Math.max(1, childCountByParent[p2] ?? 0);
    const r1 = Math.min(table.maxCombinedPct, table.pctByChildren[Math.min(2, k1 - 1)]) / k1;
    const r2 = Math.min(table.maxCombinedPct, table.pctByChildren[Math.min(2, k2 - 1)]) / k2;
    const c1 = normZero(Math.min(Math.max(0, netAnnual1 - floorAnnual), netAnnual1 * r1));
    const c2 = normZero(Math.min(Math.max(0, netAnnual2 - floorAnnual), netAnnual2 * r2));
    return { c1, c2, totalDemand: normZero(Math.max(0, c1 + c2 - ownIncomeAnnual)) };
  },
});

export const calculateBaV1 = baV1Adapter.calculate;
