import { describe, expect, it } from 'vitest';
import { calculateGenericV1 } from '../engine';
import { createDefaultScenario, type V1ScenarioPayload } from '../types';
import { calculateScenarioV2 } from '../v2Engine';
import { migrateV1ToV2 } from '../v2Migration';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('calculateScenarioV2', () => {
  it('uses neutral balanced defaults and matches generic_v1 identically on non-zero inputs', () => {
    const defaultV1 = createDefaultScenario();
    const defaultV2 = createDefaultV2Scenario();
    expect(defaultV1.child.careShareA).toBe(0.5);
    expect(defaultV1.parents).toEqual({
      a: { netAnnual: 0, pct: 0 },
      b: { netAnnual: 0, pct: 0 },
    });
    expect(defaultV2.child.careShareA).toBe(0.5);
    expect(defaultV2.parents).toEqual({
      a: { netAnnual: 0, pct: 0 },
      b: { netAnnual: 0, pct: 0 },
    });
    const defaultResult = calculateScenarioV2(defaultV2);
    expect(defaultResult.childSupport.direction).toBe('balanced');
    expect(defaultResult.childSupport.totalDemand).toBe(0);
    expect(defaultResult.transfers).toEqual([]);

    const v1: V1ScenarioPayload = {
      v: 1,
      modelId: 'generic_v1',
      year: 2026,
      child: { id: 'child_1', careShareA: 0.57 },
      parents: {
        a: { netAnnual: 48000, pct: 20 },
        b: { netAnnual: 36000, pct: 20 },
      },
    };
    const v1Result = calculateGenericV1(v1);
    const v2Result = calculateScenarioV2(migrateV1ToV2(v1));

    expect(v2Result.payoutMode).toBe('between_parents');
    expect(v2Result.childSupport.contributionA).toBe(v1Result.contributionA);
    expect(v2Result.childSupport.contributionB).toBe(v1Result.contributionB);
    expect(v2Result.childSupport.totalDemand).toBe(v1Result.totalDemand);
    expect(v2Result.childSupport.deltaA).toBe(v1Result.deltaA);
    expect(v2Result.childSupport.direction).toBe(v1Result.direction);
    expect(v2Result.childSupport.transfers).toEqual([
      {
        from: v1Result.direction === 'a_to_b' ? 'parent_a' : 'parent_b',
        to: v1Result.direction === 'a_to_b' ? 'parent_b' : 'parent_a',
        category: 'child',
        annualAmount: v1Result.annualTransfer,
        monthlyAmount: v1Result.monthlyTransfer,
      },
    ]);
    expect(v2Result.spousalSupport.enabled).toBe(false);
    expect(v2Result.spousalSupport.transfer).toBeNull();
    expect(v2Result.parentNetSummary).toBeNull();
  });

  it('emits up to two separate transfers to child_1 in direct_to_child mode and ignores careShareA', () => {
    const base: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        ageBracket: '19+',
        careShareA: 0.9, // ignored in direct_to_child
        payoutMode: 'direct_to_child',
      },
      parents: {
        a: { netAnnual: 50000, pct: 20 }, // 10000
        b: { netAnnual: 30000, pct: 15 }, // 4500
      },
    };

    const res1 = calculateScenarioV2(base);
    const res2 = calculateScenarioV2({
      ...base,
      child: { ...base.child, careShareA: 0.1 },
    });

    expect(res1.childSupport.direction).toBe('direct_to_child');
    expect(res1.childSupport.deltaA).toBe(0);
    expect(res1.childSupport.transfers).toEqual([
      {
        from: 'parent_a',
        to: 'child_1',
        category: 'child',
        childId: 'child_1',
        annualAmount: 10000,
        monthlyAmount: 10000 / 12,
      },
      {
        from: 'parent_b',
        to: 'child_1',
        category: 'child',
        childId: 'child_1',
        annualAmount: 4500,
        monthlyAmount: 4500 / 12,
      },
    ]);
    expect(res2.childSupport.transfers).toEqual(res1.childSupport.transfers);
    expect(res1.parentNetSummary).toBeNull();
  });

  it('keeps spousal support separated and forbids cross-recipient netting with child_1', () => {
    const directPlusSpousal: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        ageBracket: '19+',
        careShareA: 0.5,
        payoutMode: 'direct_to_child',
      },
      parents: {
        a: { netAnnual: 60000, pct: 20 }, // child: 12000, postChildBaseA: 48000
        b: { netAnnual: 30000, pct: 20 }, // child: 6000, postChildBaseB: 24000
      },
      spousal: {
        enabled: true,
        mode: 'income_diff_pct',
        diffPct: 25, // 25% of (48000 - 24000) = 6000 a->b
      },
    };

    const res = calculateScenarioV2(directPlusSpousal);
    expect(res.spousalSupport.postChildBaseA).toBe(48000);
    expect(res.spousalSupport.postChildBaseB).toBe(24000);
    expect(res.spousalSupport.transfer).toEqual({
      from: 'parent_a',
      to: 'parent_b',
      category: 'spousal',
      annualAmount: 6000,
      monthlyAmount: 500,
    });
    expect(res.transfers).toHaveLength(3);
    // Strict netting invariant: NEVER net child_1 transfers against spousal support
    expect(res.parentNetSummary).toBeNull();
  });

  it('computes informative parentNetSummary only when both claims run between parent_a and parent_b', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        careShareA: 0.5,
        // between_parents (default)
      },
      parents: {
        a: { netAnnual: 60000, pct: 20 }, // contribA = 12000
        b: { netAnnual: 30000, pct: 20 }, // contribB = 6000, deltaA = +3000 (a->b)
      },
      spousal: {
        enabled: true,
        mode: 'manual',
        manualAnnual: 1200,
        manualPayer: 'parent_b', // b->a
      },
    };

    const res = calculateScenarioV2(scenario);
    expect(res.childSupport.transfers[0]).toMatchObject({ from: 'parent_a', to: 'parent_b', annualAmount: 3000 });
    expect(res.spousalSupport.transfer).toMatchObject({ from: 'parent_b', to: 'parent_a', annualAmount: 1200 });
    expect(res.parentNetSummary).toEqual({
      direction: 'a_to_b',
      annualNet: 1800,
      monthlyNet: 150,
      informativeOnly: true,
    });
  });

  it('handles balanced informative summary when opposing child and spousal amounts cancel out', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: { id: 'child_1', careShareA: 0.5 },
      parents: {
        a: { netAnnual: 60000, pct: 20 }, // deltaA = +3000 (a->b)
        b: { netAnnual: 30000, pct: 20 },
      },
      spousal: {
        enabled: true,
        mode: 'manual',
        manualAnnual: 3000,
        manualPayer: 'parent_b',
      },
    };

    const res = calculateScenarioV2(scenario);
    expect(res.parentNetSummary).toEqual({
      direction: 'balanced',
      annualNet: 0,
      monthlyNet: 0,
      informativeOnly: true,
    });
  });

  it('aggregates multiple children cleanly and never nets direct_to_child children into parentNetSummary', () => {
    const mixed: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        ageBracket: '3-9',
        careShareA: 0.5, // A: 50000*20%=10000, B: 30000*20%=6000 -> total 16000, expA=8000, deltaA=+2000 (a->b)
      },
      children: [
        {
          id: 'child_2',
          ageBracket: '19+',
          careShareA: 0.9, // ignored (direct_to_child)
          payoutMode: 'direct_to_child',
          pctA: 15, // 7500 -> child_2
          pctB: 10, // 3000 -> child_2
        },
      ],
      parents: {
        a: { netAnnual: 50000, pct: 20 },
        b: { netAnnual: 30000, pct: 20 },
      },
      spousal: {
        enabled: true,
        mode: 'manual',
        manualAnnual: 1000,
        manualPayer: 'parent_b', // b->a
      },
    };

    const res = calculateScenarioV2(mixed);
    expect(res.childSupport.direction).toBe('mixed');
    expect(res.childSupport.perChild).toHaveLength(2);
    expect(res.childSupport.contributionA).toBe(17500);
    expect(res.childSupport.contributionB).toBe(9000);
    expect(res.childSupport.totalDemand).toBe(26500);
    expect(res.childSupport.betweenParentsTransfer).toMatchObject({
      from: 'parent_a',
      to: 'parent_b',
      annualAmount: 2000,
    });
    expect(res.childSupport.directChildTransfers).toEqual([
      { from: 'parent_a', to: 'child_2', category: 'child', childId: 'child_2', annualAmount: 7500, monthlyAmount: 625 },
      { from: 'parent_b', to: 'child_2', category: 'child', childId: 'child_2', annualAmount: 3000, monthlyAmount: 250 },
    ]);
    // Post-child bases deduct ALL children (both child_1 and child_2)
    expect(res.spousalSupport.postChildBaseA).toBe(32500);
    expect(res.spousalSupport.postChildBaseB).toBe(21000);
    // Informative summary nets ONLY child_1 (between_parents: +2000) + spousal (-1000) = +1000 (a->b)
    expect(res.parentNetSummary).toEqual({
      direction: 'a_to_b',
      annualNet: 1000,
      monthlyNet: 1000 / 12,
      informativeOnly: true,
    });

    // When ALL children are direct_to_child, parentNetSummary MUST be null even with spousal enabled
    const allDirect: V2ScenarioPayload = {
      ...mixed,
      child: { ...mixed.child, payoutMode: 'direct_to_child' },
    };
    expect(calculateScenarioV2(allDirect).parentNetSummary).toBeNull();
  });

  it('keeps patchwork parent pairs strictly separate (A<->B and A<->C, no C<->B)', () => {
    const patchwork: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: { id: 'child_1', careShareA: 0.5 }, // A: 10000, B: 6000 -> A->B 2000
      children: [
        {
          id: 'child_2',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_c: 0.5 },
          parentPcts: { parent_a: 10, parent_c: 20 }, // A: 5000, C: 8000 -> total 13000, exp 6500 -> C->A 1500
        },
      ],
      parents: {
        a: { netAnnual: 50000, pct: 20 },
        b: { netAnnual: 30000, pct: 20 },
      },
      extraParents: [{ id: 'parent_c', netAnnual: 40000, pct: 20 }],
    };

    const res = calculateScenarioV2(patchwork);
    expect(res.parentTotals.parent_a.totalChildContribution).toBe(15000);
    expect(res.parentTotals.parent_b.totalChildContribution).toBe(6000);
    expect(res.parentTotals.parent_c.totalChildContribution).toBe(8000);
    expect(res.childSupport.interParentTransfers).toEqual([
      expect.objectContaining({ from: 'parent_a', to: 'parent_b', annualAmount: 2000 }),
      expect.objectContaining({ from: 'parent_c', to: 'parent_a', annualAmount: 1500 }),
    ]);
  });

  it('settles 3-parent co-parenting minimally and emits 3 transfers in direct_to_child mode', () => {
    const coParent: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        careShareA: 0.4,
        parentShares: { parent_a: 0.4, parent_b: 0.4, parent_c: 0.2 },
      },
      parents: {
        a: { netAnnual: 60000, pct: 20 }, // 12000
        b: { netAnnual: 40000, pct: 20 }, // 8000
      },
      extraParents: [{ id: 'parent_c', netAnnual: 50000, pct: 20 }], // 10000
    };
    // total = 30000; expected: A=12000 (delta 0), B=12000 (delta -4000), C=6000 (delta +4000)
    const res = calculateScenarioV2(coParent);
    expect(res.childSupport.totalDemand).toBe(30000);
    expect(res.childSupport.interParentTransfers).toEqual([
      expect.objectContaining({ from: 'parent_c', to: 'parent_b', annualAmount: 4000 }),
    ]);

    const direct3 = calculateScenarioV2({
      ...coParent,
      child: { ...coParent.child, payoutMode: 'direct_to_child' },
    });
    expect(direct3.childSupport.directChildTransfers).toHaveLength(3);
    expect(direct3.childSupport.directChildTransfers.map((t) => t.to)).toEqual([
      'child_1',
      'child_1',
      'child_1',
    ]);
    expect(direct3.parentNetSummary).toBeNull();
  });

  it('tracks actual per-parent cash flows vs gross contributions in a 3-parent, 3-child cycle', () => {
    const cycle: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        careShareA: 1, // A cares 100%, B cares 0% -> B pays A 7200
      },
      children: [
        {
          id: 'child_2',
          careShareA: 1,
          parentShares: { parent_b: 1, parent_c: 0 }, // B cares 100%, C cares 0% -> C pays B 7200
        },
        {
          id: 'child_3',
          careShareA: 0,
          parentShares: { parent_c: 1, parent_a: 0 }, // C cares 100%, A cares 0% -> A pays C 9600
        },
      ],
      parents: {
        a: { netAnnual: 48000, pct: 20 }, // 9600 per child
        b: { netAnnual: 36000, pct: 20 }, // 7200 per child
      },
      extraParents: [{ id: 'parent_c', netAnnual: 36000, pct: 20 }], // 7200 per child
    };

    const res = calculateScenarioV2(cycle);

    expect(res.parentTotals.parent_a.childCount).toBe(2);
    expect(res.parentTotals.parent_b.childCount).toBe(2);
    expect(res.parentTotals.parent_c.childCount).toBe(2);

    // Gross contributions still include in-kind care for own household child
    expect(res.parentTotals.parent_a.totalChildContribution).toBe(19200);
    expect(res.parentTotals.parent_b.totalChildContribution).toBe(14400);
    expect(res.parentTotals.parent_c.totalChildContribution).toBe(14400);

    // Actual cash outgoing is 1x (only the non-resident child), not 2x
    expect(res.parentTotals.parent_a.totalCashOutgoing).toBe(9600);
    expect(res.parentTotals.parent_b.totalCashOutgoing).toBe(7200);
    expect(res.parentTotals.parent_c.totalCashOutgoing).toBe(7200);

    expect(res.parentTotals.parent_a.totalCashIncoming).toBe(7200);
    expect(res.parentTotals.parent_b.totalCashIncoming).toBe(7200);
    expect(res.parentTotals.parent_c.totalCashIncoming).toBe(9600);

    expect(res.parentTotals.parent_a.netCashFlow).toBe(-2400);
    expect(res.parentTotals.parent_b.netCashFlow).toBe(0);
    expect(res.parentTotals.parent_c.netCashFlow).toBe(2400);
    expect(
      res.parentTotals.parent_a.netCashFlow +
        res.parentTotals.parent_b.netCashFlow +
        res.parentTotals.parent_c.netCashFlow,
    ).toBe(0);
  });

  it('supports arbitrary spouse pair (parent_a <-> parent_c) and avoids cross-pair netting', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: { id: 'child_1', careShareA: 0.5 }, // only A <-> B
      parents: {
        a: { netAnnual: 60000, pct: 20 }, // contrib 12000 -> postChildBase 48000
        b: { netAnnual: 30000, pct: 20 }, // contrib 6000 -> postChildBase 24000
      },
      extraParents: [{ id: 'parent_c', netAnnual: 28000, pct: 0 }], // postChildBase 28000
      spousal: {
        enabled: true,
        mode: 'income_diff_pct',
        parentIds: ['parent_a', 'parent_c'],
        diffPct: 25, // 25% of (48000 - 28000) = 5000 A -> C
      },
    };

    const res = calculateScenarioV2(scenario);
    expect(res.spousalSupport.spouseIds).toEqual(['parent_a', 'parent_c']);
    expect(res.spousalSupport.postChildBaseA).toBe(48000);
    expect(res.spousalSupport.postChildBaseB).toBe(28000);
    expect(res.spousalSupport.transfer).toEqual({
      from: 'parent_a',
      to: 'parent_c',
      category: 'spousal',
      annualAmount: 5000,
      monthlyAmount: 5000 / 12,
    });
    // No child claim between A and C -> parentNetSummary MUST be null
    expect(res.parentNetSummary).toBeNull();

    // Add a between_parents child shared by A and C -> informative summary now uses pairIds ['parent_a', 'parent_c']
    const withACChild: V2ScenarioPayload = {
      ...scenario,
      children: [
        {
          id: 'child_2',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_c: 0.5 },
          parentPcts: { parent_a: 10, parent_c: 20 }, // A: 6000, C: 5600 -> total 11600, exp 5800 -> A->C 200
        },
      ],
    };
    const res2 = calculateScenarioV2(withACChild);
    // A postChildBase = 60000 - 12000 - 6000 = 42000; C postChildBase = 28000 - 5600 = 22400
    // spousal = 25% * (42000 - 22400) = 4900 (A->C); child A->C = 200 => net 5100 (A->C)
    expect(res2.parentNetSummary).toEqual({
      direction: 'a_to_b',
      annualNet: 5100,
      monthlyNet: 425,
      informativeOnly: true,
      pairIds: ['parent_a', 'parent_c'],
    });
  });

  it('calculates multiple independent spousal claims (A<->B and A<->C) with separate net summaries', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: { id: 'child_1', careShareA: 0.5 }, // A: 12000, B: 6000 -> A->B 3000
      children: [
        {
          id: 'child_2',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_c: 0.5 },
          parentPcts: { parent_a: 10, parent_c: 20 }, // A: 6000, C: 5600 -> A->C 200
        },
      ],
      parents: {
        a: { netAnnual: 60000, pct: 20 }, // total child contrib 18000 -> postChild 42000
        b: { netAnnual: 30000, pct: 20 }, // total child contrib 6000 -> postChild 24000
      },
      extraParents: [{ id: 'parent_c', netAnnual: 28000, pct: 20 }], // total child contrib 5600 -> postChild 22400
      spousal: {
        enabled: true,
        mode: 'manual',
        manualAnnual: 1200,
        manualPayer: 'parent_a', // A -> B
      },
      extraSpousals: [
        {
          enabled: true,
          mode: 'manual',
          parentIds: ['parent_a', 'parent_c'],
          manualAnnual: 1800,
          manualPayer: 'parent_a', // A -> C
        },
      ],
    };

    const res = calculateScenarioV2(scenario);
    expect(res.spousalSupport.claims).toHaveLength(2);
    expect(res.spousalSupport.transfers).toEqual([
      { from: 'parent_a', to: 'parent_b', category: 'spousal', annualAmount: 1200, monthlyAmount: 100 },
      { from: 'parent_a', to: 'parent_c', category: 'spousal', annualAmount: 1800, monthlyAmount: 150 },
    ]);
    expect(res.parentNetSummaries).toEqual([
      { direction: 'a_to_b', annualNet: 4200, monthlyNet: 350, informativeOnly: true },
      {
        direction: 'a_to_b',
        annualNet: 2000,
        monthlyNet: 2000 / 12,
        informativeOnly: true,
        pairIds: ['parent_a', 'parent_c'],
      },
    ]);
  });
});
