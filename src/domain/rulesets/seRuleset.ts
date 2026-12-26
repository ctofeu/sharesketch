import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { normZero } from './shared';
import { resolveSeBarnbidragMonthly, resolveSeSchablonMonthly, SE_TABLES } from './tables/seTables';

export const seV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'se_v1',
  country: 'SE',
  currency: 'SEK',
  legalBasis: 'Underhållsbidrag (SE)',
  tables: SE_TABLES,
  getSubsistenceFloorMonthly: (table) => table.forbehallsbeloppMonthly,
  traceCodePrefix: 'se',
  infoWarning: () => ({
    code: 'se_forsakringskassan_info',
    severity: 'info',
    message: 'Sweden orientation based on Försäkringskassan schablonbelopp and förbehållsbelopp.',
    originalTerm: 'Underhållsbidrag (SE)',
  }),
  subsistenceWarning: (_t, floorMonthly) => ({
    code: 'se_subsistence_warning',
    severity: 'warning',
    message: `Income at or below SE förbehållsbelopp (${floorMonthly} SEK/mo).`,
    originalTerm: 'Förbehållsbelopp (SE)',
  }),
  specialNeedsWarning: () => ({
    code: 'se_sonderbedarf_info',
    severity: 'info',
    message: 'Extraordinary expenses (dental, sports equipment, school trips) are split separately.',
    originalTerm: 'Särskilda kostnader (SE)',
  }),
  spousalWarning: () => ({
    code: 'se_spousal_sketch_info',
    severity: 'info',
    message: 'SE underhållsbidrag till make sketch: 30% of post-child difference.',
    originalTerm: 'Underhåll till make (SE)',
  }),
  spousalRate: 0.3,
  spousalSketchCode: 'se_30',
  computeChildContribution: ({ table, age, netAnnual1, netAnnual2, floorAnnual, ownIncomeAnnual }) => {
    const disp1 = Math.max(0, netAnnual1 - floorAnnual);
    const disp2 = Math.max(0, netAnnual2 - floorAnnual);
    const dispSum = disp1 + disp2;
    const need = Math.max(
      0,
      resolveSeSchablonMonthly(table, age) * 12 -
        resolveSeBarnbidragMonthly(table, age) * 12 -
        ownIncomeAnnual,
    );
    const ratio1 = dispSum > 0 ? disp1 / dispSum : 0.5;
    const c1 = normZero(Math.min(disp1, need * ratio1));
    const c2 = normZero(Math.min(disp2, need * (1 - ratio1)));
    return { c1, c2, formula: `Need ${Math.round(need)} SEK/yr` };
  },
});

export const calculateSeV1 = seV1Adapter.calculate;
