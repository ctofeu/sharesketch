import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { normZero } from './shared';
import { ES_TABLES } from './tables/esTables';

export const esV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'es_v1',
  country: 'ES',
  currency: 'EUR',
  legalBasis: 'Tablas orientadoras CGPJ (ES)',
  tables: ES_TABLES,
  getSubsistenceFloorMonthly: (table) => table.minimoVitalMonthly,
  traceCodePrefix: 'es',
  traceLabel: (childId) => `${childId} (ES CGPJ)`,
  infoWarning: () => ({
    code: 'es_cgpj_info',
    severity: 'info',
    message: 'Non-binding Spain orientation based on CGPJ Tablas orientadoras (mínimo vital protected).',
    originalTerm: 'Tablas orientadoras CGPJ (ES)',
  }),
  subsistenceWarning: (_t, floorMonthly) => ({
    code: 'es_subsistence_warning',
    severity: 'warning',
    message: `Income at or below ES mínimo vital orientation (${floorMonthly} EUR/mo).`,
    originalTerm: 'Mínimo vital (ES)',
  }),
  specialNeedsWarning: () => ({
    code: 'es_sonderbedarf_info',
    severity: 'info',
    message: 'Gastos extraordinarios (medical, school extras) are split separately (usually 50/50 or income-proportional).',
    originalTerm: 'Gastos extraordinarios (ES)',
  }),
  spousalWarning: () => ({
    code: 'es_spousal_sketch_info',
    severity: 'info',
    message: 'ES pensión compensatoria sketch: 30% of post-child difference.',
    originalTerm: 'Pensión compensatoria (ES)',
  }),
  spousalRate: 0.3,
  spousalSketchCode: 'es_30',
  computeChildContribution: ({ table, p1, p2, netAnnual1, netAnnual2, floorAnnual, ownIncomeAnnual, childCountByParent }) => {
    const k1 = Math.max(1, childCountByParent[p1] ?? 0);
    const k2 = Math.max(1, childCountByParent[p2] ?? 0);
    const r1 = table.cgpjRateByChildren[Math.min(2, k1 - 1)] / k1;
    const r2 = table.cgpjRateByChildren[Math.min(2, k2 - 1)] / k2;
    let c1 = normZero(Math.min(Math.max(0, netAnnual1 - floorAnnual), netAnnual1 * r1));
    let c2 = normZero(Math.min(Math.max(0, netAnnual2 - floorAnnual), netAnnual2 * r2));
    if (ownIncomeAnnual > 0 && c1 + c2 > 0) {
      const f = Math.max(0, (c1 + c2 - ownIncomeAnnual) / (c1 + c2));
      c1 = normZero(c1 * f);
      c2 = normZero(c2 * f);
    }
    return { c1, c2 };
  },
});

export const calculateEsV1 = esV1Adapter.calculate;
