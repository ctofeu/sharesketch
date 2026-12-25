import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateLuV1 } from '../rulesets/luRuleset';
import { resolveLuAllocationFamilialeMonthly, resolveLuTable } from '../rulesets/tables/luTables';
import { carryOverNationalToGeneric } from '../v2Mutations';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('LU ruleset adapter (lu_v1)', () => {
  it('computes proportional needs-and-resources settlement and résidence alternée', () => {
    const resPayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'lu_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 }, // age 10 -> 550 * 12 = 6,600 EUR
      parents: {
        a: { netAnnual: 52200, pct: 0 }, // above 22,200 floor: 30,000 (75%)
        b: { netAnnual: 32200, pct: 0 }, // above 22,200 floor: 10,000 (25%)
      },
    };
    const res = calculateLuV1(resPayload);
    expect(res.currency).toBe('EUR');
    expect(res.childSupport.totalDemand).toBe(6600);
    expect(res.childSupport.betweenParentsTransfer).toMatchObject({
      from: 'parent_a',
      to: 'parent_b',
      annualAmount: 4950,
    });
    expect(res.warnings.some((w) => w.code === 'lu_case_by_case_info')).toBe(true);
    expect(res.warnings.some((w) => w.code === 'lu_sonderbedarf_info')).toBe(true);

    const shared = calculateLuV1({
      ...resPayload,
      child: { ...resPayload.child, careShareA: 0.5 },
    });
    // Expected A = 3,300; contrib A = 4,950 -> delta = 1,650
    expect(shared.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(1650, 2);
  });

  it('supports direct_to_child and subsistence floor scaling', () => {
    const direct = calculateLuV1({
      ...createDefaultV2Scenario(),
      modelId: 'lu_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2006-01', careShareA: 0.5, payoutMode: 'direct_to_child' }, // 820*12 = 9,840
      parents: {
        a: { netAnnual: 52200, pct: 0 }, // 75%
        b: { netAnnual: 32200, pct: 0 }, // 25%
      },
    });
    expect(direct.childSupport.directChildTransfers).toHaveLength(2);
    expect(direct.childSupport.directChildTransfers[0].annualAmount).toBeCloseTo(7380, 2);
    expect(direct.childSupport.directChildTransfers[1].annualAmount).toBeCloseTo(2460, 2);

    const tight = calculateLuV1({
      ...createDefaultV2Scenario(),
      modelId: 'lu_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 24000, pct: 0 }, // floor 22,200 -> avail 1,800
        b: { netAnnual: 18000, pct: 0 },
      },
    });
    expect(tight.shortfalls).toHaveLength(1);
    expect(tight.warnings.some((w) => w.code === 'lu_subsistence_warning')).toBe(true);
    expect(tight.childSupport.betweenParentsTransfer?.annualAmount).toBeCloseTo(1800, 2);
  });

  it('computes CAE Allocation familiale (299.86 / 323.38 / 358.58) and Child-Pool mode', () => {
    const table = resolveLuTable(2026).table;
    expect(resolveLuAllocationFamilialeMonthly(table, 4)).toBe(299.86);
    expect(resolveLuAllocationFamilialeMonthly(table, 8)).toBe(323.38);
    expect(resolveLuAllocationFamilialeMonthly(table, 14)).toBe(358.58);

    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'lu_v1',
      year: 2026,
      childBenefitsPoolMode: true,
      child: { id: 'child_1', birth: '2012-01', careShareA: 0.5 }, // age 14 -> 358.58/mo
      parents: {
        a: { netAnnual: 52200, pct: 0 },
        b: { netAnnual: 32200, pct: 0 },
      },
    };
    const res = calculateLuV1(payload);
    const benefits = computeChildBenefitsSummary(payload, res);
    expect(benefits.country).toBe('LU');
    expect(benefits.poolEnabled).toBe(true);
    expect(benefits.items[0].amountMonthly).toBe(358.58);
  });

  it('computes LU spousal sketch (lu_33) and carries over LU + EUR to generic_v1', () => {
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'lu_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 60000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const res = calculateLuV1(payload);
    expect(res.spousalSupport.claims[0].sketchCode).toBe('lu_33');
    expect(res.warnings.some((w) => w.code === 'lu_spousal_sketch_info')).toBe(true);
    const diff = Math.abs(res.spousalSupport.postChildBaseA - res.spousalSupport.postChildBaseB);
    expect(res.spousalSupport.transfer?.annualAmount).toBeCloseTo(diff * 0.33, 2);

    const carried = carryOverNationalToGeneric(payload, res);
    expect(carried.modelId).toBe('generic_v1');
    expect(carried.child.c).toBe('LU');
    expect(carried.currency).toBeUndefined(); // EUR default omitted on wire
  });
});
