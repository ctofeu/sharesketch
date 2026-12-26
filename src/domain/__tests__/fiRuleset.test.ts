import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateFiV1 } from '../rulesets/fiRuleset';
import type { V2ScenarioPayload } from '../v2Types';

function makePayload(overrides: Partial<V2ScenarioPayload> = {}): V2ScenarioPayload {
  return {
    v: 2,
    modelId: 'fi_v1',
    year: 2026,
    child: { id: 'child_1', careShareA: 0.1, ageBracket: '3-9', c: 'FI' },
    parents: {
      a: { netAnnual: 48000, pct: 0 },
      b: { netAnnual: 24000, pct: 0 },
    },
    ...overrides,
  };
}

describe('fi_v1 ruleset', () => {
  it('computes EUR maintenance and emits info warning', () => {
    const res = calculateFiV1(makePayload());
    expect(res.currency).toBe('EUR');
    expect(res.childSupport.totalDemand).toBeGreaterThan(0);
    expect(res.warnings.some((w) => w.code === 'fi_elatusapu_info')).toBe(true);
  });

  it('supports direct_to_child, fi_30 spousal sketch, childBenefits, and 3+ parent fallback', () => {
    const direct = calculateFiV1(
      makePayload({
        child: { id: 'child_1', careShareA: 0.5, payoutMode: 'direct_to_child', ageBracket: '3-9', c: 'FI' },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 30 },
      }),
    );
    expect(direct.childSupport.direction).toBe('direct_to_child');
    expect(direct.spousalSupport.claims[0]?.sketchCode).toBe('fi_30');

    const payload = makePayload();
    const res = calculateFiV1(payload);
    const summary = computeChildBenefitsSummary(payload, res);
    expect(summary.country).toBe('FI');
    expect(summary.items[0]?.code).toBe('fi_lapsilisa');

    const multi = calculateFiV1(
      makePayload({
        extraParents: [{ id: 'parent_c', netAnnual: 24000, pct: 0 }],
        child: {
          id: 'child_1',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_b: 0.3, parent_c: 0.2 },
          parentPcts: { parent_a: 10, parent_b: 10, parent_c: 10 },
          c: 'FI',
        },
      }),
    );
    expect(multi.warnings.some((w) => w.code === 'multi_parent_national_fallback')).toBe(true);
  });
});
