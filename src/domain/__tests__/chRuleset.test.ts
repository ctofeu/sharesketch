import { describe, expect, it } from 'vitest';
import { calculateChV1 } from '../rulesets/chRuleset';
import {
  resolveChFamilienzulageMonthly,
  resolveChTable,
  SUPPORTED_CH_CANTON_CODES,
} from '../rulesets/tables/chTables';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('CH ruleset adapter (ch_v1)', () => {
  it('case 1: Residenzmodell with surplus (2:2:1) -> 1,478 CHF/mo', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0 }, // age 7 -> GB 400 + living 400 - FZ 215 = 585
      parents: {
        a: { netAnnual: 7000 * 12, pct: 0, livingCostAnnual: 1800 * 12 }, // single need 3000, avail 4000
        b: { netAnnual: 4000 * 12, pct: 0, livingCostAnnual: 1600 * 12 }, // singleParent need 2950, avail 1050
      },
    };
    const res = calculateChV1(scenario);
    expect(res.currency).toBe('CHF');
    expect(res.childSupport.betweenParentsTransfer?.monthlyAmount).toBeCloseTo(1478, 2);
    const bd = res.childSupport.perChild[0].chBreakdown;
    expect(bd?.barunterhaltAnnual).toBeCloseTo(585 * 12, 2);
    expect(bd?.betreuungsunterhaltAnnual).toBe(0);
    expect(bd?.surplusShareAnnual).toBeCloseTo(893 * 12, 2);
    expect(bd?.barShortfallAnnual).toBe(0);
    expect(bd?.betreuungShortfallAnnual).toBe(0);
  });

  it('case 2: Betreuungsunterhalt covers caring parent deficit -> 2,328 CHF/mo', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2023-01', careShareA: 0 }, // Barbedarf 585
      parents: {
        a: { netAnnual: 6500 * 12, pct: 0, livingCostAnnual: 1800 * 12 }, // need 3000, avail 3500
        b: { netAnnual: 1500 * 12, pct: 0, livingCostAnnual: 1600 * 12 }, // need 2950, deficit 1450
      },
    };
    const res = calculateChV1(scenario);
    // Bar 585 + Betreuung 1450 + Surplus (1465/5=293) = 2328 CHF/mo
    expect(res.childSupport.betweenParentsTransfer?.monthlyAmount).toBeCloseTo(2328, 2);
    const bd = res.childSupport.perChild[0].chBreakdown;
    expect(bd?.barunterhaltAnnual).toBeCloseTo(585 * 12, 2);
    expect(bd?.betreuungsunterhaltAnnual).toBeCloseTo(1450 * 12, 2);
    expect(bd?.surplusShareAnnual).toBeCloseTo(293 * 12, 2);
    expect(bd?.barShortfallAnnual).toBe(0);
    expect(bd?.betreuungShortfallAnnual).toBe(0);
  });

  it('case 3: strict Manko rule protects payer Existenzminimum', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2023-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 3400 * 12, pct: 0, livingCostAnnual: 1800 * 12 }, // need 3000, avail 400
        b: { netAnnual: 1500 * 12, pct: 0, livingCostAnnual: 1600 * 12 }, // need 2950
      },
    };
    const res = calculateChV1(scenario);
    expect(res.childSupport.betweenParentsTransfer?.monthlyAmount).toBeCloseTo(400, 2);
    expect(res.shortfalls).toHaveLength(1);
    expect(res.warnings.some((w) => w.code === 'ch_manko_detected')).toBe(true);
    const bd = res.childSupport.perChild[0].chBreakdown;
    expect(bd?.barunterhaltAnnual).toBeCloseTo(400 * 12, 2);
    expect(bd?.betreuungsunterhaltAnnual).toBe(0);
    expect(bd?.surplusShareAnnual).toBe(0);
    expect(bd?.barShortfallAnnual).toBeCloseTo(185 * 12, 2);
    expect(bd?.betreuungShortfallAnnual).toBeCloseTo(1450 * 12, 2);
  });

  it('case 4: Alternierende Obhut 50/50 splits Barbedarf proportionally to surplus', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2015-01', careShareA: 0.5 }, // age 11 -> Barbedarf 785
      parents: {
        a: { netAnnual: 7000 * 12, pct: 0, livingCostAnnual: 1800 * 12 }, // need 3150, avail 3850
        b: { netAnnual: 5000 * 12, pct: 0, livingCostAnnual: 1800 * 12 }, // need 3150, avail 1850
      },
    };
    const res = calculateChV1(scenario);
    expect(res.childSupport.betweenParentsTransfer?.from).toBe('parent_a');
    expect(res.childSupport.betweenParentsTransfer?.monthlyAmount).toBeGreaterThan(0);
    expect(res.currency).toBe('CHF');
    const bd = res.childSupport.perChild[0].chBreakdown;
    expect(bd?.barunterhaltAnnual).toBeCloseTo(785 * 12, 2);
    expect(bd?.betreuungsunterhaltAnnual).toBe(0);
    expect(bd?.surplusShareAnnual).toBeGreaterThan(0);
    expect(bd?.barShortfallAnnual).toBe(0);
  });

  it('case 5: cantonal CH-GE localRegion applies 311 CHF/mo Kinderzulage and emits info warning', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 7000 * 12, pct: 0, livingCostAnnual: 1800 * 12 },
        b: { netAnnual: 4000 * 12, pct: 0, livingCostAnnual: 1600 * 12 },
      },
    };
    const federal = calculateChV1(scenario);
    const geneva = calculateChV1(scenario, { localRegion: 'CH-GE' });

    // Barbedarf drops by (311 - 215) = 96 CHF/mo; surplus increases by 96/5 = 19.2 -> net -76.8 CHF/mo
    expect(
      (federal.childSupport.betweenParentsTransfer?.monthlyAmount ?? 0) -
        (geneva.childSupport.betweenParentsTransfer?.monthlyAmount ?? 0),
    ).toBeCloseTo(76.8, 2);
    expect(geneva.warnings.some((w) => w.code === 'ch_cantonal_allowance_local')).toBe(true);
  });

  it('supports extra CH cantons (ZG, VD, BS, BE, AG 2025 vs 2026) and Schulstufenmodell Anspannung note', () => {
    const t2025 = resolveChTable(2025).table;
    const t2026 = resolveChTable(2026).table;

    expect(resolveChFamilienzulageMonthly(t2026, 8, 0, 'CH-ZG').amountMonthly).toBe(330);
    expect(resolveChFamilienzulageMonthly(t2026, 19, 0, 'CH-ZG').amountMonthly).toBe(385);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 0, 'CH-VD').amountMonthly).toBe(322);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 2, 'CH-VD').amountMonthly).toBe(365);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 0, 'CH-BS').amountMonthly).toBe(275);
    expect(resolveChFamilienzulageMonthly(t2026, 17, 0, 'CH-BE').amountMonthly).toBe(310);
    expect(resolveChFamilienzulageMonthly(t2025, 8, 0, 'CH-AG').amountMonthly).toBe(215);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 0, 'CH-AG').amountMonthly).toBe(225);
    expect(resolveChFamilienzulageMonthly(t2026, 17, 0, 'CH-AG').amountMonthly).toBe(278);

    const makeScenario = (birth: string): V2ScenarioPayload => ({
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth, careShareA: 0 },
      parents: {
        a: { netAnnual: 7000 * 12, pct: 0, livingCostAnnual: 1800 * 12 },
        b: { netAnnual: 4000 * 12, pct: 0, livingCostAnnual: 1600 * 12 },
      },
    });

    expect(calculateChV1(makeScenario('2019-01')).warnings.find((w) => w.code === 'ch_anspannung_schulstufen_info')?.params?.expectedPct).toBe(50);
    expect(calculateChV1(makeScenario('2013-01')).warnings.find((w) => w.code === 'ch_anspannung_schulstufen_info')?.params?.expectedPct).toBe(80);
    expect(calculateChV1(makeScenario('2010-01')).warnings.find((w) => w.code === 'ch_anspannung_schulstufen_info')?.params?.expectedPct).toBe(100);
    expect(calculateChV1(makeScenario('2019-01')).warnings.some((w) => w.code === 'ch_sonderbedarf_info')).toBe(true);
  });

  it('computes CH two-stage spousal sketch with Existenzminimum protection and Manko warning', () => {
    const withSurplus = calculateChV1({
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 96000, pct: 0, livingCostAnnual: 21600 }, // single minNeed = 36,000
        b: { netAnnual: 30000, pct: 0, livingCostAnnual: 19200 }, // single minNeed = 33,600
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    });
    expect(withSurplus.spousalSupport.claims[0].sketchCode).toBe('ch_two_stage');
    expect(withSurplus.warnings.some((w) => w.code === 'ch_spousal_sketch_info')).toBe(true);
    expect(withSurplus.spousalSupport.transfer?.annualAmount ?? 0).toBeGreaterThan(0);

    const manko = calculateChV1({
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 42000, pct: 0, livingCostAnnual: 21600 }, // single minNeed = 36,000 -> small surplus
        b: { netAnnual: 12000, pct: 0, livingCostAnnual: 19200 }, // single minNeed = 33,600 -> big deficit
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    });
    expect(manko.spousalSupport.claims[0].sketchCode).toBe('ch_two_stage');
    expect(manko.warnings.some((w) => w.code === 'ch_spousal_manko_info')).toBe(true);
    // Payer post-child base minus spousal stays >= highMinNeed (36,000) or spousal is 0 if already below
    const paidSpousal = manko.spousalSupport.transfer?.annualAmount ?? 0;
    const expectedMax = Math.max(0, manko.spousalSupport.postChildBaseA - 36000);
    expect(paidSpousal).toBeLessThanOrEqual(expectedMax + 1e-6);
  });

  it('supports all 14 CH cantons including LU, SG, TI, BL, VS, TG, FR', () => {
    expect(SUPPORTED_CH_CANTON_CODES).toHaveLength(14);
    const t2026 = resolveChTable(2026).table;

    for (const code of SUPPORTED_CH_CANTON_CODES) {
      expect(resolveChFamilienzulageMonthly(t2026, 8, 0, code).cantonalApplied).toBe(true);
    }
    expect(resolveChFamilienzulageMonthly(t2026, 8, 0, 'CH-LU').amountMonthly).toBe(215);
    expect(resolveChFamilienzulageMonthly(t2026, 13, 0, 'CH-LU').amountMonthly).toBe(225);
    expect(resolveChFamilienzulageMonthly(t2026, 17, 0, 'CH-LU').amountMonthly).toBe(268);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 0, 'CH-SG').amountMonthly).toBe(230);
    expect(resolveChFamilienzulageMonthly(t2026, 17, 0, 'CH-SG').amountMonthly).toBe(280);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 0, 'CH-TI').amountMonthly).toBe(215);
    expect(resolveChFamilienzulageMonthly(t2026, 17, 0, 'CH-TI').amountMonthly).toBe(268);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 0, 'CH-BL').amountMonthly).toBe(215);
    expect(resolveChFamilienzulageMonthly(t2026, 17, 0, 'CH-BL').amountMonthly).toBe(268);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 0, 'CH-VS').amountMonthly).toBe(305);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 2, 'CH-VS').amountMonthly).toBe(405);
    expect(resolveChFamilienzulageMonthly(t2026, 17, 0, 'CH-VS').amountMonthly).toBe(445);
    expect(resolveChFamilienzulageMonthly(t2026, 17, 2, 'CH-VS').amountMonthly).toBe(545);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 0, 'CH-TG').amountMonthly).toBe(215);
    expect(resolveChFamilienzulageMonthly(t2026, 17, 0, 'CH-TG').amountMonthly).toBe(268);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 0, 'CH-FR').amountMonthly).toBe(265);
    expect(resolveChFamilienzulageMonthly(t2026, 8, 2, 'CH-FR').amountMonthly).toBe(285);
    expect(resolveChFamilienzulageMonthly(t2026, 17, 0, 'CH-FR').amountMonthly).toBe(325);
    expect(resolveChFamilienzulageMonthly(t2026, 17, 2, 'CH-FR').amountMonthly).toBe(345);
  });
});
