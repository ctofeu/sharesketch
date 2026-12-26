import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { normZero } from './shared';
import { FI_TABLES, resolveFiLapsilisaMonthly, resolveFiTarveMonthly } from './tables/fiTables';

export const fiV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'fi_v1',
  country: 'FI',
  currency: 'EUR',
  legalBasis: 'Elatusapu (FI)',
  tables: FI_TABLES,
  getSubsistenceFloorMonthly: (table) => table.elatuskykyReserveMonthly,
  traceCodePrefix: 'fi',
  infoWarning: () => ({
    code: 'fi_elatusapu_info',
    severity: 'info',
    message: 'Finland orientation based on Ministry of Justice elatusapu guidelines (elatuskyky reserve, luonapito deduction).',
    originalTerm: 'Elatusapu (FI)',
  }),
  subsistenceWarning: (_t, floorMonthly) => ({
    code: 'fi_subsistence_warning',
    severity: 'warning',
    message: `Income at or below FI elatuskyky reserve (${floorMonthly} EUR/mo).`,
    originalTerm: 'Elatuskyky (FI)',
  }),
  specialNeedsWarning: () => ({
    code: 'fi_sonderbedarf_info',
    severity: 'info',
    message: 'Special costs (daycare fees, medical extras, hobbies) are added separately in the elatussopimus.',
    originalTerm: 'Erityiset kustannukset (FI)',
  }),
  spousalWarning: () => ({
    code: 'fi_spousal_sketch_info',
    severity: 'info',
    message: 'FI puolison elatusapu sketch: 30% of post-child difference.',
    originalTerm: 'Puolison elatusapu (FI)',
  }),
  spousalRate: 0.3,
  spousalSketchCode: 'fi_30',
  computeChildContribution: ({ table, childIndex, age, netAnnual1, netAnnual2, floorAnnual, ownIncomeAnnual }) => {
    const disp1 = Math.max(0, netAnnual1 - floorAnnual);
    const disp2 = Math.max(0, netAnnual2 - floorAnnual);
    const dispSum = disp1 + disp2;
    const need = Math.max(
      0,
      resolveFiTarveMonthly(table, age) * 12 -
        resolveFiLapsilisaMonthly(table, childIndex, age) * 12 -
        ownIncomeAnnual,
    );
    const ratio1 = dispSum > 0 ? disp1 / dispSum : 0.5;
    const c1 = normZero(Math.min(disp1, need * ratio1));
    const c2 = normZero(Math.min(disp2, need * (1 - ratio1)));
    return { c1, c2, formula: `Need ${Math.round(need)} EUR/yr` };
  },
});

export const calculateFiV1 = fiV1Adapter.calculate;
