import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateEsV1 } from '../rulesets/esRuleset';
import type { V2ScenarioPayload } from '../v2Types';

function makePayload(overrides: Partial<V2ScenarioPayload> = {}): V2ScenarioPayload {
  return {
    v: 2,
    modelId: 'es_v1',
    year: 2026,
    child: { id: 'child_1', careShareA: 0.2, ageBracket: '3-9', c: 'ES' },
    parents: {
      a: { netAnnual: 36000, pct: 0 },
      b: { netAnnual: 18000, pct: 0 },
    },
    ...overrides,
  };
}

describe('es_v1 ruleset', () => {
  it('computes EUR maintenance and emits info warning', () => {
    const res = calculateEsV1(makePayload());
    expect(res.currency).toBe('EUR');
    expect(res.childSupport.totalDemand).toBeGreaterThan(0);
    expect(res.warnings.some((w) => w.code === 'es_cgpj_info')).toBe(true);
  });

  it('supports direct_to_child, es_30 spousal sketch, childBenefits, and 3+ parent fallback', () => {
    const direct = calculateEsV1(
      makePayload({
        child: { id: 'child_1', careShareA: 0.5, payoutMode: 'direct_to_child', ageBracket: '3-9', c: 'ES' },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 30 },
      }),
    );
    expect(direct.childSupport.direction).toBe('direct_to_child');
    expect(direct.spousalSupport.claims[0]?.sketchCode).toBe('es_30');

    const payload = makePayload();
    const res = calculateEsV1(payload);
    const summary = computeChildBenefitsSummary(payload, res);
    expect(summary.country).toBe('ES');
    expect(summary.items[0]?.code).toBe('es_complemento_infancia');

    const multi = calculateEsV1(
      makePayload({
        extraParents: [{ id: 'parent_c', netAnnual: 18000, pct: 0 }],
        child: {
          id: 'child_1',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_b: 0.3, parent_c: 0.2 },
          parentPcts: { parent_a: 10, parent_b: 10, parent_c: 10 },
          c: 'ES',
        },
      }),
    );
    expect(multi.warnings.some((w) => w.code === 'multi_parent_national_fallback')).toBe(true);
  });
});
