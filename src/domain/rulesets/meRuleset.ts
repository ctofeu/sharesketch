import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { normZero } from './shared';
import { ME_TABLES } from './tables/meTables';

export const meV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'me_v1',
  country: 'ME',
  currency: 'EUR',
  legalBasis: 'Porodični zakon CG čl. 265 (ME)',
  tables: ME_TABLES,
  traceCodePrefix: 'me',
  infoWarning: () => ({
    code: 'me_porodicni_info',
    severity: 'info',
    message: 'Montenegro orientation based on Porodični zakon CG Art. 265 (15–50% range, 50% cap).',
    originalTerm: 'Porodični zakon CG čl. 265 (ME)',
  }),
  subsistenceWarning: (_t, floorMonthly) => ({
    code: 'me_subsistence_warning',
    severity: 'warning',
    message: `Income at or below ME subsistence reserve (${floorMonthly} EUR/mo).`,
    originalTerm: 'Minimalna egzistencija (ME)',
  }),
  specialNeedsWarning: () => ({
    code: 'me_sonderbedarf_info',
    severity: 'info',
    message: 'Extraordinary child expenses are handled separately.',
    originalTerm: 'Vanredni troškovi (ME)',
  }),
  spousalWarning: () => ({
    code: 'me_spousal_sketch_info',
    severity: 'info',
    message: 'ME spousal support sketch: 30% of post-child difference.',
    originalTerm: 'Izdržavanje supružnika (ME)',
  }),
  spousalRate: 0.3,
  spousalSketchCode: 'me_30',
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

export const calculateMeV1 = meV1Adapter.calculate;
