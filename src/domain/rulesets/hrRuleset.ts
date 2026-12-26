import { createDeclarativeRulesetAdapter } from './declarativeRuleset';
import { normZero } from './shared';
import { HR_TABLES, resolveHrMinPct } from './tables/hrTables';

export const hrV1Adapter = createDeclarativeRulesetAdapter({
  modelId: 'hr_v1',
  country: 'HR',
  currency: 'EUR',
  legalBasis: 'Obiteljski zakon (HR)',
  tables: HR_TABLES,
  traceCodePrefix: 'hr',
  infoWarning: () => ({
    code: 'hr_obiteljski_info',
    severity: 'info',
    message: 'Croatia orientation based on Obiteljski zakon minimal amounts (17%/20%/22% of average net wage).',
    originalTerm: 'Obiteljski zakon (HR)',
  }),
  subsistenceWarning: (_t, floorMonthly) => ({
    code: 'hr_subsistence_warning',
    severity: 'warning',
    message: `Income at or below HR subsistence floor (${floorMonthly} EUR/mo).`,
    originalTerm: 'Egzistencijalni minimum (HR)',
  }),
  specialNeedsWarning: () => ({
    code: 'hr_sonderbedarf_info',
    severity: 'info',
    message: 'Extraordinary expenses are handled separately from statutory minimum amounts.',
    originalTerm: 'Izvanredni troškovi (HR)',
  }),
  spousalWarning: () => ({
    code: 'hr_spousal_sketch_info',
    severity: 'info',
    message: 'HR uzdržavanje bračnog druga sketch: 30% of post-child difference.',
    originalTerm: 'Uzdržavanje bračnog druga (HR)',
  }),
  spousalRate: 0.3,
  spousalSketchCode: 'hr_30',
  computeChildContribution: ({ table, age, netAnnual1, netAnnual2, otherChildObligations1, otherChildObligations2, floorAnnual, ownIncomeAnnual }) => {
    const basePct = resolveHrMinPct(table, age);
    const minAnnual = table.avgNetWageMonthly * 12 * basePct;
    const disc1 = Math.max(0.75, 1 - otherChildObligations1 * 0.05);
    const disc2 = Math.max(0.75, 1 - otherChildObligations2 * 0.05);
    const c1 = normZero(Math.min(Math.max(0, netAnnual1 - floorAnnual), Math.max(minAnnual * disc1, netAnnual1 * basePct * disc1)));
    const c2 = normZero(Math.min(Math.max(0, netAnnual2 - floorAnnual), Math.max(minAnnual * disc2, netAnnual2 * basePct * disc2)));
    return { c1, c2, totalDemand: normZero(Math.max(0, c1 + c2 - ownIncomeAnnual)) };
  },
});

export const calculateHrV1 = hrV1Adapter.calculate;
