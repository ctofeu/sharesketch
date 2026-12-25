import { describe, expect, it } from 'vitest';
import { computeSpecialNeedsSummary } from '../specialNeeds';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('computeSpecialNeedsSummary', () => {
  it('returns empty summary when no specialNeedsAnnual is set', () => {
    const res = computeSpecialNeedsSummary(createDefaultV2Scenario(), 'EUR');
    expect(res.items).toHaveLength(0);
    expect(res.totalAnnual).toBe(0);
    expect(res.totalMonthly).toBe(0);
    expect(res.totalsByParent).toEqual({});
  });

  it('splits Sonderbedarf proportionally by net income across 2 parents', () => {
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: { id: 'child_1', careShareA: 0.5, specialNeedsAnnual: 1200 },
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 20000, pct: 0 },
      },
    };
    const res = computeSpecialNeedsSummary(payload, 'EUR');
    expect(res.totalAnnual).toBe(1200);
    expect(res.totalMonthly).toBe(100);
    expect(res.items[0].shares).toEqual([
      { parentId: 'parent_a', sharePct: 75, annualAmount: 900, monthlyAmount: 75 },
      { parentId: 'parent_b', sharePct: 25, annualAmount: 300, monthlyAmount: 25 },
    ]);
  });

  it('falls back to equal split when all participating parents have 0 net income', () => {
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: { id: 'child_1', careShareA: 0.5, specialNeedsAnnual: 1000 },
      parents: {
        a: { netAnnual: 0, pct: 0 },
        b: { netAnnual: 0, pct: 0 },
      },
    };
    const res = computeSpecialNeedsSummary(payload, 'CHF');
    expect(res.currency).toBe('CHF');
    expect(res.items[0].shares[0].annualAmount).toBe(500);
    expect(res.items[0].shares[1].annualAmount).toBe(500);
  });

  it('supports 3-parent co-parenting and patchwork multi-child parent totals', () => {
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        careShareA: 0.5,
        specialNeedsAnnual: 900,
        parentShares: { parent_a: 0.5, parent_b: 0.5 },
      },
      children: [
        {
          id: 'child_2',
          careShareA: 0.5,
          specialNeedsAnnual: 1000,
          parentShares: { parent_a: 0.4, parent_b: 0.3, parent_c: 0.3 },
        },
      ],
      parents: {
        a: { netAnnual: 50000, pct: 0 },
        b: { netAnnual: 25000, pct: 0 },
      },
      extraParents: [{ id: 'parent_c', netAnnual: 25000, pct: 0 }],
    };
    const res = computeSpecialNeedsSummary(payload, 'EUR');
    expect(res.totalAnnual).toBe(1900);
    // child_1: A 2/3 (600), B 1/3 (300)
    // child_2: A 50% (500), B 25% (250), C 25% (250)
    expect(res.totalsByParent).toEqual({
      parent_a: 1100,
      parent_b: 550,
      parent_c: 250,
    });
  });
});
