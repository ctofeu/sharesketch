import { describe, expect, it } from 'vitest';
import { computeNextAgeTransitions } from '../ageTransitions';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateScenarioWithAdapter } from '../rulesetAdapter';
import { computeSpecialNeedsSummary } from '../specialNeeds';
import { addParentToChildShares, removeParentAndRenumber, removeParentFromChildShares } from '../v2Mutations';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('single-parent obligation-only children (Variante 1B)', () => {
  it('matches manual otherChildObligations (< 10: -1%, 10+: -2%) cent-for-cent in AT and LI', () => {
    for (const modelId of ['at_v1', 'li_v1'] as const) {
      // Child 2 is 11 yrs old (2015-05 in 2026) -> -2% for parent_a
      const with1ParentOlder: V2ScenarioPayload = {
        ...createDefaultV2Scenario(),
        modelId,
        year: 2026,
        child: { id: 'child_1', birth: '2018-04', careShareA: 0 },
        children: [
          {
            id: 'child_2',
            birth: '2015-05',
            careShareA: 1,
            parentShares: { parent_a: 1 },
            pctA: 0,
            pctB: 0,
          },
        ],
        parents: {
          a: { netAnnual: 60000, pct: 0 },
          b: { netAnnual: 30000, pct: 0 },
        },
      };
      const withManualOlder: V2ScenarioPayload = {
        ...createDefaultV2Scenario(),
        modelId,
        year: 2026,
        child: { id: 'child_1', birth: '2018-04', careShareA: 0 },
        parents: {
          a: { netAnnual: 60000, pct: 0, otherChildObligations10Plus: 1 },
          b: { netAnnual: 30000, pct: 0 },
        },
      };

      const res1 = calculateScenarioWithAdapter(with1ParentOlder);
      const resManual1 = calculateScenarioWithAdapter(withManualOlder);
      expect(res1.childSupport.perChild).toHaveLength(2);
      expect(res1.childSupport.perChild[1].obligationOnly).toBe(true);
      expect(res1.childSupport.perChild[1].totalDemand).toBe(0);
      expect(res1.childSupport.perChild[0].parentBreakdown.parent_a.contribution).toBeCloseTo(
        resManual1.childSupport.perChild[0].parentBreakdown.parent_a.contribution,
        2,
      );
      expect(res1.parentTotals.parent_a.childCount).toBe(2);

      // Child 2 is 5 yrs old (2021-05 in 2026) -> -1% for parent_a
      const with1ParentYounger: V2ScenarioPayload = {
        ...with1ParentOlder,
        children: [
          {
            id: 'child_2',
            birth: '2021-05',
            careShareA: 1,
            parentShares: { parent_a: 1 },
            pctA: 0,
            pctB: 0,
          },
        ],
      };
      const withManualYounger: V2ScenarioPayload = {
        ...withManualOlder,
        parents: {
          a: { netAnnual: 60000, pct: 0, otherChildObligations: 1 },
          b: { netAnnual: 30000, pct: 0 },
        },
      };
      const res2 = calculateScenarioWithAdapter(with1ParentYounger);
      const resManual2 = calculateScenarioWithAdapter(withManualYounger);
      expect(res2.childSupport.perChild[0].parentBreakdown.parent_a.contribution).toBeCloseTo(
        resManual2.childSupport.perChild[0].parentBreakdown.parent_a.contribution,
        2,
      );
    }
  });

  it('preserves active child percentages and IDs when child_1 is the single-parent child', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'generic_v1',
      year: 2026,
      child: {
        id: 'child_1',
        birth: '2016-01',
        careShareA: 1,
        parentShares: { parent_a: 1 },
      },
      children: [
        {
          id: 'child_2',
          birth: '2020-01',
          careShareA: 0,
          pctA: 20,
          pctB: 10,
        },
      ],
      parents: {
        a: { netAnnual: 50000, pct: 0 },
        b: { netAnnual: 20000, pct: 0 },
      },
    };
    const res = calculateScenarioWithAdapter(scenario);
    expect(res.childSupport.perChild.map((c) => c.childId)).toEqual(['child_1', 'child_2']);
    expect(res.childSupport.perChild[0].obligationOnly).toBe(true);
    expect(res.childSupport.perChild[1].parentBreakdown.parent_a.contribution).toBeCloseTo(10000, 2);
  });

  it('supports DE obligation counts, all-single-parent edge case, and mutations', () => {
    const deScenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0 },
      children: [
        {
          id: 'child_2',
          birth: '2021-01',
          careShareA: 1,
          parentShares: { parent_a: 1 },
          pctA: 0,
          pctB: 0,
        },
      ],
      parents: {
        a: { netAnnual: 48000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const deRes = calculateScenarioWithAdapter(deScenario);
    expect(deRes.childSupport.perChild[1].obligationOnly).toBe(true);
    expect(deRes.parentTotals.parent_a.childCount).toBe(2);

    // All-single-parent scenario returns clean zero result without throwing
    const onlySingle: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: {
        id: 'child_1',
        birth: '2017-04',
        careShareA: 1,
        parentShares: { parent_a: 1 },
        specialNeedsAnnual: 1200,
      },
      parents: {
        a: { netAnnual: 48000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const onlyRes = calculateScenarioWithAdapter(onlySingle);
    expect(onlyRes.childSupport.totalDemand).toBe(0);
    expect(onlyRes.childSupport.perChild[0].obligationOnly).toBe(true);
    expect(computeSpecialNeedsSummary(onlySingle, 'EUR').totalAnnual).toBe(0);
    expect(computeChildBenefitsSummary(onlySingle, onlyRes).items).toHaveLength(0);

    // Age transitions surface age 10 for 1-parent AT children, not DE
    expect(computeNextAgeTransitions(onlySingle)).toEqual([
      expect.objectContaining({
        childId: 'child_1',
        nextAge: 10,
        transitionYear: 2027,
        transitionMonth: 4,
      }),
    ]);
    expect(computeNextAgeTransitions({ ...onlySingle, modelId: 'de_v1' })).toEqual([]);

    // Mutations: 2 -> 1 -> 2 upgrades cleanly to 50/50
    expect(removeParentFromChildShares({ parent_a: 0.7, parent_b: 0.3 }, 'parent_b')).toEqual({
      parent_a: 1,
    });
    expect(addParentToChildShares({ parent_a: 1 }, 'parent_b')).toEqual({
      parent_a: 0.5,
      parent_b: 0.5,
    });

    // Removing parent_c keeps child_2 as 1-parent child under parent_a
    const patchwork: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      children: [
        {
          id: 'child_2',
          birth: '2020-01',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_c: 0.5 },
          pctA: 0,
          pctB: 0,
        },
      ],
      extraParents: [{ id: 'parent_c', netAnnual: 30000, pct: 0 }],
    };
    const afterRemove = removeParentAndRenumber(patchwork, 'parent_c');
    expect(afterRemove.children?.[0].parentShares).toEqual({ parent_a: 1 });
  });
});
