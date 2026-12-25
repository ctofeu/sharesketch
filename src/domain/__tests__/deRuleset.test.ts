import { describe, expect, it } from 'vitest';
import { calculateDeV1 } from '../rulesets/deRuleset';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('DE ruleset adapter (de_v1)', () => {
  it('case 1: Residenzmodell 1 child age 8 (+1 Höherstufung to Gr. 5) -> 540.50/mo (6,486/yr)', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 36000, pct: 0 }, // 3000/mo -> Gr. 4 -> +1 = Gr. 5
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const res = calculateDeV1(scenario);
    expect(res.currency).toBe('EUR');
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(6486, 2);
  });

  it('case 2: 2 children (ages 4 & 13) standard Gr. 4 -> 1,051/mo (12,612/yr)', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2022-01', careShareA: 0 },
      children: [{ id: 'child_2', birth: '2013-01', careShareA: 0 }],
      parents: {
        a: { netAnnual: 37200, pct: 0 }, // 3100/mo Gr. 4
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const res = calculateDeV1(scenario);
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(12612, 2);
  });

  it('case 3: Wechselmodell 50/50 (BGH combined income Gr. 12)', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0.5, benefitRecipient: 'parent_b' },
      parents: {
        a: { netAnnual: 48000, pct: 0 }, // 4000/mo (excess 2250 -> 75%)
        b: { netAnnual: 30000, pct: 0 }, // 2500/mo (excess 750 -> 25%)
      },
    };
    const res = calculateDeV1(scenario);
    // Demand Gr. 12 Tier 2 = 983; A share 75% - care 50% = 245.75; minus 1/2 KG (129.50) = 116.25/mo
    expect(res.childSupport.betweenParentsTransfer?.from).toBe('parent_a');
    expect(res.childSupport.betweenParentsTransfer?.monthlyAmount).toBeCloseTo(116.25, 2);
  });

  it('case 4: adult 18+ direct_to_child splits demand minus full Kindergeld', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2006-01', careShareA: 0.5, payoutMode: 'direct_to_child' },
      parents: {
        a: { netAnnual: 42000, pct: 0 }, // 3500/mo (excess 1750 -> 70%)
        b: { netAnnual: 30000, pct: 0 }, // 2500/mo (excess 750 -> 30%)
      },
    };
    const res = calculateDeV1(scenario);
    // Gr. 11 Tier 4 = 1173 - 259 = 914/mo -> A: 639.80, B: 274.20
    expect(res.childSupport.directChildTransfers).toHaveLength(2);
    expect(res.childSupport.directChildTransfers[0].monthlyAmount).toBeCloseTo(639.8, 2);
    expect(res.childSupport.directChildTransfers[1].monthlyAmount).toBeCloseTo(274.2, 2);
  });

  it('case 5: Mangelfall scales proportionally to preserve Selbstbehalt', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2022-01', careShareA: 0 },
      children: [{ id: 'child_2', birth: '2018-01', careShareA: 0 }],
      parents: {
        a: { netAnnual: 22800, pct: 0, employmentStatus: 'employed' }, // 1900/mo -> avail 450/mo
        b: { netAnnual: 18000, pct: 0 },
      },
    };
    const res = calculateDeV1(scenario);
    expect(res.childSupport.betweenParentsTransfer?.monthlyAmount).toBeCloseTo(450, 2);
    expect(res.shortfalls).toHaveLength(1);
    expect(res.shortfalls?.[0].scalingFactor).toBeCloseTo(450 / 785, 3);
    expect(res.warnings.some((w) => w.code === 'de_mangelfall_scaling')).toBe(true);
    const anspannung = res.warnings.find((w) => w.code === 'de_anspannung_info');
    expect(anspannung?.severity).toBe('warning');
    expect(res.warnings.some((w) => w.code === 'de_sonderbedarf_info')).toBe(true);
  });

  it('emits de_anspannung_info warning for not_employed parent with minor child', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 24000, pct: 0, employmentStatus: 'not_employed' },
        b: { netAnnual: 30000, pct: 0 },
      },
    };
    const res = calculateDeV1(scenario);
    const anspannung = res.warnings.find((w) => w.code === 'de_anspannung_info');
    expect(anspannung?.severity).toBe('warning');
    expect(anspannung?.params?.parentIds).toContain('parent_a');
  });

  it('computes DE spousal sketches (45% employed vs 50% not_employed) and Selbstbehalt warning', () => {
    const employed = calculateDeV1({
      ...createDefaultV2Scenario(),
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 60000, pct: 0, employmentStatus: 'employed' },
        b: { netAnnual: 24000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    });
    const diffEmp = Math.abs(
      employed.spousalSupport.postChildBaseA - employed.spousalSupport.postChildBaseB,
    );
    expect(employed.spousalSupport.claims[0].sketchCode).toBe('de_45');
    expect(employed.spousalSupport.transfer?.annualAmount).toBeCloseTo(diffEmp * 0.45, 2);
    expect(employed.warnings.some((w) => w.code === 'de_spousal_sketch_info')).toBe(true);

    const notEmployed = calculateDeV1({
      ...createDefaultV2Scenario(),
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 30000, pct: 0, employmentStatus: 'not_employed' },
        b: { netAnnual: 0, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    });
    const diffNotEmp = Math.abs(
      notEmployed.spousalSupport.postChildBaseA - notEmployed.spousalSupport.postChildBaseB,
    );
    expect(notEmployed.spousalSupport.claims[0].sketchCode).toBe('de_50');
    expect(notEmployed.spousalSupport.transfer?.annualAmount).toBeCloseTo(diffNotEmp * 0.5, 2);
    expect(notEmployed.warnings.some((w) => w.code === 'de_spousal_selbstbehalt_info')).toBe(true);
  });
});
