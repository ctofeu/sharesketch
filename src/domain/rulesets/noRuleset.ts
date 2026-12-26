import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { normZero } from './shared';
import { NO_TABLES, resolveNoBarnetrygdMonthly, resolveNoKostnadMonthly } from './tables/noTables';

export const noV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'no_v1',
  country: 'NO',
  currency: 'NOK',
  legalBasis: 'Kostnadsmodellen (NO)',
  tables: NO_TABLES,
  getSubsistenceFloorMonthly: (table) => table.bidragsevneFloorMonthly,
  traceCodePrefix: 'no',
  infoWarning: () => ({
    code: 'no_nav_info',
    severity: 'info',
    message: 'Norway orientation based on NAV Kostnadsmodellen, bidragsevne floor, and samværsfradrag.',
    originalTerm: 'Kostnadsmodellen (NO)',
  }),
  subsistenceWarning: (_t, floorMonthly) => ({
    code: 'no_subsistence_warning',
    severity: 'warning',
    message: `Income at or below NO bidragsevne floor (${floorMonthly} NOK/mo).`,
    originalTerm: 'Bidragsevne (NO)',
  }),
  specialNeedsWarning: () => ({
    code: 'no_sonderbedarf_info',
    severity: 'info',
    message: 'Special expenses (braces, confirmation, eyewear) are handled separately via særtilskudd.',
    originalTerm: 'Særtilskudd (NO)',
  }),
  spousalWarning: () => ({
    code: 'no_spousal_sketch_info',
    severity: 'info',
    message: 'NO ektefellebidrag sketch: 30% of post-child difference.',
    originalTerm: 'Ektefellebidrag (NO)',
  }),
  spousalRate: 0.3,
  spousalSketchCode: 'no_30',
  computeChildContribution: ({ table, age, netAnnual1, netAnnual2, floorAnnual, ownIncomeAnnual }) => {
    const disp1 = Math.max(0, netAnnual1 - floorAnnual);
    const disp2 = Math.max(0, netAnnual2 - floorAnnual);
    const dispSum = disp1 + disp2;
    const need = Math.max(
      0,
      resolveNoKostnadMonthly(table, age) * 12 -
        resolveNoBarnetrygdMonthly(table, age) * 12 -
        ownIncomeAnnual,
    );
    const ratio1 = dispSum > 0 ? disp1 / dispSum : 0.5;
    const c1 = normZero(Math.min(disp1, need * ratio1));
    const c2 = normZero(Math.min(disp2, need * (1 - ratio1)));
    return { c1, c2, formula: `Need ${Math.round(need)} NOK/yr` };
  },
});

export const calculateNoV1 = noV1Adapter.calculate;
