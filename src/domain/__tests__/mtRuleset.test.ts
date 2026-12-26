import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateScenarioWithAdapter } from '../rulesetAdapter';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('mt_v1 ruleset adapter (Malta)', () => {
  it('computes proportional child maintenance and Children’s Allowance', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'mt_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 30000, pct: 0 },
        b: { netAnnual: 15000, pct: 0 },
      },
    };
    const res = calculateScenarioWithAdapter(scenario);
    expect(res.currency).toBe('EUR');
    // 6-11 tier 2026: 405 * 12 = 4860; A pays 2/3 = 3240
    expect(res.childSupport.betweenParentsTransfer?.from).toBe('parent_a');
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(3240, 1);
    expect(res.warnings.map((w) => w.code)).toContain('mt_case_by_case_info');

    const benefits = computeChildBenefitsSummary(scenario, res);
    expect(benefits.country).toBe('MT');
    expect(benefits.items[0].code).toBe('mt_childrens_allowance');
    expect(benefits.items[0].amountAnnual).toBeCloseTo(58.33 * 12, 1);
  });

  it('caps outgoing support at Malta subsistence floor and warns', () => {
    const low: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'mt_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2012-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 13000, pct: 0 }, // floor 980*12 = 11760 -> available 1240
        b: { netAnnual: 12000, pct: 0 },
      },
    };
    const res = calculateScenarioWithAdapter(low);
    expect(res.warnings.map((w) => w.code)).toContain('mt_subsistence_warning');
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(1240, 1);
  });

  it('supports direct_to_child and mt_30 spousal sketch', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'mt_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2006-01', careShareA: 0, payoutMode: 'direct_to_child' },
      parents: {
        a: { netAnnual: 40000, pct: 0 },
        b: { netAnnual: 20000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const res = calculateScenarioWithAdapter(scenario);
    expect(res.childSupport.directChildTransfers).toHaveLength(2);
    expect(res.spousalSupport.claims[0].sketchCode).toBe('mt_30');
    expect(res.warnings.map((w) => w.code)).toContain('mt_spousal_sketch_info');
  });

  it('omits Children’s Allowance for 18+ adult child', () => {
    const adult: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'mt_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2007-01', careShareA: 0.5 },
      parents: { a: { netAnnual: 30000, pct: 0 }, b: { netAnnual: 30000, pct: 0 } },
    };
    const res = calculateScenarioWithAdapter(adult);
    expect(computeChildBenefitsSummary(adult, res).items).toHaveLength(0);
  });
});
