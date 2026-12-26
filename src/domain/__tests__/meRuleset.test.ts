import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateMeV1 } from '../rulesets/meRuleset';
import type { V2ScenarioPayload } from '../v2Types';

function makePayload(overrides: Partial<V2ScenarioPayload> = {}): V2ScenarioPayload {
  return {
    v: 2,
    modelId: 'me_v1',
    year: 2026,
    child: { id: 'child_1', careShareA: 0.1, ageBracket: '3-9', c: 'ME' },
    parents: { a: { netAnnual: 18000, pct: 0 }, b: { netAnnual: 10000, pct: 0 } },
    ...overrides,
  };
}

describe('me_v1 ruleset', () => {
  it('computes EUR maintenance and emits info warning', () => {
    const res = calculateMeV1(makePayload());
    expect(res.currency).toBe('EUR');
    expect(res.childSupport.totalDemand).toBeGreaterThan(0);
    expect(res.warnings.some((w) => w.code === 'me_porodicni_info')).toBe(true);
  });

  it('supports direct_to_child, me_30, childBenefits, and 3+ parent fallback', () => {
    const direct = calculateMeV1(makePayload({
      child: { id: 'child_1', careShareA: 0.5, payoutMode: 'direct_to_child', ageBracket: '3-9', c: 'ME' },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 30 },
    }));
    expect(direct.childSupport.direction).toBe('direct_to_child');
    expect(direct.spousalSupport.claims[0]?.sketchCode).toBe('me_30');

    const payload = makePayload();
    const summary = computeChildBenefitsSummary(payload, calculateMeV1(payload));
    expect(summary.country).toBe('ME');
    expect(summary.items[0]?.code).toBe('me_dodatak_za_djecu');

    const multi = calculateMeV1(makePayload({
      extraParents: [{ id: 'parent_c', netAnnual: 10000, pct: 0 }],
      child: {
        id: 'child_1', careShareA: 0.5,
        parentShares: { parent_a: 0.5, parent_b: 0.3, parent_c: 0.2 },
        parentPcts: { parent_a: 10, parent_b: 10, parent_c: 10 },
        c: 'ME',
      },
    }));
    expect(multi.warnings.some((w) => w.code === 'multi_parent_national_fallback')).toBe(true);
  });
});
