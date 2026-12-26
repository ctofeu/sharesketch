import { describe, expect, it } from 'vitest';
import { loadV2RulesetAdapter } from '../rulesetRegistry';
import type { V2ScenarioPayload } from '../v2Types';

/**
 * Worked reference calculations for core DACH jurisdictions (AT, DE, CH).
 * These tests lock down the documented mathematical formulas against concrete numbers
 * (non-binding orientation sketches, see TABLE_META in each *Tables.ts file).
 */
describe('core jurisdiction reference calculation cases (AT, DE, CH)', () => {
  it('AT: percentage method (18% age 6–9), competing deduction, Luxusgrenze cap, and spousal 33%/40%', async () => {
    const at = await loadV2RulesetAdapter('at_v1');

    // Case 1: Single child age 8 (birth 2018 -> 18% tier), parent_a = €36,000/yr (€3,000/mo), full care by parent_b
    // Expected: 18% * €36,000 = €6,480/yr (€540/mo), payer = parent_a -> parent_b
    const singleChild: V2ScenarioPayload = {
      v: 2,
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0, c: 'AT' },
      parents: {
        a: { netAnnual: 36000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const r1 = at.calculate(singleChild);
    expect(r1.currency).toBe('EUR');
    expect(r1.childSupport.betweenParentsTransfer?.from).toBe('parent_a');
    expect(r1.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(6480, 2);

    // Case 2: High earner capped at Luxusgrenze (2.0 × Regelbedarf 460 €/mo for 6–9 in 2026 = €920/mo = €11,040/yr)
    const highEarner: V2ScenarioPayload = {
      ...singleChild,
      parents: {
        a: { netAnnual: 240000, pct: 0 },
        b: { netAnnual: 12000, pct: 0 },
      },
    };
    const r2 = at.calculate(highEarner);
    expect(r2.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(11040, 2);
    expect(r2.warnings.some((w) => w.code === 'at_luxusgrenze_cap')).toBe(true);

    // Case 3: Dual-earner spousal support sketch (after child support + 2% competing deduction):
    //   child support = (18% - 2%) * 60000 = €9,600 -> post-child payer net = €50,400
    //   spousal = 40% * (50400 + 20000) - 20000 = €8,160/yr
    const spousalCase: V2ScenarioPayload = {
      ...singleChild,
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 20000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const r3 = at.calculate(spousalCase);
    expect(r3.spousalSupport.transfer?.from).toBe('parent_a');
    expect(r3.spousalSupport.transfer?.annualAmount).toBeCloseTo(8160, 2);

    // Case 4: Single-earner spousal support sketch (after child support + 3% non-earning spouse deduction):
    //   child support = (18% - 3%) * 60000 = €9,000 -> post-child payer net = €51,000
    //   spousal = 33% * 51000 = €16,830/yr
    const singleEarnerSpousal: V2ScenarioPayload = {
      ...spousalCase,
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 0, pct: 0 },
      },
    };
    const r4 = at.calculate(singleEarnerSpousal);
    expect(r4.spousalSupport.transfer?.annualAmount).toBeCloseTo(16830, 2);
  });

  it('DE: Düsseldorfer Tabelle payment (half Kindergeld deducted) and Mangelfall Selbstbehalt protection', async () => {
    const de = await loadV2RulesetAdapter('de_v1');

    // Case 1: Normal payer €48,000/yr (€4,000/mo), child age 8 (birth 2018 -> 6–11 tier), care by parent_b
    const normalCase: V2ScenarioPayload = {
      v: 2,
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0, c: 'DE' },
      parents: {
        a: { netAnnual: 48000, pct: 0, employmentStatus: 'employed' },
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const r1 = de.calculate(normalCase);
    expect(r1.currency).toBe('EUR');
    expect(r1.childSupport.betweenParentsTransfer?.from).toBe('parent_a');
    expect(r1.childSupport.betweenParentsTransfer?.annualAmount).toBeGreaterThan(4000);
    expect(r1.warnings.some((w) => w.code === 'de_mangelfall_scaling')).toBe(false);

    // Case 2: Shortfall (Mangelfall) — low income €18,000/yr (€1,500/mo) triggers Selbstbehalt protection
    const mangelfallCase: V2ScenarioPayload = {
      ...normalCase,
      parents: {
        a: { netAnnual: 18000, pct: 0, employmentStatus: 'employed' },
        b: { netAnnual: 12000, pct: 0 },
      },
    };
    const r2 = de.calculate(mangelfallCase);
    expect(r2.warnings.some((w) => w.code === 'de_mangelfall_scaling')).toBe(true);
    expect(r2.childSupport.betweenParentsTransfer?.annualAmount ?? 0).toBeLessThan(
      r1.childSupport.betweenParentsTransfer?.annualAmount ?? 0,
    );
  });

  it('CH: two-stage BGE 147 III 265 breakdown (Bar + Betreuung + surplus) and Manko protection', async () => {
    const ch = await loadV2RulesetAdapter('ch_v1');

    const standard: V2ScenarioPayload = {
      v: 2,
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2022-01', careShareA: 0, c: 'CH' },
      parents: {
        a: { netAnnual: 96000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const r1 = ch.calculate(standard);
    expect(r1.currency).toBe('CHF');
    const breakdown = r1.childSupport.perChild[0].chBreakdown;
    expect(breakdown).toBeDefined();
    expect(breakdown!.barunterhaltAnnual).toBeGreaterThan(0);
    expect(breakdown!.betreuungsunterhaltAnnual).toBeGreaterThan(0);
    expect(r1.childSupport.betweenParentsTransfer?.from).toBe('parent_a');

    // Low payer income triggers Manko protection
    const manko: V2ScenarioPayload = {
      ...standard,
      parents: {
        a: { netAnnual: 30000, pct: 0 },
        b: { netAnnual: 12000, pct: 0 },
      },
    };
    const r2 = ch.calculate(manko);
    expect(r2.warnings.some((w) => w.code === 'ch_manko_detected')).toBe(true);
  });

  it('AT 2027 & CH 2027: updated Regelbedarf/Luxusgrenze, UAB 39/58/77, Familienbonus split note, and zero fallback', async () => {
    const at = await loadV2RulesetAdapter('at_v1');
    const atHigh: V2ScenarioPayload = {
      v: 2,
      modelId: 'at_v1',
      year: 2027,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0, c: 'AT' }, // age 8 -> 6-9 tier
      parents: {
        a: { netAnnual: 240000, pct: 0 },
        b: { netAnnual: 12000, pct: 0 },
      },
    };
    const rAt = at.calculate(atHigh);
    expect(rAt.warnings.some((w) => w.code === 'table_year_fallback')).toBe(false);
    // 2027 Regelbedarf (6–9) = 470 €/mo -> Luxusgrenze 2.0× = 940 €/mo = 11,280 €/yr
    expect(rAt.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(11280, 2);
    const fbpWarn = rAt.warnings.find((w) => w.code === 'at_familienbonus_plus_info');
    expect(fbpWarn?.params?.uab1).toBe(39);
    expect(fbpWarn?.params?.uab2).toBe(58);
    expect(fbpWarn?.params?.uab3).toBe(77);
    const fbpTrace = rAt.trace.find((t) => t.code === 'at_tax_info');
    expect(fbpTrace?.formula).toContain('ab 2027');

    const ch = await loadV2RulesetAdapter('ch_v1');
    const rCh = ch.calculate({
      v: 2,
      modelId: 'ch_v1',
      year: 2027,
      child: { id: 'child_1', birth: '2022-01', careShareA: 0, c: 'CH' },
      parents: {
        a: { netAnnual: 96000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
    });
    expect(rCh.warnings.some((w) => w.code === 'table_year_fallback')).toBe(false);
  });
});
