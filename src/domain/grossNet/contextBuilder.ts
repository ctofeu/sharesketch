import { deriveAgeInfoForYear } from '../birthDate';
import { getManifestByCountry, getManifestByGrossNetCountry, getManifestByModelId } from '../countryRegistry';
import { DEFAULT_COUNTRY, type CountryPeriod } from '../types';
import {
  getAllV2Children,
  type CurrencyCode,
  type V2ParentTotals,
  type V2ScenarioPayload,
} from '../v2Types';
import type { GrossNetCountry, GrossNetScenarioContext } from './types';

export interface BuildGrossNetContextParams {
  slotId: string;
  parentId: string;
  payload: V2ScenarioPayload;
  countryPeriods: readonly CountryPeriod[];
  activeCurrency: CurrencyCode;
  localRegion?: string;
  parentTotals: Readonly<Record<string, V2ParentTotals>>;
}

/**
 * Resolves the Gross-to-Net scenario context for a single parent using `countryRegistry.ts`
 * as the single source of truth for country/tax-engine mappings.
 */
export function buildGrossNetContextForParent({
  slotId,
  parentId,
  payload,
  countryPeriods,
  activeCurrency,
  localRegion,
  parentTotals,
}: BuildGrossNetContextParams): GrossNetScenarioContext {
  const modelManifest = getManifestByModelId(payload.modelId);
  const fallbackCountry = countryPeriods[0]?.[0] ?? payload.child.c ?? DEFAULT_COUNTRY;
  const scenarioCountry = modelManifest?.country ?? fallbackCountry;
  const country: GrossNetCountry =
    modelManifest?.grossNetCountry ??
    getManifestByCountry(scenarioCountry)?.grossNetCountry ??
    getManifestByGrossNetCountry(scenarioCountry)?.grossNetCountry ??
    'AT';

  const children = getAllV2Children(payload);
  let childrenUnder18Count = 0;
  let children18PlusCount = 0;
  let isPrimaryCarerAnyChild = false;

  for (const ch of children) {
    if (!ch.parentIds.includes(parentId)) continue;
    const share = ch.parentShares[parentId] ?? 0;
    if (share >= 0.5) isPrimaryCarerAnyChild = true;
    if (ch.birth) {
      const info = deriveAgeInfoForYear(ch.birth, payload.year);
      if (info && info.ageAtYearEnd >= 18) children18PlusCount += 1;
      else childrenUnder18Count += 1;
    } else if (ch.ageBracket === '19+') {
      children18PlusCount += 1;
    } else {
      childrenUnder18Count += 1;
    }
  }

  const totals = parentTotals[parentId];
  const isCashPayerAnyChild = Boolean(totals && totals.totalCashOutgoing > 0);

  return {
    slotId,
    parentId,
    country,
    scenarioCountry,
    year: payload.year,
    currency: activeCurrency,
    ...(localRegion ? { localRegion } : {}),
    childrenUnder18Count,
    children18PlusCount,
    isPrimaryCarerAnyChild,
    isCashPayerAnyChild,
  };
}
