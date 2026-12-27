import { describe, expect, it } from 'vitest';
import { calculateScenarioV2 } from '../v2Engine';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

function makeScenario(
  netA: number,
  pctA: number,
  netB: number,
  pctB: number,
  careShareA: number,
): V2ScenarioPayload {
  return {
    ...createDefaultV2Scenario(),
    year: 2026,
    child: { id: 'child_1', careShareA },
    parents: {
      a: { netAnnual: netA, pct: pctA },
      b: { netAnnual: netB, pct: pctB },
    },
  };
}

describe('calculateScenarioV2 generic_v1 core math (SPECS Section 3 & 7)', () => {
  it('balances to 0 with equal income and 50/50 care', () => {
    const res = calculateScenarioV2(makeScenario(40000, 20, 40000, 20, 0.5));
    expect(res.childSupport.direction).toBe('balanced');
    expect(res.childSupport.deltaA).toBe(0);
    expect(res.childSupport.contributionA).toBe(8000);
    expect(res.childSupport.contributionB).toBe(8000);
    expect(res.childSupport.totalDemand).toBe(16000);
    expect(res.childSupport.betweenParentsTransfer).toBeNull();
  });

  it('directs flow from higher earner A to B under 50/50 care', () => {
    const res = calculateScenarioV2(makeScenario(60000, 20, 30000, 20, 0.5));
    expect(res.childSupport.direction).toBe('a_to_b');
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBe(3000);
    expect(res.childSupport.betweenParentsTransfer?.monthlyAmount).toBe(250);
  });

  it('transfers full contributionB to A when careShareA = 1 (100/0)', () => {
    const res = calculateScenarioV2(makeScenario(50000, 20, 30000, 20, 1));
    expect(res.childSupport.direction).toBe('b_to_a');
    expect(res.childSupport.deltaA).toBe(-6000);
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBe(6000);
  });

  it('transfers full contributionA to B when careShareA = 0 (0/100)', () => {
    const res = calculateScenarioV2(makeScenario(50000, 20, 30000, 20, 0));
    expect(res.childSupport.direction).toBe('a_to_b');
    expect(res.childSupport.deltaA).toBe(10000);
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBe(10000);
  });

  it('handles zero incomes and zero percentages cleanly without -0 or NaN', () => {
    const res = calculateScenarioV2(makeScenario(0, 0, 0, 0, 0.5));
    expect(Object.is(res.childSupport.deltaA, -0)).toBe(false);
    expect(res.childSupport.totalDemand).toBe(0);
    expect(res.childSupport.direction).toBe('balanced');
  });
});
