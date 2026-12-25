import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateItV1 } from '../rulesets/itRuleset';
import { resolveItAssegnoUnicoMonthly, resolveItTable } from '../rulesets/tables/itTables';
import { carryOverNationalToGeneric } from '../v2Mutations';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('IT ruleset adapter (it_v1)', () => {
  it('computes Art. 337-ter proportional split and 50/50 collocamento paritario', () => {
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'it_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 }, // age 10 -> 500 * 12 = 6,000 EUR
      parents: {
        a: { netAnnual: 43200, pct: 0 }, // above 13,200 floor: 30,000 (75%)
        b: { netAnnual: 23200, pct: 0 }, // above 13,200 floor: 10,000 (25%)
      },
    };
    const res = calculateItV1(payload);
    expect(res.currency).toBe('EUR');
    expect(res.childSupport.totalDemand).toBe(6000);
    expect(res.childSupport.betweenParentsTransfer).toMatchObject({
      from: 'parent_a',
      to: 'parent_b',
      annualAmount: 4500,
    });
    expect(res.warnings.some((w) => w.code === 'it_case_by_case_info')).toBe(true);
    expect(res.warnings.some((w) => w.code === 'it_sonderbedarf_info')).toBe(true);

    const shared = calculateItV1({
      ...payload,
      child: { ...payload.child, careShareA: 0.5 },
    });
    // Expected A = 3,000; contrib A = 4,500 -> delta = 1,500
    expect(shared.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(1500, 2);
  });

  it('supports direct_to_child and subsistence floor scaling', () => {
    const direct = calculateItV1({
      ...createDefaultV2Scenario(),
      modelId: 'it_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2006-01', careShareA: 0.5, payoutMode: 'direct_to_child' }, // 740*12 = 8,880
      parents: {
        a: { netAnnual: 43200, pct: 0 }, // 75%
        b: { netAnnual: 23200, pct: 0 }, // 25%
      },
    });
    expect(direct.childSupport.directChildTransfers).toHaveLength(2);
    expect(direct.childSupport.directChildTransfers[0].annualAmount).toBeCloseTo(6660, 2);
    expect(direct.childSupport.directChildTransfers[1].annualAmount).toBeCloseTo(2220, 2);

    const tight = calculateItV1({
      ...createDefaultV2Scenario(),
      modelId: 'it_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 15000, pct: 0 }, // floor 13,200 -> avail 1,800
        b: { netAnnual: 10000, pct: 0 },
      },
    });
    expect(tight.shortfalls).toHaveLength(1);
    expect(tight.warnings.some((w) => w.code === 'it_subsistence_warning')).toBe(true);
    expect(tight.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(1800, 2);
  });

  it('computes Assegno Unico and local-only South Tyrol (IT-BZ) Landeskindergeld + Child-Pool', () => {
    const t = resolveItTable(2026).table;
    expect(resolveItAssegnoUnicoMonthly(t, 12)).toBe(130);
    expect(resolveItAssegnoUnicoMonthly(t, 19)).toBe(65);
    expect(resolveItAssegnoUnicoMonthly(t, 22)).toBe(0);

    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'it_v1',
      year: 2026,
      childBenefitsPoolMode: true,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0.5 },
      parents: {
        a: { netAnnual: 43200, pct: 0 },
        b: { netAnnual: 23200, pct: 0 },
      },
    };
    const nationalRes = calculateItV1(payload);
    const bzRes = calculateItV1(payload, { localRegion: 'IT-BZ' });
    expect(nationalRes.warnings.some((w) => w.code === 'it_bz_regional_allowance_local')).toBe(false);
    expect(bzRes.warnings.some((w) => w.code === 'it_bz_regional_allowance_local')).toBe(true);

    const nationalBenefits = computeChildBenefitsSummary(payload, nationalRes);
    const bzBenefits = computeChildBenefitsSummary(payload, bzRes, { localRegion: 'IT-BZ' });
    expect(nationalBenefits.country).toBe('IT');
    expect(nationalBenefits.totalBenefitsAnnual).toBe(130 * 12);
    expect(bzBenefits.totalBenefitsAnnual).toBe((130 + 70) * 12);
    expect(bzBenefits.poolEnabled).toBe(true);
  });

  it('computes IT spousal sketch (it_30) and carries over IT to generic_v1', () => {
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'it_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 48000, pct: 0 },
        b: { netAnnual: 18000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const res = calculateItV1(payload);
    expect(res.spousalSupport.claims[0].sketchCode).toBe('it_30');
    expect(res.warnings.some((w) => w.code === 'it_spousal_sketch_info')).toBe(true);
    const diff = Math.abs(res.spousalSupport.postChildBaseA - res.spousalSupport.postChildBaseB);
    expect(res.spousalSupport.transfer?.annualAmount).toBeCloseTo(diff * 0.3, 2);

    const carried = carryOverNationalToGeneric(payload, res);
    expect(carried.modelId).toBe('generic_v1');
    expect(carried.child.c).toBe('IT');
    expect(carried.currency).toBeUndefined();
  });
});
