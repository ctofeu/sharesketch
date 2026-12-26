import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateHrV1 } from '../rulesets/hrRuleset';
import type { V2ScenarioPayload } from '../v2Types';

function makePayload(overrides: Partial<V2ScenarioPayload> = {}): V2ScenarioPayload {
  return {
    v: 2,
    modelId: 'hr_v1',
    year: 2026,
    child: { id: 'child_1', careShareA: 0.1, ageBracket: '3-9', c: 'HR' },
    parents: { a: { netAnnual: 22000, pct: 0 }, b: { netAnnual: 14000, pct: 0 } },
    ...overrides,
  };
}

describe('hr_v1 ruleset', () => {
  it('computes EUR maintenance and emits info warning', () => {
    const res = calculateHrV1(makePayload());
    expect(res.currency).toBe('EUR');
    expect(res.childSupport.totalDemand).toBeGreaterThan(0);
    expect(res.warnings.some((w) => w.code === 'hr_obiteljski_info')).toBe(true);
  });

  it('supports direct_to_child, hr_30, childBenefits, and 3+ parent fallback', () => {
    const direct = calculateHrV1(makePayload({
      child: { id: 'child_1', careShareA: 0.5, payoutMode: 'direct_to_child', ageBracket: '3-9', c: 'HR' },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 30 },
    }));
    expect(direct.childSupport.direction).toBe('direct_to_child');
    expect(direct.spousalSupport.claims[0]?.sketchCode).toBe('hr_30');

    const payload = makePayload();
    const summary = computeChildBenefitsSummary(payload, calculateHrV1(payload));
    expect(summary.country).toBe('HR');
    expect(summary.items[0]?.code).toBe('hr_doplatak_za_djecu');

    const multi = calculateHrV1(makePayload({
      extraParents: [{ id: 'parent_c', netAnnual: 14000, pct: 0 }],
      child: {
        id: 'child_1', careShareA: 0.5,
        parentShares: { parent_a: 0.5, parent_b: 0.3, parent_c: 0.2 },
        parentPcts: { parent_a: 10, parent_b: 10, parent_c: 10 },
        c: 'HR',
      },
    }));
    expect(multi.warnings.some((w) => w.code === 'multi_parent_national_fallback')).toBe(true);
  });
});
