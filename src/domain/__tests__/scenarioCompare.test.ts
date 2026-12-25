import { describe, expect, it } from 'vitest';
import { compareScenariosV2 } from '../scenarioCompare';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('compareScenariosV2', () => {
  it('computes clean diffs between care-share variants', () => {
    const base: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: { id: 'child_1', careShareA: 0.5 }, // total 16800, expA=8400, contribA=9600 -> deltaA=+1200
      parents: {
        a: { netAnnual: 48000, pct: 20 },
        b: { netAnnual: 36000, pct: 20 },
      },
    };
    const other: V2ScenarioPayload = {
      ...base,
      child: { id: 'child_1', careShareA: 0.57 }, // expA=9576, deltaA=+24
    };

    const cmp = compareScenariosV2(base, other);
    expect(cmp.childCountBase).toBe(1);
    expect(cmp.childCountOther).toBe(1);
    expect(cmp.totalDemandDiff).toBe(0);
    expect(cmp.contributionADiff).toBe(0);
    expect(cmp.betweenParentsDeltaDiff).toBe(-1176);
    expect(cmp.spousalSignedDiff).toBe(0);
  });

  it('tracks multi-child additions and spousal support differences', () => {
    const base: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      parents: {
        a: { netAnnual: 48000, pct: 20 },
        b: { netAnnual: 36000, pct: 20 },
      },
    };
    const other: V2ScenarioPayload = {
      ...base,
      children: [
        {
          id: 'child_2',
          careShareA: 0.5,
          payoutMode: 'direct_to_child',
          pctA: 10, // +4800
          pctB: 10, // +3600
        },
      ],
      spousal: {
        enabled: true,
        mode: 'manual',
        manualAnnual: 2400,
        manualPayer: 'parent_a',
      },
    };

    const cmp = compareScenariosV2(base, other);
    expect(cmp.childCountBase).toBe(1);
    expect(cmp.childCountOther).toBe(2);
    expect(cmp.contributionADiff).toBe(4800);
    expect(cmp.contributionBDiff).toBe(3600);
    expect(cmp.totalDemandDiff).toBe(8400);
    expect(cmp.spousalSignedDiff).toBe(2400);
  });
});
