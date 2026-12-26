import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateScenarioWithAdapter } from '../rulesetAdapter';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('us_v1 ruleset adapter (United States)', () => {
  it('computes general Income Shares sketch in USD and IRS Child Tax Credit (< 17)', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'us_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 }, // age 10 < 17
      parents: {
        a: { netAnnual: 80000, pct: 0 },
        b: { netAnnual: 40000, pct: 0 },
      },
    };
    const res = calculateScenarioWithAdapter(scenario);
    expect(res.currency).toBe('USD');
    expect(res.childSupport.betweenParentsTransfer?.from).toBe('parent_a');
    expect(res.warnings.map((w) => w.code)).toContain('us_state_law_info');

    const benefits = computeChildBenefitsSummary(scenario, res);
    expect(benefits.country).toBe('US');
    expect(benefits.currency).toBe('USD');
    expect(benefits.items[0].code).toBe('us_child_tax_credit');
    expect(benefits.items[0].amountAnnual).toBe(2200);
  });

  it('applies local-only US-TX percentage-of-obligor and US-NY CSSA guidelines', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'us_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 100000, pct: 0 },
        b: { netAnnual: 50000, pct: 0 },
      },
    };
    const rTx = calculateScenarioWithAdapter(scenario, { localRegion: 'US-TX' });
    expect(rTx.warnings.map((w) => w.code)).toContain('us_state_guideline_local');
    // TX obligor A 20% = 20000
    expect(rTx.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(20000, 1);

    const rNy = calculateScenarioWithAdapter(scenario, { localRegion: 'US-NY' });
    expect(rNy.warnings.map((w) => w.code)).toContain('us_state_guideline_local');
    // NY combined 150000 < cap 193000 -> 17% = 25500 -> A 2/3 = 17000
    expect(rNy.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(17000, 1);
  });

  it('enforces self-support reserve floor and supports us_30 alimony sketch', () => {
    const low: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'us_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 18000, pct: 0 }, // reserve 1340*12 = 16080 -> available 1920
        b: { netAnnual: 12000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const res = calculateScenarioWithAdapter(low);
    expect(res.warnings.map((w) => w.code)).toContain('us_subsistence_warning');
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(1920, 1);
    expect(res.spousalSupport.claims[0].sketchCode).toBe('us_30');
  });

  it('omits IRS Child Tax Credit for 17+ child and supports direct_to_child', () => {
    const teen: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'us_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2008-01', careShareA: 0, payoutMode: 'direct_to_child' }, // age 18
      parents: { a: { netAnnual: 60000, pct: 0 }, b: { netAnnual: 30000, pct: 0 } },
    };
    const res = calculateScenarioWithAdapter(teen);
    expect(res.childSupport.directChildTransfers).toHaveLength(2);
    expect(computeChildBenefitsSummary(teen, res).items).toHaveLength(0);
  });
});
