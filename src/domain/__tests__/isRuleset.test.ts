import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateIsV1 } from '../rulesets/isRuleset';
import type { V2ScenarioPayload } from '../v2Types';

function makePayload(overrides: Partial<V2ScenarioPayload> = {}): V2ScenarioPayload {
  return {
    v: 2,
    modelId: 'is_v1',
    year: 2026,
    child: { id: 'child_1', careShareA: 0.1, ageBracket: '3-9', c: 'IS' },
    parents: {
      a: { netAnnual: 7200000, pct: 0 },
      b: { netAnnual: 4200000, pct: 0 },
    },
    ...overrides,
  };
}

describe('is_v1 ruleset', () => {
  it('computes ISK maintenance and emits info warning', () => {
    const res = calculateIsV1(makePayload());
    expect(res.currency).toBe('ISK');
    expect(res.childSupport.totalDemand).toBeGreaterThan(0);
    expect(res.warnings.some((w) => w.code === 'is_medlag_info')).toBe(true);
  });

  it('supports direct_to_child, is_30 spousal sketch, childBenefits, and 3+ parent fallback', () => {
    const direct = calculateIsV1(
      makePayload({
        child: { id: 'child_1', careShareA: 0.5, payoutMode: 'direct_to_child', ageBracket: '3-9', c: 'IS' },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 30 },
      }),
    );
    expect(direct.childSupport.direction).toBe('direct_to_child');
    expect(direct.spousalSupport.claims[0]?.sketchCode).toBe('is_30');

    const payload = makePayload();
    const res = calculateIsV1(payload);
    const summary = computeChildBenefitsSummary(payload, res);
    expect(summary.country).toBe('IS');
    expect(summary.items[0]?.code).toBe('is_barnabatur');

    const multi = calculateIsV1(
      makePayload({
        extraParents: [{ id: 'parent_c', netAnnual: 4200000, pct: 0 }],
        child: {
          id: 'child_1',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_b: 0.3, parent_c: 0.2 },
          parentPcts: { parent_a: 10, parent_b: 10, parent_c: 10 },
          c: 'IS',
        },
      }),
    );
    expect(multi.warnings.some((w) => w.code === 'multi_parent_national_fallback')).toBe(true);
  });
});
