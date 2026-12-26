import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { normZero } from './shared';
import { RS_TABLES } from './tables/rsTables';

export const rsV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'rs_v1',
  country: 'RS',
  currency: 'RSD',
  legalBasis: 'Porodični zakon čl. 162 (RS)',
  tables: RS_TABLES,
  traceCodePrefix: 'rs',
  infoWarning: () => ({
    code: 'rs_porodicni_info',
    severity: 'info',
    message: 'Serbia orientation based on Porodični zakon Art. 162 (15–50% range, 50% statutory cap).',
    originalTerm: 'Porodični zakon čl. 162 (RS)',
  }),
  subsistenceWarning: (_t, floorMonthly) => ({
    code: 'rs_subsistence_warning',
    severity: 'warning',
    message: `Income at or below RS subsistence reserve (${floorMonthly} RSD/mo).`,
    originalTerm: 'Minimalna egzistencija (RS)',
  }),
  specialNeedsWarning: () => ({
    code: 'rs_sonderbedarf_info',
    severity: 'info',
    message: 'Extraordinary child expenses are decided separately.',
    originalTerm: 'Vanredni troškovi (RS)',
  }),
  spousalWarning: () => ({
    code: 'rs_spousal_sketch_info',
    severity: 'info',
    message: 'RS spousal support sketch: 30% of post-child difference.',
    originalTerm: 'Izdržavanje supružnika (RS)',
  }),
  spousalRate: 0.3,
  spousalSketchCode: 'rs_30',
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

export const calculateRsV1 = rsV1Adapter.calculate;
