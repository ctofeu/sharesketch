import {
  getManifestByCountry,
  getManifestTimezones,
} from '../domain/countryRegistry';
import type { IsoCountry } from '../domain/types';
import type { CurrencyCode, RulesetModelId } from '../domain/v2Types';

export type NationalRulesetModelId = Exclude<RulesetModelId, 'generic_v1' | 'at_stub'>;

export interface LocalCountryDetection {
  country: IsoCountry;
  modelId: NationalRulesetModelId;
  currency: CurrencyCode;
  source: 'timezone' | 'locale' | 'fallback';
}

export interface DetectCountryOptions {
  timeZone?: string | null;
  navigatorLanguages?: readonly string[];
}

export const COUNTRY_HINT_DISMISSED_KEY = 'sharesketch.countryHintDismissed';

const TIMEZONE_TO_COUNTRY = getManifestTimezones();

function resolveCountryFromTimeZone(tz: string | null | undefined): IsoCountry | null {
  if (!tz || typeof tz !== 'string') return null;
  if (tz in TIMEZONE_TO_COUNTRY) return TIMEZONE_TO_COUNTRY[tz];
  if (tz.startsWith('Australia/')) return 'AU';
  if (tz.startsWith('US/')) return 'US';
  if (tz.startsWith('Canada/')) return 'CA';
  return null;
}

function resolveCountryFromLanguages(languages: readonly string[]): IsoCountry | null {
  for (const tag of languages) {
    if (!tag) continue;
    const parts = tag.replace(/_/g, '-').split('-');
    if (parts.length < 2) continue;
    const region = parts[parts.length - 1].toUpperCase();
    const mapped = region === 'UK' ? 'GB' : region;
    if (getManifestByCountry(mapped)) {
      return mapped as IsoCountry;
    }
  }
  return null;
}

function buildResult(
  country: IsoCountry,
  source: LocalCountryDetection['source'],
): LocalCountryDetection {
  const meta = getManifestByCountry(country)!;
  return {
    country,
    modelId: meta.modelId,
    currency: meta.currency,
    source,
  };
}

/**
 * Recommends a starting country/model strictly locally using IANA timeZone and browser
 * languages. Never requests geolocation permissions, never calls external services, and
 * never writes to `#s=` share payloads.
 */
export function detectLocalCountry(options: DetectCountryOptions = {}): LocalCountryDetection {
  let timeZone: string | null | undefined = options.timeZone;
  if (timeZone === undefined) {
    try {
      timeZone =
        typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : null;
    } catch {
      timeZone = null;
    }
  }

  const tzCountry = resolveCountryFromTimeZone(timeZone);
  if (tzCountry) return buildResult(tzCountry, 'timezone');

  const languages =
    options.navigatorLanguages !== undefined
      ? options.navigatorLanguages
      : typeof navigator !== 'undefined'
        ? navigator.languages?.length
          ? navigator.languages
          : navigator.language
            ? [navigator.language]
            : []
        : [];

  const localeCountry = resolveCountryFromLanguages(languages);
  if (localeCountry) return buildResult(localeCountry, 'locale');

  return buildResult('AT', 'fallback');
}

export function readCountryHintDismissed(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem(COUNTRY_HINT_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeCountryHintDismissed(dismissed: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (dismissed) {
      localStorage.setItem(COUNTRY_HINT_DISMISSED_KEY, '1');
    } else {
      localStorage.removeItem(COUNTRY_HINT_DISMISSED_KEY);
    }
  } catch {
    // Ignore storage restrictions
  }
}

export function clearCountryHintDismissed(): void {
  writeCountryHintDismissed(false);
}
