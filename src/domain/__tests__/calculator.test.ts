import { describe, expect, it } from 'vitest';
import {
  buildScenarioExpression,
  computeCareShareFromRatio,
  computeRatioEdit,
  evaluateExpression,
  stepRatioPreservingSum,
} from '../calculator';
import { applyWheelStep } from '../../hooks/useWheelStep';
import { calculateScenarioV2 } from '../v2Engine';
import type { V2ScenarioPayload } from '../v2Types';

function makeScenario(
  netA: number,
  pctA: number,
  netB: number,
  pctB: number,
  careShareA: number,
): V2ScenarioPayload {
  return {
    v: 2,
    modelId: 'generic_v1',
    year: 2026,
    child: { id: 'child_1', careShareA },
    parents: {
      a: { netAnnual: netA, pct: pctA },
      b: { netAnnual: netB, pct: pctB },
    },
  };
}

describe('evaluateExpression', () => {
  it('supports basic arithmetic, precedence, nested parentheses, and unary signs', () => {
    expect(evaluateExpression('2 + 3 * 4')).toMatchObject({ ok: true, value: 14, formatted: '14' });
    expect(evaluateExpression('(2 + 3) * 4')).toMatchObject({ ok: true, value: 20, formatted: '20' });
    expect(evaluateExpression('((10 - 2) / 4) * (3 + 1)')).toMatchObject({ ok: true, value: 8, formatted: '8' });
    expect(evaluateExpression('-5 + 12')).toMatchObject({ ok: true, value: 7, formatted: '7' });
    expect(evaluateExpression('-(3 + 2) * -2')).toMatchObject({ ok: true, value: 10, formatted: '10' });
    expect(evaluateExpression('0.1 + 0.2')).toMatchObject({ ok: true, formatted: '0.3' });
  });

  it('supports German comma decimals and Unicode operators', () => {
    expect(evaluateExpression('1,5 × 4')).toMatchObject({ ok: true, value: 6, formatted: '6' });
    expect(evaluateExpression('10 ÷ 4 − 0,5')).toMatchObject({ ok: true, value: 2, formatted: '2' });
  });

  it('rejects empty, invalid syntax, and division by zero cleanly', () => {
    expect(evaluateExpression('   ')).toEqual({ ok: false, reason: 'empty' });
    expect(evaluateExpression('10 / 0')).toEqual({ ok: false, reason: 'div_zero' });
    expect(evaluateExpression('10 / (2 - 2)')).toEqual({ ok: false, reason: 'div_zero' });
    expect(evaluateExpression('(2 + 3')).toEqual({ ok: false, reason: 'syntax' });
    expect(evaluateExpression('2 + * 3')).toEqual({ ok: false, reason: 'syntax' });
    expect(evaluateExpression('alert(1)')).toEqual({ ok: false, reason: 'syntax' });
    expect(evaluateExpression('1.2.3 + 1')).toEqual({ ok: false, reason: 'syntax' });
  });
});

describe('buildScenarioExpression', () => {
  it('evaluates to exact deltaA (annual and monthly) across scenarios including 22/28 ratio', () => {
    const scenarios = [
      makeScenario(48000, 20, 36000, 20, 0.57),
      makeScenario(60000, 20, 30000, 20, 0.5),
      makeScenario(50000, 20, 40000, 15, 1),
      makeScenario(52000, 18.5, 39000, 21, 0.44), // 22 / 28
    ];

    for (const scenario of scenarios) {
      const expected = calculateScenarioV2(scenario).childSupport;

      const annualExpr = buildScenarioExpression(scenario);
      const annualEval = evaluateExpression(annualExpr);
      expect(annualEval.ok).toBe(true);
      if (annualEval.ok) {
        expect(annualEval.value).toBeCloseTo(expected.deltaA, 8);
      }

      const monthlyExpr = buildScenarioExpression(scenario, { monthly: true });
      const monthlyEval = evaluateExpression(monthlyExpr);
      expect(monthlyEval.ok).toBe(true);
      if (monthlyEval.ok) {
        expect(monthlyEval.value).toBeCloseTo(expected.deltaA / 12, 8);
      }
    }
  });

  it('builds total direct payment expression in V2 direct_to_child mode', () => {
    const directV2 = {
      v: 2 as const,
      modelId: 'generic_v1' as const,
      year: 2026,
      child: { id: 'child_1', careShareA: 0.9, payoutMode: 'direct_to_child' as const },
      parents: {
        a: { netAnnual: 50000, pct: 20 },
        b: { netAnnual: 30000, pct: 15 },
      },
    };

    const annual = evaluateExpression(buildScenarioExpression(directV2));
    expect(annual.ok).toBe(true);
    if (annual.ok) {
      expect(annual.value).toBeCloseTo(14500, 8);
    }

    const monthly = evaluateExpression(buildScenarioExpression(directV2, { monthly: true }));
    expect(monthly.ok).toBe(true);
    if (monthly.ok) {
      expect(monthly.value).toBeCloseTo(14500 / 12, 8);
    }
  });

  it('builds combined multi-child delta expression across between_parents children', () => {
    const multiV2 = {
      v: 2 as const,
      modelId: 'generic_v1' as const,
      year: 2026,
      child: { id: 'child_1', careShareA: 0.5 }, // 50k*20%=10k, 30k*20%=6k -> deltaA=+2000
      children: [
        { id: 'child_2', careShareA: 0.5, pctA: 10, pctB: 10 }, // 5k, 3k -> deltaA=+1000
      ],
      parents: {
        a: { netAnnual: 50000, pct: 20 },
        b: { netAnnual: 30000, pct: 20 },
      },
    };

    const res = evaluateExpression(buildScenarioExpression(multiV2));
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value).toBeCloseTo(3000, 8);
    }
  });
});

