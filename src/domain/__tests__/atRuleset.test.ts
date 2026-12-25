import { describe, expect, it } from 'vitest';
import { calculateAtV1 } from '../rulesets/atRuleset';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('AT ruleset adapter (at_v1)', () => {
  it('case 1: Residenzmodell, 1 child age 12 -> 20% = 9,600 EUR/yr', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2014-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 48000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const res = calculateAtV1(scenario);
    expect(res.currency).toBe('EUR');
    expect(res.childSupport.betweenParentsTransfer).toMatchObject({
      from: 'parent_a',
      to: 'parent_b',
      annualAmount: 9600,
    });
    expect(res.warnings.some((w) => w.code === 'at_familienbonus_plus_info')).toBe(true);
    expect(res.trace.some((t) => t.code === 'at_tax_info')).toBe(true);
  });

  it('case 2: 2 children (ages 7 & 12) apply competing-obligation deductions', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0 }, // 18% - 2% = 16% -> 7680
      children: [{ id: 'child_2', birth: '2014-01', careShareA: 0 }], // 20% - 1% = 19% -> 9120
      parents: {
        a: { netAnnual: 48000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const res = calculateAtV1(scenario);
    expect(res.childSupport.perChild[0].contributionA).toBe(7680);
    expect(res.childSupport.perChild[1].contributionA).toBe(9120);
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBe(16800);
  });

  it('case 3: Wechselmodell 50/50 (age 12) uses proportional offset', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2014-01', careShareA: 0.5 },
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 36000, pct: 0 },
      },
    };
    const res = calculateAtV1(scenario);
    expect(res.childSupport.betweenParentsTransfer).toMatchObject({
      from: 'parent_a',
      to: 'parent_b',
      annualAmount: 2400,
    });
    expect(res.warnings.some((w) => w.code === 'at_wechselmodell_info')).toBe(true);
  });

  it('case 4: Luxusgrenze caps age 8 at 2.0 x Regelbedarf (2026: 460 x 12 x 2 = 11,040 EUR)', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 120000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const res = calculateAtV1(scenario);
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBe(11040);
    expect(res.warnings.some((w) => w.code === 'at_luxusgrenze_cap')).toBe(true);
  });

  it('case 5: Patchwork keeps A->B and A->C strictly separate with cross-child deductions', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2014-01', careShareA: 0 }, // A: 19% -> 9120
      children: [
        {
          id: 'child_2',
          birth: '2019-01',
          careShareA: 0,
          parentShares: { parent_a: 0, parent_c: 1 }, // A: 16% -> 7680
        },
      ],
      parents: {
        a: { netAnnual: 48000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
      extraParents: [{ id: 'parent_c', netAnnual: 24000, pct: 0 }],
    };
    const res = calculateAtV1(scenario);
    expect(res.childSupport.interParentTransfers).toEqual([
      expect.objectContaining({ from: 'parent_a', to: 'parent_b', annualAmount: 9120 }),
      expect.objectContaining({ from: 'parent_a', to: 'parent_c', annualAmount: 7680 }),
    ]);
  });

  it('handles mid-year tier transition and 3+ parent fallback warning', () => {
    const midYear: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-07', careShareA: 0 }, // 6m at 18% + 6m at 20% = 19%
      parents: {
        a: { netAnnual: 40000, pct: 0 },
        b: { netAnnual: 20000, pct: 0 },
      },
    };
    const res = calculateAtV1(midYear);
    expect(res.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(40000 * 0.19, 4);
    expect(res.warnings.some((w) => w.code === 'age_tier_mid_year_transition')).toBe(true);

    const coParent: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: {
        id: 'child_1',
        careShareA: 0.4,
        parentShares: { parent_a: 0.4, parent_b: 0.4, parent_c: 0.2 },
      },
      parents: {
        a: { netAnnual: 40000, pct: 10 },
        b: { netAnnual: 40000, pct: 10 },
      },
      extraParents: [{ id: 'parent_c', netAnnual: 40000, pct: 10 }],
    };
    expect(calculateAtV1(coParent).warnings.some((w) => w.code === 'multi_parent_national_fallback')).toBe(true);
  });

  it('emits Anspannung, Sonderbedarf, and adult self-sufficiency notices', () => {
    const lowIncomeAdult: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2006-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 0, pct: 0 },
        b: { netAnnual: 30000, pct: 0 },
      },
    };
    const res = calculateAtV1(lowIncomeAdult);
    const anspannung = res.warnings.find((w) => w.code === 'at_anspannung_info');
    expect(anspannung?.severity).toBe('warning');
    expect(anspannung?.params?.triggered).toBe(1);
    expect(res.warnings.some((w) => w.code === 'at_sonderbedarf_info')).toBe(true);
    expect(res.warnings.some((w) => w.code === 'at_adult_self_support_info')).toBe(true);
  });

  it('computes AT spousal sketches (33% single earner vs 40% dual earner)', () => {
    const singleEarner = calculateAtV1({
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 }, // A pays 20% = 10,000 -> postChild A = 40,000
      parents: {
        a: { netAnnual: 50000, pct: 0 },
        b: { netAnnual: 0, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    });
    expect(singleEarner.spousalSupport.claims[0].sketchCode).toBe('at_33');
    // Competing spouse deduction (-3%): child support 17% = 8,500 -> postChild A = 41,500
    expect(singleEarner.spousalSupport.postChildBaseA).toBeCloseTo(41500, 2);
    expect(singleEarner.spousalSupport.transfer?.annualAmount).toBeCloseTo(41500 * 0.33, 2);
    expect(singleEarner.warnings.some((w) => w.code === 'at_spousal_sketch_info')).toBe(true);

    const dualEarner = calculateAtV1({
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 }, // A pays 17% or 20% depending on spouse income
      parents: {
        a: { netAnnual: 50000, pct: 0 },
        b: { netAnnual: 20000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    });
    expect(dualEarner.spousalSupport.claims[0].sketchCode).toBe('at_40');
    const high = Math.max(
      dualEarner.spousalSupport.postChildBaseA,
      dualEarner.spousalSupport.postChildBaseB,
    );
    const low = Math.min(
      dualEarner.spousalSupport.postChildBaseA,
      dualEarner.spousalSupport.postChildBaseB,
    );
    expect(dualEarner.spousalSupport.transfer?.annualAmount).toBeCloseTo(
      (high + low) * 0.4 - low,
      2,
    );
  });
});
