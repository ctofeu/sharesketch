import { describe, expect, it } from 'vitest';
import {
  addParentToChildShares,
  normalizeParentRatioMap,
  removeChildAndRenumber,
  removeParentAndRenumber,
  removeParentFromChildShares,
  removeSpousalAndRenumber,
} from '../v2Mutations';
import {
  createDefaultV2Scenario,
  getAllV2Children,
  getAllV2Parents,
  type V2ScenarioPayload,
} from '../v2Types';

describe('v2Mutations', () => {
  it('normalizes arbitrary ratios into exact sum-1 shares without rounding drift', () => {
    const shares = normalizeParentRatioMap({ parent_a: 20, parent_b: 20, parent_c: 10 });
    expect(shares).toEqual({ parent_a: 0.4, parent_b: 0.4, parent_c: 0.2 });

    const thirds = normalizeParentRatioMap({ parent_a: 1, parent_b: 1, parent_c: 1 });
    expect(thirds).not.toBeNull();
    if (thirds) {
      const sum = thirds.parent_a + thirds.parent_b + thirds.parent_c;
      expect(Math.abs(sum - 1)).toBeLessThan(1e-9);
    }

    expect(normalizeParentRatioMap({ parent_a: 0, parent_b: 0 })).toBeNull();
    expect(normalizeParentRatioMap({ parent_a: -1, parent_b: 5 })).toBeNull();
  });

  it('adds a new parent with share 0 without altering existing shares and keeps sorted keys', () => {
    const next = addParentToChildShares({ parent_b: 0.4, parent_a: 0.6 }, 'parent_c');
    expect(next).toEqual({ parent_a: 0.6, parent_b: 0.4, parent_c: 0 });
    expect(Object.keys(next)).toEqual(['parent_a', 'parent_b', 'parent_c']);
  });

  it('sorts parents alphabetically and children numerically', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      children: [
        { id: 'child_10', careShareA: 0.5 },
        { id: 'child_2', careShareA: 0.5 },
      ],
      extraParents: [
        { id: 'parent_d', netAnnual: 20000, pct: 10 },
        { id: 'parent_c', netAnnual: 30000, pct: 10 },
      ],
    };
    expect(getAllV2Parents(scenario).map((p) => p.id)).toEqual([
      'parent_a',
      'parent_b',
      'parent_c',
      'parent_d',
    ]);
    expect(getAllV2Children(scenario).map((c) => c.id)).toEqual([
      'child_1',
      'child_2',
      'child_10',
    ]);
  });

  it('removes a parent from child shares and renormalizes proportionally', () => {
    const res = removeParentFromChildShares(
      { parent_a: 0.4, parent_b: 0.4, parent_c: 0.2 },
      'parent_c',
    );
    expect(res).toEqual({ parent_a: 0.5, parent_b: 0.5 });

    const zeroRem = removeParentFromChildShares(
      { parent_a: 0, parent_b: 0, parent_c: 1 },
      'parent_c',
    );
    expect(zeroRem).toEqual({ parent_a: 0.5, parent_b: 0.5 });
  });

  it('removes child_1 and renumbers child_2/child_3 to child_1/child_2', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      children: [
        { id: 'child_2', ageBracket: '10-18', careShareA: 0.3, pctA: 15, pctB: 12 },
        { id: 'child_3', ageBracket: '19+', careShareA: 0.5, payoutMode: 'direct_to_child', pctA: 18, pctB: 10 },
      ],
    };

    const next = removeChildAndRenumber(scenario, 0);
    expect(next.child.id).toBe('child_1');
    expect(next.child.ageBracket).toBe('10-18');
    expect(next.child.careShareA).toBe(0.3);
    expect(next.parents.a.pct).toBe(15);
    expect(next.parents.b.pct).toBe(12);
    expect(next.children).toHaveLength(1);
    expect(next.children?.[0].id).toBe('child_2');
    expect(next.children?.[0].payoutMode).toBe('direct_to_child');
  });

  it('removes parent_a and renumbers parent_b/parent_c to parent_a/parent_b across children and spousal', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        careShareA: 0.4,
        parentShares: { parent_a: 0.4, parent_b: 0.4, parent_c: 0.2 },
        parentPcts: { parent_c: 17 },
      },
      parents: {
        a: { netAnnual: 60000, pct: 20 },
        b: { netAnnual: 40000, pct: 18 },
      },
      extraParents: [{ id: 'parent_c', netAnnual: 50000, pct: 15 }],
      spousal: { enabled: true, mode: 'manual', manualAnnual: 2400, manualPayer: 'parent_b' },
    };

    const next = removeParentAndRenumber(scenario, 'parent_a');
    expect(next.extraParents).toBeUndefined();
    expect(next.parents.a.netAnnual).toBe(40000); // former parent_b
    expect(next.parents.a.pct).toBe(18);
    expect(next.parents.b.netAnnual).toBe(50000); // former parent_c
    expect(next.parents.b.pct).toBe(17);
    expect(next.child.parentShares).toBeUndefined(); // canonical standard 2-parent
    expect(next.child.careShareA).toBeCloseTo(2 / 3, 3);
    expect(next.spousal?.manualPayer).toBe('parent_a'); // remapped from parent_b
  });

  it('preserves birth and remaps spousal.parentIds when removing a parent', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        birth: '2018-04',
        careShareA: 0.5,
      },
      extraParents: [{ id: 'parent_c', netAnnual: 30000, pct: 10 }],
      spousal: {
        enabled: true,
        mode: 'manual',
        parentIds: ['parent_a', 'parent_c'],
        manualAnnual: 1800,
        manualPayer: 'parent_c',
      },
    };

    const next = removeParentAndRenumber(scenario, 'parent_b');
    expect(next.child.birth).toBe('2018-04');
    // parent_c became parent_b -> spousal pair becomes default ['parent_a', 'parent_b'] (omitted on wire)
    expect(next.spousal?.parentIds).toBeUndefined();
    expect(next.spousal?.manualPayer).toBe('parent_b');
  });

  it('removes spousal claims by index and remaps extraSpousals on parent removal', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      extraParents: [{ id: 'parent_c', netAnnual: 30000, pct: 10 }],
      spousal: {
        enabled: true,
        mode: 'manual',
        manualAnnual: 1000,
        manualPayer: 'parent_a',
      },
      extraSpousals: [
        {
          enabled: true,
          mode: 'manual',
          parentIds: ['parent_a', 'parent_c'],
          manualAnnual: 2000,
          manualPayer: 'parent_c',
        },
      ],
    };

    const afterRemoveFirst = removeSpousalAndRenumber(scenario, 0);
    expect(afterRemoveFirst.spousal).toEqual(scenario.extraSpousals?.[0]);
    expect(afterRemoveFirst.extraSpousals).toBeUndefined();

    const afterRemoveLast = removeSpousalAndRenumber(afterRemoveFirst, 0);
    expect(afterRemoveLast.spousal).toBeUndefined();
    expect(afterRemoveLast.extraSpousals).toBeUndefined();

    const afterRemoveParentB = removeParentAndRenumber(scenario, 'parent_b');
    expect(afterRemoveParentB.spousal?.parentIds).toBeUndefined();
    expect(afterRemoveParentB.extraSpousals).toEqual([
      {
        enabled: true,
        mode: 'manual',
        manualAnnual: 2000,
        manualPayer: 'parent_b',
      },
    ]);
  });

  it('preserves specialNeedsAnnual across child/parent removal and childBenefitsPoolMode across spousal removal', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      childBenefitsPoolMode: true,
      child: {
        id: 'child_1',
        careShareA: 0.5,
        specialNeedsAnnual: 900,
      },
      children: [
        {
          id: 'child_2',
          careShareA: 0.4,
          specialNeedsAnnual: 1200,
        },
      ],
      extraParents: [{ id: 'parent_c', netAnnual: 30000, pct: 0 }],
      spousal: {
        enabled: true,
        mode: 'manual',
        manualAnnual: 1000,
        manualPayer: 'parent_a',
      },
    };

    const afterRemoveChild = removeChildAndRenumber(scenario, 0);
    expect(afterRemoveChild.child.specialNeedsAnnual).toBe(1200);
    expect(afterRemoveChild.childBenefitsPoolMode).toBe(true);

    const afterRemoveParent = removeParentAndRenumber(scenario, 'parent_c');
    expect(afterRemoveParent.child.specialNeedsAnnual).toBe(900);
    expect(afterRemoveParent.children?.[0].specialNeedsAnnual).toBe(1200);
    expect(afterRemoveParent.childBenefitsPoolMode).toBe(true);

    const afterRemoveSpousal = removeSpousalAndRenumber(scenario, 0);
    expect(afterRemoveSpousal.childBenefitsPoolMode).toBe(true);
    expect(afterRemoveSpousal.spousal).toBeUndefined();
  });
});
