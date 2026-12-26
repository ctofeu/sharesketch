import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateScenarioWithAdapter } from '../rulesetAdapter';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('nl_v1 ruleset adapter (Netherlands)', () => {
  it('computes Tremanormen behoefte, draagkracht, zorgkorting, and SVB Kinderbijslag', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'nl_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0.2 }, // 10 yrs -> 6-11 tier, 15% zorgkorting
      parents: {
        a: { netAnnual: 48000, pct: 0 },
        b: { netAnnual: 30000, pct: 0 },
      },
    };
    const res = calculateScenarioWithAdapter(scenario);
    expect(res.currency).toBe('EUR');
    expect(res.childSupport.betweenParentsTransfer?.from).toBe('parent_a');
    expect(res.warnings.map((w) => w.code)).toContain('nl_tremanormen_info');

    const benefits = computeChildBenefitsSummary(scenario, res);
    expect(benefits.country).toBe('NL');
    expect(benefits.items[0].code).toBe('nl_kinderbijslag');
    expect(benefits.items[0].amountAnnual).toBeCloseTo(119.43 * 12, 1);
  });

  it('detects draagkracht shortfall and caps proportionally when combined draagkracht is low', () => {
    const low: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'nl_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 18000, pct: 0 }, // minimum draagkracht 25/mo
        b: { netAnnual: 12000, pct: 0 }, // minimum draagkracht 25/mo
      },
    };
    const res = calculateScenarioWithAdapter(low);
    expect(res.warnings.map((w) => w.code)).toContain('nl_draagkracht_shortfall');
    expect(res.shortfalls?.length).toBeGreaterThan(0);
    expect(res.childSupport.totalDemand).toBeCloseTo(600, 1);
  });

  it('reduces per-child draagkracht when parent has competing obligations and supports nl_30 spousal sketch', () => {
    const base: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'nl_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2014-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const withExtra: V2ScenarioPayload = {
      ...base,
      parents: {
        a: { netAnnual: 60000, pct: 0, otherChildObligations: 2 },
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const rBase = calculateScenarioWithAdapter(base);
    const rExt = calculateScenarioWithAdapter(withExtra);
    expect(rExt.childSupport.contributionA).toBeLessThan(rBase.childSupport.contributionA);
    expect(rBase.spousalSupport.claims[0].sketchCode).toBe('nl_30');
    expect(rBase.warnings.map((w) => w.code)).toContain('nl_spousal_sketch_info');
  });

  it('supports direct_to_child and excludes Kinderbijslag for 18+ child', () => {
    const adult: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'nl_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2005-01', careShareA: 0, payoutMode: 'direct_to_child' },
      parents: {
        a: { netAnnual: 50000, pct: 0 },
        b: { netAnnual: 30000, pct: 0 },
      },
    };
    const res = calculateScenarioWithAdapter(adult);
    expect(res.childSupport.directChildTransfers.length).toBeGreaterThan(0);
    expect(computeChildBenefitsSummary(adult, res).items).toHaveLength(0);
  });
});
