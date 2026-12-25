import { describe, expect, it } from 'vitest';
import { calculateGenericV1 } from '../engine';
import { createDefaultScenario } from '../types';
import { calculateScenarioV2 } from '../v2Engine';
import { migrateV1ToV2 } from '../v2Migration';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('calculateScenarioV2', () => {
  it('matches generic_v1 identically in default between_parents mode without spousal', () => {
    const v1 = createDefaultScenario();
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
        annualAmount: 10000,
        monthlyAmount: 10000 / 12,
      },
      {
        from: 'parent_b',
        to: 'child_1',
        category: 'child',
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
});
