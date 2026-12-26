import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateScenarioWithAdapter } from '../rulesetAdapter';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('ie_v1 ruleset adapter (Ireland)', () => {
  it('computes proportional child maintenance and DSP Child Benefit (140 €/mo)', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ie_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 30000, pct: 0 },
      },
    };
    const res = calculateScenarioWithAdapter(scenario);
    expect(res.currency).toBe('EUR');
    // 6-11 tier 2026: 540 * 12 = 6480; A pays 2/3 = 4320
    expect(res.childSupport.betweenParentsTransfer?.from).toBe('parent_a');
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(4320, 1);
    expect(res.warnings.map((w) => w.code)).toContain('ie_case_by_case_info');

    const benefits = computeChildBenefitsSummary(scenario, res);
    expect(benefits.country).toBe('IE');
    expect(benefits.items[0].code).toBe('ie_child_benefit');
    expect(benefits.items[0].amountAnnual).toBeCloseTo(140 * 12, 2);
  });

  it('caps outgoing support at subsistence floor and warns', () => {
    const low: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ie_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2012-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 17000, pct: 0 }, // floor 1300*12 = 15600 -> available 1400
        b: { netAnnual: 15000, pct: 0 },
      },
    };
    const res = calculateScenarioWithAdapter(low);
    expect(res.warnings.map((w) => w.code)).toContain('ie_subsistence_warning');
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(1400, 1);
  });

  it('supports direct_to_child and ie_30 spousal sketch', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ie_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2006-01', careShareA: 0, payoutMode: 'direct_to_child' },
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const res = calculateScenarioWithAdapter(scenario);
    expect(res.childSupport.directChildTransfers).toHaveLength(2);
    expect(res.spousalSupport.claims[0].sketchCode).toBe('ie_30');
    expect(res.warnings.map((w) => w.code)).toContain('ie_spousal_sketch_info');
  });

  it('omits Child Benefit for 19+ adult child', () => {
    const adult: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ie_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2005-01', careShareA: 0.5 },
      parents: { a: { netAnnual: 40000, pct: 0 }, b: { netAnnual: 40000, pct: 0 } },
    };
    const res = calculateScenarioWithAdapter(adult);
    expect(computeChildBenefitsSummary(adult, res).items).toHaveLength(0);
  });
});
