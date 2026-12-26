import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateAuV1 } from '../rulesets/auRuleset';
import {
  resolveAuCostPctFromCare,
  resolveAuFtbPartABaseAnnual,
  resolveAuTable,
} from '../rulesets/tables/auTables';
import type { V2ScenarioPayload } from '../v2Types';

function makePayload(overrides: Partial<V2ScenarioPayload> = {}): V2ScenarioPayload {
  return {
    v: 2,
    modelId: 'au_v1',
    year: 2026,
    child: { id: 'child_1', careShareA: 0.1, ageBracket: '3-9', c: 'AU' },
    parents: {
      a: { netAnnual: 95000, pct: 0 },
      b: { netAnnual: 55000, pct: 0 },
    },
    ...overrides,
  };
}

describe('au_v1 ruleset', () => {
  it('applies Services Australia 8-step formula with self-support and care-to-cost curve', () => {
    expect(resolveAuCostPctFromCare(0.1)).toBe(0);
    expect(resolveAuCostPctFromCare(0.25)).toBe(0.24);
    expect(resolveAuCostPctFromCare(0.5)).toBe(0.5);
    expect(resolveAuCostPctFromCare(0.9)).toBe(1);

    const sole = calculateAuV1(makePayload());
    expect(sole.currency).toBe('AUD');
    expect(sole.childSupport.direction).toBe('a_to_b');
    expect(sole.childSupport.betweenParentsTransfer?.annualAmount).toBeGreaterThan(5000);
    expect(sole.warnings.some((w) => w.code === 'au_services_australia_info')).toBe(true);

    const older = calculateAuV1(
      makePayload({ child: { id: 'child_1', careShareA: 0.1, ageBracket: '10-18', c: 'AU' } }),
    );
    expect(older.childSupport.totalDemand).toBeGreaterThan(sole.childSupport.totalDemand);
  });

  it('warns at/below self-support amount, supports direct_to_child, and au_30 spousal sketch', () => {
    const low = calculateAuV1(
      makePayload({
        parents: { a: { netAnnual: 25000, pct: 0 }, b: { netAnnual: 60000, pct: 0 } },
      }),
    );
    expect(low.warnings.some((w) => w.code === 'au_self_support_warning')).toBe(true);

    const direct = calculateAuV1(
      makePayload({
        child: {
          id: 'child_1',
          careShareA: 0.5,
          payoutMode: 'direct_to_child',
          ageBracket: '3-9',
          c: 'AU',
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 30 },
      }),
    );
    expect(direct.childSupport.direction).toBe('direct_to_child');
    expect(direct.spousalSupport.claims[0]?.sketchCode).toBe('au_30');
    expect(direct.warnings.some((w) => w.code === 'au_spousal_sketch_info')).toBe(true);
  });

  it('computes FTB Part A base rate under 18 in childBenefits summary', () => {
    const { table } = resolveAuTable(2026);
    expect(resolveAuFtbPartABaseAnnual(table, 10)).toBe(1952.75);
    expect(resolveAuFtbPartABaseAnnual(table, 18)).toBe(0);

    const payload = makePayload();
    const res = calculateAuV1(payload);
    const summary = computeChildBenefitsSummary(payload, res);
    expect(summary.country).toBe('AU');
    expect(summary.items[0]?.code).toBe('au_family_tax_benefit');
    expect(summary.items[0]?.amountAnnual).toBe(1952.75);
  });

  it('falls back proportionally for 3+ parents', () => {
    const res = calculateAuV1(
      makePayload({
        extraParents: [{ id: 'parent_c', netAnnual: 30000, pct: 0 }],
        child: {
          id: 'child_1',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_b: 0.3, parent_c: 0.2 },
          parentPcts: { parent_a: 10, parent_b: 10, parent_c: 10 },
          c: 'AU',
        },
      }),
    );
    expect(res.warnings.some((w) => w.code === 'multi_parent_national_fallback')).toBe(true);
  });
});
