import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateLiV1 } from '../rulesets/liRuleset';
import { carryOverNationalToGeneric } from '../v2Mutations';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('LI ruleset adapter (li_v1)', () => {
  it('Residenzmodell: 1 child age 12 -> 20% = 12,000 CHF/yr', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'li_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2014-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 30000, pct: 0 },
      },
    };
    const res = calculateLiV1(scenario);
    expect(res.currency).toBe('CHF');
    expect(res.childSupport.betweenParentsTransfer).toMatchObject({
      from: 'parent_a',
      to: 'parent_b',
      annualAmount: 12000,
    });
    expect(res.warnings.some((w) => w.code === 'li_anspannung_info')).toBe(true);
    expect(res.warnings.some((w) => w.code === 'li_sonderbedarf_info')).toBe(true);
  });

  it('applies competing deductions for 2 children (ages 7 & 12)', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'li_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0 }, // 18% - 2% = 16% -> 9,600
      children: [{ id: 'child_2', birth: '2014-01', careShareA: 0 }], // 20% - 1% = 19% -> 11,400
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 30000, pct: 0 },
      },
    };
    const res = calculateLiV1(scenario);
    expect(res.childSupport.perChild[0].contributionA).toBe(9600);
    expect(res.childSupport.perChild[1].contributionA).toBe(11400);
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBe(21000);
  });

  it('handles Wechselmodell 50/50 and Luxusgrenze cap', () => {
    const shared: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'li_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2014-01', careShareA: 0.5 },
      parents: {
        a: { netAnnual: 72000, pct: 0 },
        b: { netAnnual: 48000, pct: 0 },
      },
    };
    const sharedRes = calculateLiV1(shared);
    expect(sharedRes.childSupport.betweenParentsTransfer).toMatchObject({
      from: 'parent_a',
      to: 'parent_b',
      annualAmount: 2400, // (14400 - 9600) / 2
    });
    expect(sharedRes.warnings.some((w) => w.code === 'li_wechselmodell_info')).toBe(true);

    const lux: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'li_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2022-01', careShareA: 0 }, // 0-5 Regelbedarf 550 * 12 * 2 = 13,200
      parents: {
        a: { netAnnual: 150000, pct: 0 },
        b: { netAnnual: 30000, pct: 0 },
      },
    };
    const luxRes = calculateLiV1(lux);
    expect(luxRes.childSupport.betweenParentsTransfer?.annualAmount).toBe(13200);
    expect(luxRes.warnings.some((w) => w.code === 'li_luxusgrenze_cap')).toBe(true);
  });

  it('emits Existenzminimum warning and computes AHV-IV-FAK benefits (290 vs 340 CHF/mo) + Child-Pool', () => {
    const low: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'li_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 30000, pct: 0 },
        b: { netAnnual: 36000, pct: 0 },
      },
    };
    const lowRes = calculateLiV1(low);
    expect(lowRes.warnings.some((w) => w.code === 'li_existenzminimum_warning')).toBe(true);
    expect(lowRes.shortfalls).toHaveLength(1);

    const singleYoungBenefits = computeChildBenefitsSummary(low, lowRes);
    expect(singleYoungBenefits.country).toBe('LI');
    expect(singleYoungBenefits.items[0].amountMonthly).toBe(290);

    const threeKidsPool: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'li_v1',
      year: 2026,
      childBenefitsPoolMode: true,
      child: { id: 'child_1', birth: '2020-01', careShareA: 0.5 },
      children: [
        { id: 'child_2', birth: '2018-01', careShareA: 0.5 },
        { id: 'child_3', birth: '2014-01', careShareA: 0.5 },
      ],
      parents: {
        a: { netAnnual: 72000, pct: 0 },
        b: { netAnnual: 48000, pct: 0 },
      },
    };
    const poolRes = calculateLiV1(threeKidsPool);
    const poolBenefits = computeChildBenefitsSummary(threeKidsPool, poolRes);
    expect(poolBenefits.poolEnabled).toBe(true);
    // 3+ children -> 340 CHF/mo each = 3 * 340 * 12 = 12,240 CHF/yr
    expect(poolBenefits.totalBenefitsAnnual).toBe(12240);
  });

  it('computes LI spousal sketches (li_33 / li_40) and carries over LI + CHF to generic_v1', () => {
    const single = calculateLiV1({
      ...createDefaultV2Scenario(),
      modelId: 'li_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 }, // A: 20% - 3% = 17%
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 0, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    });
    expect(single.spousalSupport.claims[0].sketchCode).toBe('li_33');
    expect(single.warnings.some((w) => w.code === 'li_spousal_sketch_info')).toBe(true);

    const dualPayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'li_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const dual = calculateLiV1(dualPayload);
    expect(dual.spousalSupport.claims[0].sketchCode).toBe('li_40');

    const carried = carryOverNationalToGeneric(dualPayload, dual);
    expect(carried.modelId).toBe('generic_v1');
    expect(carried.child.c).toBe('LI');
    expect(carried.currency).toBe('CHF');
  });
});
