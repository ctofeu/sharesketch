import type { CalculationResult, FlowDirection, V1ScenarioPayload } from './types';

const BALANCED_EPSILON = 1e-9;

function normalizeZero(value: number): number {
  return Math.abs(value) < BALANCED_EPSILON ? 0 : value;
}

function assertFiniteRange(value: number, min: number, max: number, label: string): void {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new RangeError(`${label} must be a finite number in [${min}, ${max}], received ${value}.`);
  }
}

/**
 * Pure calculation engine for the `generic_v1` model (SPECS.md Section 3 & Section 7).
 *
 * Formulas:
 * - contributionA = netAnnualA * (pctA / 100)
 * - contributionB = netAnnualB * (pctB / 100)
 * - totalDemand = contributionA + contributionB
 * - careShareB = 1 - careShareA
 * - expectedByCareA = totalDemand * careShareA
 * - expectedByCareB = totalDemand * careShareB
 * - deltaA = contributionA - expectedByCareA
 *
 * Flow direction (reconciling Section 3's formula with Section 7's acceptance tests):
 * Algebraically, deltaA = contributionA * careShareB - contributionB * careShareA.
 * - |deltaA| < 1e-9 -> 'balanced' (0 €)
 * - deltaA > 0      -> 'a_to_b' (parent_a pays parent_b)
 * - deltaA < 0      -> 'b_to_a' (parent_b pays parent_a)
 *
 * Verification against Section 7 acceptance criteria:
 * - Equal income + 50/50 care -> deltaA = 0 -> balanced (0 €)
 * - Higher earner A + 50/50 care -> deltaA > 0 -> parent_a pays parent_b
 * - 100/0 care (careShareA = 1) -> deltaA = -contributionB -> parent_b pays full contributionB to parent_a
 * - 0/100 care (careShareA = 0) -> deltaA = +contributionA -> parent_a pays full contributionA to parent_b
 */
export function calculateGenericV1(payload: V1ScenarioPayload): CalculationResult {
  const { netAnnual: netAnnualA, pct: pctA } = payload.parents.a;
  const { netAnnual: netAnnualB, pct: pctB } = payload.parents.b;
  const careShareA = payload.child.careShareA;

  assertFiniteRange(netAnnualA, 0, Number.MAX_SAFE_INTEGER, 'parents.a.netAnnual');
  assertFiniteRange(netAnnualB, 0, Number.MAX_SAFE_INTEGER, 'parents.b.netAnnual');
  assertFiniteRange(pctA, 0, 100, 'parents.a.pct');
  assertFiniteRange(pctB, 0, 100, 'parents.b.pct');
  assertFiniteRange(careShareA, 0, 1, 'child.careShareA');

  const careShareB = normalizeZero(1 - careShareA);
  const contributionA = normalizeZero(netAnnualA * (pctA / 100));
  const contributionB = normalizeZero(netAnnualB * (pctB / 100));
  const totalDemand = normalizeZero(contributionA + contributionB);
  const expectedByCareA = normalizeZero(totalDemand * careShareA);
  const expectedByCareB = normalizeZero(totalDemand * careShareB);
  const rawDeltaA = contributionA - expectedByCareA;

  let direction: FlowDirection = 'balanced';
  let deltaA = 0;
  let annualTransfer = 0;

  if (Math.abs(rawDeltaA) >= BALANCED_EPSILON) {
    deltaA = rawDeltaA;
    annualTransfer = Math.abs(rawDeltaA);
    direction = rawDeltaA > 0 ? 'a_to_b' : 'b_to_a';
  }

  return {
    modelId: 'generic_v1',
    contributionA,
    contributionB,
    totalDemand,
    careShareA: normalizeZero(careShareA),
    careShareB,
    expectedByCareA,
    expectedByCareB,
    deltaA,
    direction,
    annualTransfer,
    monthlyTransfer: annualTransfer === 0 ? 0 : annualTransfer / 12,
  };
}