describe('computeCareShareFromRatio', () => {
  it('computes normalized share from custom ratios like 22 / 28', () => {
    expect(computeCareShareFromRatio('22', '28')).toBe(0.44);
    expect(computeCareShareFromRatio('1', '3')).toBe(0.25);
    expect(computeCareShareFromRatio('1', '2')).toBe(0.3333);
    expect(computeCareShareFromRatio('2,5', '7,5')).toBe(0.25);
    expect(computeCareShareFromRatio('0', '10')).toBe(0);
    expect(computeCareShareFromRatio('10', '0')).toBe(1);
  });

  it('returns null for zero sum, empty, negative, or non-numeric inputs', () => {
    expect(computeCareShareFromRatio('0', '0')).toBeNull();
    expect(computeCareShareFromRatio('', '28')).toBeNull();
    expect(computeCareShareFromRatio('-5', '10')).toBeNull();
    expect(computeCareShareFromRatio('abc', '10')).toBeNull();
  });
});

describe('computeRatioEdit', () => {
  it('auto-complements symmetrically when edited value is in [10, 100]', () => {
    expect(computeRatioEdit('a', '10', '50', '50', null)).toEqual({
      nextA: '10',
      nextB: '90',
      nextSuppressField: 'b',
      share: 0.1,
    });
    expect(computeRatioEdit('b', '35', '50', '50', null)).toEqual({
      nextA: '65',
      nextB: '35',
      nextSuppressField: 'a',
      share: 0.65,
    });
  });

  it('suppresses auto-complement when editing the second field immediately after', () => {
    const first = computeRatioEdit('a', '22', '50', '50', null);
    expect(first).toEqual({
      nextA: '22',
      nextB: '78',
      nextSuppressField: 'b',
      share: 0.22,
    });
    const second = computeRatioEdit('b', '28', first.nextA, first.nextB, first.nextSuppressField);
    expect(second).toEqual({
      nextA: '22',
      nextB: '28',
      nextSuppressField: 'b',
      share: 0.44,
    });

    const smallFirst = computeRatioEdit('a', '4', '50', '50', null);
    expect(smallFirst.nextB).toBe('50');
    expect(smallFirst.nextSuppressField).toBe('b');
    const secondAfterSmall = computeRatioEdit('b', '12', smallFirst.nextA, smallFirst.nextB, smallFirst.nextSuppressField);
    expect(secondAfterSmall).toEqual({
      nextA: '4',
      nextB: '12',
      nextSuppressField: 'b',
      share: 0.25,
    });
  });

  it('does not complement when value < 10 or > 100', () => {
    expect(computeRatioEdit('a', '9', '5', '3', null)).toEqual({
      nextA: '9',
      nextB: '3',
      nextSuppressField: 'b',
      share: 0.75,
    });
    expect(computeRatioEdit('a', '120', '50', '80', null)).toEqual({
      nextA: '120',
      nextB: '80',
      nextSuppressField: 'b',
      share: 0.6,
    });
  });
});

describe('stepRatioPreservingSum', () => {
  it('keeps sum constant when scrolling either field and clamps at 0 and sum', () => {
    expect(stepRatioPreservingSum('a', 1, '50', '50', 1)).toEqual({
      nextA: '51',
      nextB: '49',
      share: 0.51,
    });
    expect(stepRatioPreservingSum('b', 1, '22', '28', 1)).toEqual({
      nextA: '21',
      nextB: '29',
      share: 0.42,
    });
    expect(stepRatioPreservingSum('a', -1, '4', '3', 1)).toEqual({
      nextA: '3',
      nextB: '4',
      share: 0.4286,
    });
    expect(stepRatioPreservingSum('a', 1, '2', '5', 1)).toEqual({
      nextA: '3',
      nextB: '4',
      share: 0.4286,
    });
    expect(stepRatioPreservingSum('a', -1, '0', '7', 1)).toEqual({
      nextA: '0',
      nextB: '7',
      share: 0,
    });
    expect(stepRatioPreservingSum('b', 1, '0', '7', 1)).toEqual({
      nextA: '0',
      nextB: '7',
      share: 0,
    });
    expect(stepRatioPreservingSum('a', 1, '0', '0', 1)).toBeNull();
  });
});

describe('applyWheelStep', () => {
  it('increments, decrements, clamps, rounds cleanly, and avoids -0', () => {
    expect(applyWheelStep(2026, 1, { step: 1, min: 1900, max: 2200, decimals: 0 })).toBe(2027);
    expect(applyWheelStep(1900, -1, { step: 1, min: 1900, max: 2200, decimals: 0 })).toBe(1900);
    expect(applyWheelStep(2200, 1, { step: 1, min: 1900, max: 2200, decimals: 0 })).toBe(2200);
    expect(applyWheelStep(0.1, 1, { step: 0.2, min: 0, max: 1, decimals: 2 })).toBe(0.3);
    expect(applyWheelStep(0, -1, { step: 100, min: 0, decimals: 0 })).toBe(0);
    expect(Object.is(applyWheelStep(0, -1, { step: 1, min: 0 }), -0)).toBe(false);
  });
});
