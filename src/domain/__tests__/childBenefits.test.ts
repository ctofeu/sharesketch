import { describe, expect, it } from 'vitest';
import { computeChildBenefitsSummary } from '../childBenefits';
import { calculateScenarioWithAdapter } from '../rulesetAdapter';
import { carryOverNationalToGeneric } from '../v2Mutations';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('childBenefits breakdown, Child-Pool mode & national->generic carry-over', () => {
  it('breaks down AT 2026 benefits (FBH+KAB, Schulstartgeld, FaBo+, UAB) and settles Child-Pool cleanly', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      childBenefitsPoolMode: true,
      child: {
        id: 'child_1',
        birth: '2016-01', // age 10
        careShareA: 0.5,
        benefitRecipient: 'parent_b',
      },
      parents: {
        a: { netAnnual: 48000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
    };

    const baseRes = calculateScenarioWithAdapter(scenario);
    const summary = computeChildBenefitsSummary(scenario, baseRes);

    expect(summary.country).toBe('AT');
    const fbh = summary.items.find((i) => i.code === 'at_familienbeihilfe_kab');
    const ssg = summary.items.find((i) => i.code === 'at_schulstartgeld');
    const fabo = summary.items.find((i) => i.code === 'at_familienbonus_plus');
    const uab = summary.items.find((i) => i.code === 'at_unterhaltsabsetzbetrag');

    // (171.80 + 70.90) * 12 = 2,912.40
    expect(fbh?.amountAnnual).toBeCloseTo(2912.4, 2);
    expect(fbh?.payoutShares).toEqual({ parent_b: 1 });
    expect(ssg?.amountAnnual).toBeCloseTo(121.4, 2);
    expect(fabo?.amountAnnual).toBeCloseTo(2000.16, 2);
    expect(fabo?.payoutShares).toEqual({ parent_a: 0.5, parent_b: 0.5 });
    expect(uab?.amountAnnual).toBeCloseTo(456, 2);
    expect(uab?.payoutShares).toEqual({ parent_a: 1 });

    // Child-Pool: C_A = 9600, C_B = 4800 -> parent contribs = 14,400
    // Benefits = 2912.40 + 121.40 + 2000.16 + 456 = 5,489.96
    // Pool = 19,889.96 -> 50% = 9,944.98
    // A received: 1000.08 + 456 = 1456.08 -> A delta = 9600 + 1456.08 - 9944.98 = 1111.10
    expect(summary.pool?.totalParentContributionsAnnual).toBeCloseTo(14400, 2);
    expect(summary.pool?.totalBenefitsAnnual).toBeCloseTo(5489.96, 2);
    expect(summary.pool?.totalPoolAnnual).toBeCloseTo(19889.96, 2);
    expect(summary.pool?.betweenParentsTransfer?.from).toBe('parent_a');
    expect(summary.pool?.betweenParentsTransfer?.annualAmount).toBeCloseTo(1111.1, 2);
  });

  it('AT Residenzmodell (0/100 care) transfers both C_A and A-received FaBo+ into Child-Pool', () => {
    const scenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      childBenefitsPoolMode: true,
      child: {
        id: 'child_1',
        birth: '2019-01', // age 7 -> 18%
        careShareA: 0,
        benefitRecipient: 'parent_b',
        taxCreditRecipient: 'split',
      },
      parents: {
        a: { netAnnual: 40000, pct: 0 }, // C_A = 7,200
        b: { netAnnual: 20000, pct: 0 }, // C_B = 3,600
      },
    };
    const baseRes = calculateScenarioWithAdapter(scenario);
    const summary = computeChildBenefitsSummary(scenario, baseRes);
    // A has 0% care -> must forward C_A (7200) + half FaBo (1000.08) + UAB (456) = 8656.08
    expect(summary.pool?.betweenParentsTransfer?.from).toBe('parent_a');
    expect(summary.pool?.betweenParentsTransfer?.annualAmount).toBeCloseTo(8656.08, 2);
  });

  it('applies AT Geschwisterstaffelung for 2 children, DE Kindergeld, and CH-ZG Familienzulage', () => {
    const atTwo: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2024-01', careShareA: 0.5 }, // age 2: 138.40 + 8.60 + 70.90 = 217.90/mo
      children: [{ id: 'child_2', birth: '2022-01', careShareA: 0.5 }], // age 4: 148.00 + 8.60 + 70.90 = 227.50/mo
      parents: { a: { netAnnual: 40000, pct: 0 }, b: { netAnnual: 40000, pct: 0 } },
    };
    const atRes = computeChildBenefitsSummary(atTwo, calculateScenarioWithAdapter(atTwo));
    const fbh1 = atRes.items.find((i) => i.code === 'at_familienbeihilfe_kab' && i.childId === 'child_1');
    const fbh2 = atRes.items.find((i) => i.code === 'at_familienbeihilfe_kab' && i.childId === 'child_2');
    expect(fbh1?.amountAnnual).toBeCloseTo(217.9 * 12, 2);
    expect(fbh2?.amountAnnual).toBeCloseTo(227.5 * 12, 2);

    const deOne: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'de_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0.5 },
      parents: { a: { netAnnual: 48000, pct: 0 }, b: { netAnnual: 24000, pct: 0 } },
    };
    const deRes = computeChildBenefitsSummary(deOne, calculateScenarioWithAdapter(deOne));
    expect(deRes.items[0].code).toBe('de_kindergeld');
    expect(deRes.items[0].amountAnnual).toBeCloseTo(259 * 12, 2);

    const chOne: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0.5 },
      parents: { a: { netAnnual: 84000, pct: 0 }, b: { netAnnual: 48000, pct: 0 } },
    };
    const chRes = computeChildBenefitsSummary(
      chOne,
      calculateScenarioWithAdapter(chOne, { localRegion: 'CH-ZG' }),
      { localRegion: 'CH-ZG' },
    );
    expect(chRes.items[0].code).toBe('ch_familienzulage');
    expect(chRes.items[0].amountAnnual).toBeCloseTo(330 * 12, 2);
    expect(chRes.currency).toBe('CHF');
  });

  it('carryOverNationalToGeneric transfers AT effective percentages and CH currency/implied percentages', () => {
    const atScenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2014-01', careShareA: 0.5 },
      parents: { a: { netAnnual: 60000, pct: 0 }, b: { netAnnual: 36000, pct: 0 } },
    };
    const atResult = calculateScenarioWithAdapter(atScenario);
    const fromAt = carryOverNationalToGeneric(atScenario, atResult);
    expect(fromAt.modelId).toBe('generic_v1');
    expect(fromAt.parents.a.pct).toBe(20);
    expect(fromAt.parents.b.pct).toBe(20);
    expect(fromAt.child.c).toBe('AT');

    const chScenario: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0 },
      parents: {
        a: { netAnnual: 84000, pct: 0, livingCostAnnual: 21600 },
        b: { netAnnual: 48000, pct: 0, livingCostAnnual: 19200 },
      },
    };
    const chResult = calculateScenarioWithAdapter(chScenario);
    const fromCh = carryOverNationalToGeneric(chScenario, chResult);
    expect(fromCh.modelId).toBe('generic_v1');
    expect(fromCh.currency).toBe('CHF');
    expect(fromCh.child.c).toBe('CH');
    expect(fromCh.parents.a.pct).toBeGreaterThan(0);
  });
});
