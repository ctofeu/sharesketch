import { calculateScenarioWithAdapter } from './rulesetAdapter';
import {
  getAllV2Children,
  type CurrencyCode,
  type V2CalculationResult,
  type V2ScenarioPayload,
} from './v2Types';

export interface ScenarioComparisonResult {
  base: V2CalculationResult;
  other: V2CalculationResult;
  baseCurrency: CurrencyCode;
  otherCurrency: CurrencyCode;
  currencyMismatch: boolean;
  childCountBase: number;
  childCountOther: number;
  contributionADiff: number; // other - base
  contributionBDiff: number; // other - base
  totalDemandDiff: number; // other - base
  /** Difference in signed parent_a->parent_b child offset (other - base). */
  betweenParentsDeltaDiff: number;
  /** Difference in signed parent_a->parent_b spousal transfer (other - base). */
  spousalSignedDiff: number;
}

function normalizeZero(value: number): number {
  return Math.abs(value) < 1e-9 ? 0 : value;
}

function signedSpousal(result: V2CalculationResult): number {
  const transfer = result.spousalSupport.transfer;
  if (!transfer) return 0;
  return transfer.from === 'parent_a' ? transfer.annualAmount : -transfer.annualAmount;
}

/**
 * Pure side-by-side comparison helper for two V2 scenario payloads.
 * Uses each scenario's active ruleset adapter and flags currency mismatches
 * so EUR and CHF amounts are never silently subtracted from one another.
 */
export function compareScenariosV2(
  basePayload: V2ScenarioPayload,
  otherPayload: V2ScenarioPayload,
): ScenarioComparisonResult {
  const base = calculateScenarioWithAdapter(basePayload);
  const other = calculateScenarioWithAdapter(otherPayload);
  const currencyMismatch = base.currency !== other.currency;

  return {
    base,
    other,
    baseCurrency: base.currency,
    otherCurrency: other.currency,
    currencyMismatch,
    childCountBase: getAllV2Children(basePayload).length,
    childCountOther: getAllV2Children(otherPayload).length,
    contributionADiff: normalizeZero(
      other.childSupport.contributionA - base.childSupport.contributionA,
    ),
    contributionBDiff: normalizeZero(
      other.childSupport.contributionB - base.childSupport.contributionB,
    ),
    totalDemandDiff: normalizeZero(
      other.childSupport.totalDemand - base.childSupport.totalDemand,
    ),
    betweenParentsDeltaDiff: normalizeZero(
      other.childSupport.deltaA - base.childSupport.deltaA,
    ),
    spousalSignedDiff: normalizeZero(signedSpousal(other) - signedSpousal(base)),
  };
}
