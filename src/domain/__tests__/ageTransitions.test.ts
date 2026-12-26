import { describe, expect, it } from 'vitest';
import { computeNextAgeTransitions, getAgeTierThresholds } from '../ageTransitions';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('ageTransitions', () => {
  it('returns empty thresholds and preview for generic_v1', () => {
    expect(getAgeTierThresholds('generic_v1')).toEqual([]);
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'generic_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-07', careShareA: 0.5 },
    };
    expect(computeNextAgeTransitions(payload)).toEqual([]);
  });

  it('detects current-year YYYY-MM and future YYYY transitions for AT, DE, AU, and HR', () => {
    const atPayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-07', careShareA: 0.5, c: 'AT' },
    };
    expect(computeNextAgeTransitions(atPayload)).toEqual([
      {
        childId: 'child_1',
        currentAgeAtYearStart: 9,
        nextAge: 10,
        transitionYear: 2026,
        transitionMonth: 7,
        isCurrentYear: true,
      },
    ]);

    const dePayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018', careShareA: 0.5, c: 'DE' },
    };
    expect(computeNextAgeTransitions(dePayload)).toEqual([
      {
        childId: 'child_1',
        currentAgeAtYearStart: 8,
        nextAge: 12,
        transitionYear: 2030,
        isCurrentYear: false,
      },
    ]);

    const auPayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'au_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2013-04', careShareA: 0.5, c: 'AU' },
    };
    expect(computeNextAgeTransitions(auPayload)[0]).toMatchObject({
      nextAge: 13,
      transitionYear: 2026,
      transitionMonth: 4,
      isCurrentYear: true,
    });

    const hrPayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'hr_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2019-11', careShareA: 0.5, c: 'HR' },
    };
    expect(computeNextAgeTransitions(hrPayload)[0]).toMatchObject({
      nextAge: 7,
      transitionYear: 2026,
      transitionMonth: 11,
    });
  });

  it('skips children without birth date or past the highest threshold', () => {
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', ageBracket: '3-9', careShareA: 0.5, c: 'AT' },
      children: [{ id: 'child_2', birth: '2005-01', careShareA: 0.5, c: 'AT' }],
    };
    expect(computeNextAgeTransitions(payload)).toEqual([]);
  });
});
