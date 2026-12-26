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
export const NEW_EU_COUNTRY_MANIFESTS: readonly CountryManifestEntry[] = [
  {
    country: 'PL',
    modelId: 'pl_v1',
    currency: 'PLN',
    euMember: true,
    group: 'europe',
    defaultPayments: 12,
    defaultFxToEur: 0.235,
    ageTierThresholds: [6, 12, 18],
    timezones: ['Europe/Warsaw'],
    hashAliases: ['pl'],
    tableFile: 'src/domain/rulesets/tables/plTables.ts',
    modelLabelDe: 'Polen · KRO (pl_v1, PLN)',
    modelLabelEn: 'Poland · KRO (pl_v1, PLN)',
  },
  {
    country: 'CZ',
    modelId: 'cz_v1',
    currency: 'CZK',
    euMember: true,
    group: 'europe',
    defaultPayments: 12,
    defaultFxToEur: 0.04,
    ageTierThresholds: [6, 11, 16, 18],
    timezones: ['Europe/Prague'],
    hashAliases: ['cz'],
    tableFile: 'src/domain/rulesets/tables/czTables.ts',
    modelLabelDe: 'Tschechien · MSp (cz_v1, CZK)',
    modelLabelEn: 'Czechia · MSp (cz_v1, CZK)',
  },
  {
    country: 'SK',
    modelId: 'sk_v1',
    currency: 'EUR',
    euMember: true,
    group: 'europe',
    defaultPayments: 12,
    ageTierThresholds: [6, 11, 16, 18],
    timezones: ['Europe/Bratislava'],
    hashAliases: ['sk'],
    tableFile: 'src/domain/rulesets/tables/skTables.ts',
    modelLabelDe: 'Slowakei · ZoR (sk_v1, EUR)',
    modelLabelEn: 'Slovakia · ZoR (sk_v1, EUR)',
  },
  {
    country: 'HU',
    modelId: 'hu_v1',
    currency: 'HUF',
    euMember: true,
    group: 'europe',
    defaultPayments: 12,
    defaultFxToEur: 0.0025,
    ageTierThresholds: [6, 12, 18],
    timezones: ['Europe/Budapest'],
    hashAliases: ['hu'],
    tableFile: 'src/domain/rulesets/tables/huTables.ts',
    modelLabelDe: 'Ungarn · Ptk. (hu_v1, HUF)',
    modelLabelEn: 'Hungary · Ptk. (hu_v1, HUF)',
  },
];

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
