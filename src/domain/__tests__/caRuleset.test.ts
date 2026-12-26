import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateCaV1 } from '../rulesets/caRuleset';
import { resolveCaCcbAnnual, resolveCaTable } from '../rulesets/tables/caTables';
import type { V2ScenarioPayload } from '../v2Types';

function makePayload(overrides: Partial<V2ScenarioPayload> = {}): V2ScenarioPayload {
  return {
    v: 2,
    modelId: 'ca_v1',
    year: 2026,
    child: { id: 'child_1', careShareA: 0.2, ageBracket: '3-9', c: 'CA' },
    parents: {
      a: { netAnnual: 80000, pct: 0 },
      b: { netAnnual: 40000, pct: 0 },
    },
    ...overrides,
  };
}

describe('ca_v1 ruleset', () => {
  it('computes CAD table orientation for sole custody and s. 9 set-off at >=40% care', () => {
    const sole = calculateCaV1(makePayload());
    expect(sole.currency).toBe('CAD');
    expect(sole.childSupport.direction).toBe('a_to_b');
    expect(sole.childSupport.betweenParentsTransfer?.annualAmount).toBeGreaterThan(6000);
    expect(sole.warnings.some((w) => w.code === 'ca_guidelines_info')).toBe(true);

    const shared = calculateCaV1(
      makePayload({ child: { id: 'child_1', careShareA: 0.5, ageBracket: '3-9', c: 'CA' } }),
    );
    expect(shared.childSupport.betweenParentsTransfer?.annualAmount).toBeLessThan(
      sole.childSupport.betweenParentsTransfer!.annualAmount,
    );
  });

  it('supports s. 7 childcare sharing, low-income warning, direct_to_child, and ca_30 spousal sketch', () => {
    const low = calculateCaV1(
      makePayload({
        parents: { a: { netAnnual: 12000, pct: 0 }, b: { netAnnual: 50000, pct: 0 } },
      }),
    );
    expect(low.warnings.some((w) => w.code === 'ca_subsistence_warning')).toBe(true);

    const direct = calculateCaV1(
      makePayload({
        child: {
          id: 'child_1',
          careShareA: 0.5,
          payoutMode: 'direct_to_child',
          childcareCostAnnual: 6000,
          ageBracket: '3-9',
          c: 'CA',
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 30 },
      }),
    );
    expect(direct.childSupport.direction).toBe('direct_to_child');
    expect(direct.spousalSupport.claims[0]?.sketchCode).toBe('ca_30');
    expect(direct.warnings.some((w) => w.code === 'ca_spousal_sketch_info')).toBe(true);
  });

  it('uses CRA CCB rates under 6 vs 6-17 in childBenefits summary', () => {
    const { table } = resolveCaTable(2026);
    expect(resolveCaCcbAnnual(table, 3)).toBe(7997);
    expect(resolveCaCcbAnnual(table, 10)).toBe(6748);
    expect(resolveCaCcbAnnual(table, 18)).toBe(0);

    const payload = makePayload({ child: { id: 'child_1', careShareA: 0.2, birth: '2022', c: 'CA' } });
    const res = calculateCaV1(payload);
    const summary = computeChildBenefitsSummary(payload, res);
    expect(summary.country).toBe('CA');
    expect(summary.items[0]?.code).toBe('ca_canada_child_benefit');
    expect(summary.items[0]?.amountAnnual).toBe(7997);
  });

  it('falls back proportionally for 3+ parents', () => {
    const res = calculateCaV1(
      makePayload({
        extraParents: [{ id: 'parent_c', netAnnual: 30000, pct: 0 }],
        child: {
          id: 'child_1',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_b: 0.3, parent_c: 0.2 },
          parentPcts: { parent_a: 10, parent_b: 10, parent_c: 10 },
          c: 'CA',
        },
      }),
    );
    expect(res.warnings.some((w) => w.code === 'multi_parent_national_fallback')).toBe(true);
  });
});
