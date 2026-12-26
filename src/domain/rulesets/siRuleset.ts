import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { normZero } from './shared';
import { resolveSiNeedMonthly, SI_TABLES } from './tables/siTables';

export const siV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'si_v1',
  country: 'SI',
  currency: 'EUR',
  legalBasis: 'Družinski zakonik (SI)',
  tables: SI_TABLES,
  traceCodePrefix: 'si',
  infoWarning: () => ({
    code: 'si_druzinski_info',
    severity: 'info',
    message: 'Slovenia orientation based on Družinski zakonik proportional needs-and-resources sketch.',
    originalTerm: 'Družinski zakonik (SI)',
  }),
  subsistenceWarning: (_t, floorMonthly) => ({
    code: 'si_subsistence_warning',
    severity: 'warning',
    message: `Income at or below SI subsistence floor (${floorMonthly} EUR/mo).`,
    originalTerm: 'Osnovni znesek (SI)',
  }),
  specialNeedsWarning: () => ({
    code: 'si_sonderbedarf_info',
    severity: 'info',
    message: 'Extraordinary child costs are split separately.',
    originalTerm: 'Izredni stroški (SI)',
  }),
  spousalWarning: () => ({
    code: 'si_spousal_sketch_info',
    severity: 'info',
    message: 'SI preživnina za zakonca sketch: 30% of post-child difference.',
    originalTerm: 'Preživnina za zakonca (SI)',
  }),
  spousalRate: 0.3,
  spousalSketchCode: 'si_30',
  computeChildContribution: ({ table, age, netAnnual1, netAnnual2, floorAnnual, ownIncomeAnnual }) => {
    const disp1 = Math.max(0, netAnnual1 - floorAnnual);
    const disp2 = Math.max(0, netAnnual2 - floorAnnual);
    const dispSum = disp1 + disp2;
    const need = Math.max(0, resolveSiNeedMonthly(table, age) * 12 - ownIncomeAnnual);
    const ratio1 = dispSum > 0 ? disp1 / dispSum : 0.5;
    const c1 = normZero(Math.min(disp1, need * ratio1));
    const c2 = normZero(Math.min(disp2, need * (1 - ratio1)));
    return { c1, c2, formula: `Need ${Math.round(need)} EUR/yr` };
  },
});

export const calculateSiV1 = siV1Adapter.calculate;
