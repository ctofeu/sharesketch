import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateBeV1 } from '../rulesets/beRuleset';
import { resolveBeKindergeldMonthly, resolveBeTable } from '../rulesets/tables/beTables';
import { carryOverNationalToGeneric } from '../v2Mutations';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('BE ruleset adapter (be_v1)', () => {
  it('computes Art. 203 / Methode Renard split and 50/50 hébergement égalitaire', () => {
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'be_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 }, // age 10 -> 17% of 60,000 = 10,200 EUR
      parents: {
        a: { netAnnual: 45000, pct: 0 }, // 75% -> 7,650
        b: { netAnnual: 15000, pct: 0 }, // 25% -> 2,550
      },
    };
    const res = calculateBeV1(payload);
    expect(res.currency).toBe('EUR');
    expect(res.childSupport.totalDemand).toBeCloseTo(10200, 2);
    expect(res.childSupport.betweenParentsTransfer).toMatchObject({
      from: 'parent_a',
      to: 'parent_b',
      annualAmount: 7650,
    });
    expect(res.warnings.some((w) => w.code === 'be_renard_info')).toBe(true);
    expect(res.warnings.some((w) => w.code === 'be_sonderbedarf_info')).toBe(true);

    const shared = calculateBeV1({
      ...payload,
      child: { ...payload.child, careShareA: 0.5 },
    });
    // Expected A = 5,100; contrib A = 7,650 -> delta = 2,550
    expect(shared.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(2550, 2);
  });

  it('supports direct_to_child and subsistence floor scaling', () => {
    const direct = calculateBeV1({
      ...createDefaultV2Scenario(),
      modelId: 'be_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2006-01', careShareA: 0.5, payoutMode: 'direct_to_child' }, // 23% of 90k = 20,700
      parents: {
        a: { netAnnual: 60000, pct: 0 }, // 2/3 -> 13,800
        b: { netAnnual: 30000, pct: 0 }, // 1/3 -> 6,900 (above 17,400 floor)
      },
    });
    expect(direct.childSupport.directChildTransfers).toHaveLength(2);
    expect(direct.childSupport.directChildTransfers[0].annualAmount).toBeCloseTo(13800, 2);
    expect(direct.childSupport.directChildTransfers[1].annualAmount).toBeCloseTo(6900, 2);

    const tight = calculateBeV1({
      ...createDefaultV2Scenario(),
      modelId: 'be_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 19200, pct: 0 }, // floor 17,400 -> avail 1,800
        b: { netAnnual: 12000, pct: 0 },
      },
    });
    expect(tight.shortfalls).toHaveLength(1);
    expect(tight.warnings.some((w) => w.code === 'be_subsistence_warning')).toBe(true);
    expect(tight.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(1800, 2);
  });

  it('applies local-only Ostbelgien (BE-WLG / BE-DG) Kindergeld and supports Child-Pool mode', () => {
    const t = resolveBeTable(2026).table;
    expect(resolveBeKindergeldMonthly(t, 0)).toEqual({ amountMonthly: 185, regionalApplied: false });
    expect(resolveBeKindergeldMonthly(t, 0, 'BE-WLG')).toEqual({ amountMonthly: 190, regionalApplied: true });
    expect(resolveBeKindergeldMonthly(t, 2, 'BE-DG')).toEqual({ amountMonthly: 260, regionalApplied: true });

    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'be_v1',
      year: 2026,
      childBenefitsPoolMode: true,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0.5 },
      children: [
        { id: 'child_2', birth: '2018-01', careShareA: 0.5 },
        { id: 'child_3', birth: '2020-01', careShareA: 0.5 },
      ],
      parents: {
        a: { netAnnual: 45000, pct: 0 },
        b: { netAnnual: 15000, pct: 0 },
      },
    };
    const res = calculateBeV1(payload, { localRegion: 'BE-DG' });
    expect(res.warnings.some((w) => w.code === 'be_regional_allowance_local')).toBe(true);
    const benefits = computeChildBenefitsSummary(payload, res, { localRegion: 'BE-DG' });
    expect(benefits.country).toBe('BE');
    expect(benefits.poolEnabled).toBe(true);
    // (190 + 190 + 260) * 12 = 7,680 EUR/yr
    expect(benefits.totalBenefitsAnnual).toBe(7680);
  });

  it('computes Art. 301 CC spousal sketch (be_33 with 1/3 cap) and carries over BE to generic_v1', () => {
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'be_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 48000, pct: 0 },
        b: { netAnnual: 0, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const res = calculateBeV1(payload);
    expect(res.spousalSupport.claims[0].sketchCode).toBe('be_33');
    expect(res.warnings.some((w) => w.code === 'be_spousal_sketch_info')).toBe(true);
    expect(res.spousalSupport.transfer?.annualAmount).toBeCloseTo(
      Math.min(res.spousalSupport.postChildBaseA * 0.33, res.spousalSupport.postChildBaseA / 3),
      2,
    );

    const carried = carryOverNationalToGeneric(payload, res);
    expect(carried.modelId).toBe('generic_v1');
    expect(carried.child.c).toBe('BE');
    expect(carried.currency).toBeUndefined();
  });
});
