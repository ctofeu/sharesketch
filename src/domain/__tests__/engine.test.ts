import { describe, expect, it } from 'vitest';
import { calculateGenericV1 } from '../engine';
import { calculateScenario } from '../models';
import type { V1ScenarioPayload } from '../types';

function makeScenario(
  netA: number,
  pctA: number,
  netB: number,
  pctB: number,
  careShareA: number,
): V1ScenarioPayload {
  return {
    v: 1,
    modelId: 'generic_v1',
    year: 2026,
    child: { id: 'child_1', careShareA },
    parents: {
      a: { netAnnual: netA, pct: pctA },
      b: { netAnnual: netB, pct: pctB },
    },
  };
}

describe('calculateGenericV1', () => {
  it('returns balanced (0 €) for equal income and 50/50 care', () => {
    const res = calculateGenericV1(makeScenario(40000, 20, 40000, 20, 0.5));
    expect(res.contributionA).toBe(8000);
    expect(res.contributionB).toBe(8000);
    expect(res.totalDemand).toBe(16000);
    expect(res.expectedByCareA).toBe(8000);
    expect(res.expectedByCareB).toBe(8000);
    expect(res.deltaA).toBe(0);
    expect(res.direction).toBe('balanced');
    expect(res.annualTransfer).toBe(0);
    expect(res.monthlyTransfer).toBe(0);
    expect(Object.is(res.deltaA, -0)).toBe(false);
  });

  it('directs transfer from higher earner A to B under 50/50 care', () => {
    const res = calculateGenericV1(makeScenario(60000, 20, 30000, 20, 0.5));
    // contributionA = 12000, contributionB = 6000, totalDemand = 18000, expectedByCareA = 9000
    // deltaA = 12000 - 9000 = +3000 -> parent_a pays parent_b
    expect(res.contributionA).toBe(12000);
    expect(res.contributionB).toBe(6000);
    expect(res.totalDemand).toBe(18000);
    expect(res.expectedByCareA).toBe(9000);
    expect(res.deltaA).toBe(3000);
    expect(res.direction).toBe('a_to_b');
    expect(res.annualTransfer).toBe(3000);
    expect(res.monthlyTransfer).toBe(250);
  });

  it('directs transfer from higher earner B to A under 50/50 care', () => {
    const res = calculateGenericV1(makeScenario(30000, 20, 60000, 20, 0.5));
    expect(res.deltaA).toBe(-3000);
    expect(res.direction).toBe('b_to_a');
    expect(res.annualTransfer).toBe(3000);
    expect(res.monthlyTransfer).toBe(250);
  });

  it('transfers full contributionB to parent_a when care is 100/0', () => {
    const res = calculateGenericV1(makeScenario(50000, 20, 40000, 15, 1));
    // contributionA = 10000, contributionB = 6000, expectedByCareA = 16000
    // deltaA = -6000 -> parent_b pays full 6000 to caring parent_a
    expect(res.contributionA).toBe(10000);
    expect(res.contributionB).toBe(6000);
    expect(res.careShareB).toBe(0);
    expect(res.deltaA).toBe(-6000);
    expect(res.direction).toBe('b_to_a');
    expect(res.annualTransfer).toBe(6000);
    expect(res.monthlyTransfer).toBe(500);
  });

  it('transfers full contributionA to parent_b when care is 0/100', () => {
    const res = calculateGenericV1(makeScenario(50000, 20, 40000, 15, 0));
    // deltaA = +10000 -> parent_a pays full 10000 to caring parent_b
    expect(res.careShareA).toBe(0);
    expect(res.careShareB).toBe(1);
    expect(res.deltaA).toBe(10000);
    expect(res.direction).toBe('a_to_b');
    expect(res.annualTransfer).toBe(10000);
    expect(res.monthlyTransfer).toBeCloseTo(10000 / 12, 10);
  });

  it('handles asymmetric 57/43 care with mixed incomes and percentages', () => {
    const res = calculateGenericV1(makeScenario(48000, 20, 36000, 25, 0.57));
    // contributionA = 9600, contributionB = 9000, totalDemand = 18600
    // expectedByCareA = 18600 * 0.57 = 10602
    // deltaA = 9600 - 10602 = -1002 -> parent_b pays parent_a 1002
    expect(res.contributionA).toBeCloseTo(9600, 8);
    expect(res.contributionB).toBeCloseTo(9000, 8);
    expect(res.totalDemand).toBeCloseTo(18600, 8);
    expect(res.expectedByCareA).toBeCloseTo(10602, 8);
    expect(res.expectedByCareB).toBeCloseTo(7998, 8);
    expect(res.deltaA).toBeCloseTo(-1002, 8);
    expect(res.direction).toBe('b_to_a');
    expect(res.annualTransfer).toBeCloseTo(1002, 8);
    expect(res.monthlyTransfer).toBeCloseTo(83.5, 8);
  });

  it('handles zero income and zero percentage without NaN or -0', () => {
    const res = calculateGenericV1(makeScenario(0, 0, 0, 20, 0.6));
    expect(res.totalDemand).toBe(0);
    expect(res.deltaA).toBe(0);
    expect(res.annualTransfer).toBe(0);
    expect(res.monthlyTransfer).toBe(0);
    expect(res.direction).toBe('balanced');
    expect(Number.isNaN(res.deltaA)).toBe(false);
    expect(Object.is(res.monthlyTransfer, -0)).toBe(false);
  });

  it('dispatches cleanly through calculateScenario model registry', () => {
    const scenario = makeScenario(45000, 18, 45000, 18, 0.5);
    expect(calculateScenario(scenario)).toEqual(calculateGenericV1(scenario));
  });

  it('throws on invalid bounds or non-finite values', () => {
    expect(() => calculateGenericV1(makeScenario(-1, 20, 30000, 20, 0.5))).toThrow(RangeError);
    expect(() => calculateGenericV1(makeScenario(30000, 101, 30000, 20, 0.5))).toThrow(RangeError);
    expect(() => calculateGenericV1(makeScenario(30000, 20, 30000, 20, 1.1))).toThrow(RangeError);
    expect(() => calculateGenericV1(makeScenario(Number.NaN, 20, 30000, 20, 0.5))).toThrow(RangeError);
    expect(() => calculateGenericV1(makeScenario(Number.POSITIVE_INFINITY, 20, 30000, 20, 0.5))).toThrow(RangeError);
  });
});
