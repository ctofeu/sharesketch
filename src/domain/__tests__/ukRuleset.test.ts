import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateScenarioWithAdapter } from '../rulesetAdapter';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('uk_v1 ruleset adapter (United Kingdom)', () => {
  it('computes CMS Basic rate (12% for 1 child) in GBP and HMRC Child Benefit', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'uk_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 36000, pct: 0 }, // £692.31/wk -> Basic 12% = £4,320/yr
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const res = calculateScenarioWithAdapter(scenario);
    expect(res.currency).toBe('GBP');
    expect(res.childSupport.betweenParentsTransfer?.from).toBe('parent_a');
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(4320, 1);
    expect(res.warnings.map((w) => w.code)).toContain('uk_cms_info');

    const benefits = computeChildBenefitsSummary(scenario, res);
    expect(benefits.country).toBe('GB');
    expect(benefits.currency).toBe('GBP');
    expect(benefits.items[0].code).toBe('uk_child_benefit');
    expect(benefits.items[0].amountAnnual).toBeCloseTo(26.5 * 52, 1);
  });

  it('applies Basic Plus slice, £156k CMS cap warning, and relevant other children deduction', () => {
    const high: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'uk_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 200000, pct: 0 },
        b: { netAnnual: 30000, pct: 0 },
      },
    };
    const rHigh = calculateScenarioWithAdapter(high);
    expect(rHigh.warnings.map((w) => w.code)).toContain('uk_cms_cap_info');

    const withOther: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'uk_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 36000, pct: 0, otherChildObligations: 1 }, // -11% income deduction
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const rOther = calculateScenarioWithAdapter(withOther);
    expect(rOther.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(36000 * 0.89 * 0.12, 1);
  });

  it('returns £0 transfer at 50/50 shared care and applies 2/7 reduction at ~30% care', () => {
    const equal: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'uk_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0.5 },
      parents: { a: { netAnnual: 40000, pct: 0 }, b: { netAnnual: 20000, pct: 0 } },
    };
    expect(calculateScenarioWithAdapter(equal).childSupport.betweenParentsTransfer).toBeNull();

    const shared30: V2ScenarioPayload = {
      ...equal,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0.3 },
    };
    // 40000 * 0.12 * (5/7) = 3428.57
    expect(calculateScenarioWithAdapter(shared30).childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(
      40000 * 0.12 * (5 / 7),
      1,
    );
  });

  it('supports direct_to_child, uk_30 spousal sketch, and 2-child HMRC Child Benefit rates', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'uk_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0, payoutMode: 'direct_to_child' },
      children: [{ id: 'child_2', birth: '2019-01', careShareA: 0.5 }],
      parents: {
        a: { netAnnual: 40000, pct: 0 },
        b: { netAnnual: 20000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const res = calculateScenarioWithAdapter(scenario);
    expect(res.childSupport.directChildTransfers).toHaveLength(2);
    expect(res.spousalSupport.claims[0].sketchCode).toBe('uk_30');
    const benefits = computeChildBenefitsSummary(scenario, res);
    expect(benefits.totalBenefitsAnnual).toBeCloseTo((26.5 + 17.55) * 52, 1);
  });
});
