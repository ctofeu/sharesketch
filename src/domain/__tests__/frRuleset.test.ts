import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateScenarioWithAdapter } from '../rulesetAdapter';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('fr_v1 ruleset adapter (France)', () => {
  it('computes Table de référence support above RSA socle and notes CAF starts at 2 children', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'fr_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 36000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const res = calculateScenarioWithAdapter(scenario);
    expect(res.currency).toBe('EUR');
    // A disp = 36000 - 646*12 = 28248; reduit (0% care), 1 child => 18% = 5084.64
    expect(res.childSupport.contributionA).toBeCloseTo(28248 * 0.18, 2);
    expect(res.childSupport.betweenParentsTransfer?.from).toBe('parent_a');
    expect(res.warnings.map((w) => w.code)).toContain('fr_caf_from_two_children_info');

    const benefits = computeChildBenefitsSummary(scenario, res);
    expect(benefits.country).toBe('FR');
    expect(benefits.items).toHaveLength(0);
  });

  it('applies competing child obligations tier and computes CAF Allocations familiales for 2 children', () => {
    const twoKids: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'fr_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0.5 },
      children: [{ id: 'child_2', birth: '2019-01', careShareA: 0.5 }],
      parents: {
        a: { netAnnual: 40000, pct: 0 },
        b: { netAnnual: 20000, pct: 0 },
      },
    };
    const res = calculateScenarioWithAdapter(twoKids);
    // alterne (50% care), 2 children => 7.8%
    expect(res.childSupport.perChild[0].parentBreakdown.parent_a.pct).toBeCloseTo(7.8, 1);
    expect(res.warnings.map((w) => w.code)).not.toContain('fr_caf_from_two_children_info');

    const benefits = computeChildBenefitsSummary(twoKids, res);
    expect(benefits.items).toHaveLength(2);
    // 151.05 / 2 rounds to 75.53 EUR/mo per child => 75.53 * 12 * 2 = 1812.72
    expect(benefits.totalBenefitsAnnual).toBeCloseTo(75.53 * 24, 2);
  });

  it('triggers RSA socle subsistence warning and supports direct_to_child + fr_30 spousal sketch', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'fr_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2006-01', careShareA: 0, payoutMode: 'direct_to_child' },
      parents: {
        a: { netAnnual: 8000, pct: 0 }, // barely above RSA (7752)
        b: { netAnnual: 30000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const res = calculateScenarioWithAdapter(scenario);
    expect(res.childSupport.directChildTransfers.length).toBeGreaterThan(0);
    expect(res.spousalSupport.claims[0].sketchCode).toBe('fr_30');
    expect(res.warnings.map((w) => w.code)).toContain('fr_spousal_sketch_info');
  });

  it('handles 3-parent fallback and external child obligations count', () => {
    const withExternal: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'fr_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 36000, pct: 0, otherChildObligations: 2 }, // total 3 kids -> 13.3%
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const resExt = calculateScenarioWithAdapter(withExternal);
    expect(resExt.childSupport.perChild[0].parentBreakdown.parent_a.pct).toBeCloseTo(13.3, 1);

    const threeParents: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'fr_v1',
      year: 2026,
      child: {
        id: 'child_1',
        birth: '2016-01',
        careShareA: 0.4,
        parentShares: { parent_a: 0.4, parent_b: 0.4, parent_c: 0.2 },
      },
      extraParents: [{ id: 'parent_c', netAnnual: 30000, pct: 10 }],
    };
    expect(calculateScenarioWithAdapter(threeParents).warnings.map((w) => w.code)).toContain(
      'multi_parent_national_fallback',
    );
  });
});
