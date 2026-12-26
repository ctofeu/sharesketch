import type { IsoCountry } from './types';
import type { CurrencyCode, RulesetModelId } from './v2Types';

export type NationalRulesetModelId = Exclude<RulesetModelId, 'generic_v1' | 'at_stub'>;

export interface CountryManifestEntry {
  readonly country: IsoCountry;
  readonly modelId: NationalRulesetModelId;
  readonly currency: CurrencyCode;
  readonly euMember: boolean;
  readonly group: 'dach' | 'europe' | 'global';
  readonly defaultPayments: 12 | 13 | 14;
  readonly defaultFxToEur?: number;
  readonly ageTierThresholds: readonly number[];
  readonly timezones: readonly string[];
  readonly hashAliases: readonly string[];
  readonly tableFile: string;
  readonly modelLabelDe: string;
  readonly modelLabelEn: string;
}

/**
 * Central manifest registry for newly added EU national models (Waves 1–3).
 * Consumed automatically by `rulesetRegistry.ts`, `tableMeta.ts`, `ageTransitions.ts`,
 * `detectCountry.ts`, `presetHash.ts`, and `App.tsx` so each new country needs minimal wiring.
 */
export const NEW_EU_COUNTRY_MANIFESTS: readonly CountryManifestEntry[] = [];

export function getManifestByModelId(
  modelId: string,
): CountryManifestEntry | undefined {
  return NEW_EU_COUNTRY_MANIFESTS.find((entry) => entry.modelId === modelId);
}

export function getManifestByCountry(
  country: string | undefined,
): CountryManifestEntry | undefined {
  if (!country) return undefined;
  const upper = country.trim().toUpperCase();
  return NEW_EU_COUNTRY_MANIFESTS.find((entry) => entry.country === upper);
}

export function getManifestCurrencyForCountry(
  country: string | undefined,
): CurrencyCode | undefined {
  return getManifestByCountry(country)?.currency;
}

export function getManifestTimezones(): Readonly<Record<string, IsoCountry>> {
  const map: Record<string, IsoCountry> = {};
  for (const entry of NEW_EU_COUNTRY_MANIFESTS) {
    for (const tz of entry.timezones) {
      map[tz] = entry.country;
    }
  }
  return map;
}

export function getManifestHashAliases(): Readonly<Record<string, Exclude<RulesetModelId, 'generic_v1' | 'at_stub'>>> {
  const map: Record<string, Exclude<RulesetModelId, 'generic_v1' | 'at_stub'>> = {};
  for (const entry of NEW_EU_COUNTRY_MANIFESTS) {
    map[entry.country.toLowerCase()] = entry.modelId;
    for (const alias of entry.hashAliases) {
      map[alias.toLowerCase()] = entry.modelId;
    }
  }
  return map;
}
