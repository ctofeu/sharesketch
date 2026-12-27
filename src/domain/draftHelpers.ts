import { sanitizeSlotLabel } from '../storage/scenarioStore';
import {
  compactCountryForPayload,
  normalizeCountryPeriods,
  normalizeRegionCode,
} from './countryPeriods';
import { DEFAULT_COUNTRY, type CountryPeriod, type LocalScenarioRecord } from './types';
import type { V2ScenarioPayload } from './v2Types';

export function withCompactedCountryV2(
  base: V2ScenarioPayload,
  periods: readonly CountryPeriod[],
): V2ScenarioPayload {
  const compacted = compactCountryForPayload(periods, DEFAULT_COUNTRY);
  const child: V2ScenarioPayload['child'] = {
    id: base.child.id,
    careShareA: base.child.careShareA,
  };
  if (base.child.ageBracket !== undefined) child.ageBracket = base.child.ageBracket;
  if (base.child.birth !== undefined) child.birth = base.child.birth;
  if (base.child.payoutMode === 'direct_to_child') child.payoutMode = 'direct_to_child';
  if (base.child.parentShares) child.parentShares = { ...base.child.parentShares };
  if (base.child.parentPcts) child.parentPcts = { ...base.child.parentPcts };
  if (base.child.ownIncomeAnnual !== undefined) child.ownIncomeAnnual = base.child.ownIncomeAnnual;
  if (base.child.childcareCostAnnual !== undefined) child.childcareCostAnnual = base.child.childcareCostAnnual;
  if (base.child.specialNeedsAnnual !== undefined) child.specialNeedsAnnual = base.child.specialNeedsAnnual;
  if (base.child.benefitRecipient !== undefined) child.benefitRecipient = base.child.benefitRecipient;
  if (base.child.taxCreditRecipient !== undefined && base.child.taxCreditRecipient !== 'split') {
    child.taxCreditRecipient = base.child.taxCreditRecipient;
  }
  if (compacted.c !== undefined) child.c = compacted.c;
  if (compacted.cp !== undefined) child.cp = compacted.cp;
  return {
    v: 2,
    modelId: base.modelId,
    year: base.year,
    ...(base.currency ? { currency: base.currency } : {}),
    ...(base.childBenefitsPoolMode === true ? { childBenefitsPoolMode: true } : {}),
    child,
    ...(base.children && base.children.length > 0 ? { children: base.children } : {}),
    parents: {
      a: { ...base.parents.a },
      b: { ...base.parents.b },
    },
    ...(base.extraParents && base.extraParents.length > 0
      ? { extraParents: base.extraParents }
      : {}),
    ...(base.spousal?.enabled ? { spousal: { ...base.spousal } } : {}),
    ...(base.extraSpousals && base.extraSpousals.length > 0
      ? { extraSpousals: base.extraSpousals.map((s) => ({ ...s })) }
      : {}),
  };
}

export function buildLocalRecord(
  id: string,
  payload: V2ScenarioPayload,
  countryPeriods: readonly CountryPeriod[],
  localRegion: string,
  localLabel: string,
): LocalScenarioRecord {
  const region = normalizeRegionCode(localRegion);
  const label = sanitizeSlotLabel(localLabel);
  return {
    id,
    updatedAt: Date.now(),
    payload,
    localMeta: {
      countryPeriods: normalizeCountryPeriods(countryPeriods),
      ...(label ? { label } : {}),
      ...(region ? { region } : {}),
    },
  };
}

export function getBaseUrlWithoutHash(): string {
  const url = new URL(window.location.href);
  url.hash = '';
  return url.toString();
}
