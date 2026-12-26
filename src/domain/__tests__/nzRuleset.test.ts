import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateNzV1 } from '../rulesets/nzRuleset';
import type { V2ScenarioPayload } from '../v2Types';

function makePayload(overrides: Partial<V2ScenarioPayload> = {}): V2ScenarioPayload {
  return {
    v: 2,
    modelId: 'nz_v1',
    year: 2026,
    child: { id: 'child_1', careShareA: 0.1, ageBracket: '3-9', c: 'NZ' },
    parents: {
      a: { netAnnual: 90000, pct: 0 },
      b: { netAnnual: 45000, pct: 0 },
    },
    ...overrides,
  };
}

describe('nz_v1 ruleset', () => {
  it('computes NZD maintenance and emits info warning', () => {
    const res = calculateNzV1(makePayload());
    expect(res.currency).toBe('NZD');
    expect(res.childSupport.totalDemand).toBeGreaterThan(0);
    expect(res.warnings.some((w) => w.code === 'nz_ird_info')).toBe(true);
  });

  it('supports direct_to_child, nz_30 spousal sketch, childBenefits, and 3+ parent fallback', () => {
    const direct = calculateNzV1(
      makePayload({
        child: { id: 'child_1', careShareA: 0.5, payoutMode: 'direct_to_child', ageBracket: '3-9', c: 'NZ' },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 30 },
      }),
    );
    expect(direct.childSupport.direction).toBe('direct_to_child');
    expect(direct.spousalSupport.claims[0]?.sketchCode).toBe('nz_30');

    const payload = makePayload();
    const res = calculateNzV1(payload);
    const summary = computeChildBenefitsSummary(payload, res);
    expect(summary.country).toBe('NZ');
    expect(summary.items[0]?.code).toBe('nz_family_tax_credit');

    const multi = calculateNzV1(
      makePayload({
        extraParents: [{ id: 'parent_c', netAnnual: 45000, pct: 0 }],
        child: {
          id: 'child_1',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_b: 0.3, parent_c: 0.2 },
          parentPcts: { parent_a: 10, parent_b: 10, parent_c: 10 },
          c: 'NZ',
        },
      }),
    );
    expect(multi.warnings.some((w) => w.code === 'multi_parent_national_fallback')).toBe(true);
  });
});
