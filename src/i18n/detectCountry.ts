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

const COUNTRY_META: Readonly<
  Record<IsoCountry, { modelId: NationalRulesetModelId; currency: CurrencyCode }>
> = {
  AT: { modelId: 'at_v1', currency: 'EUR' },
  DE: { modelId: 'de_v1', currency: 'EUR' },
  CH: { modelId: 'ch_v1', currency: 'CHF' },
  LI: { modelId: 'li_v1', currency: 'CHF' },
  LU: { modelId: 'lu_v1', currency: 'EUR' },
  BE: { modelId: 'be_v1', currency: 'EUR' },
  IT: { modelId: 'it_v1', currency: 'EUR' },
  FR: { modelId: 'fr_v1', currency: 'EUR' },
  NL: { modelId: 'nl_v1', currency: 'EUR' },
  IE: { modelId: 'ie_v1', currency: 'EUR' },
  MT: { modelId: 'mt_v1', currency: 'EUR' },
  GB: { modelId: 'uk_v1', currency: 'GBP' },
  US: { modelId: 'us_v1', currency: 'USD' },
  CA: { modelId: 'ca_v1', currency: 'CAD' },
  AU: { modelId: 'au_v1', currency: 'AUD' },
  ES: { modelId: 'es_v1', currency: 'EUR' },
  NZ: { modelId: 'nz_v1', currency: 'NZD' },
  DK: { modelId: 'dk_v1', currency: 'DKK' },
  SE: { modelId: 'se_v1', currency: 'SEK' },
  NO: { modelId: 'no_v1', currency: 'NOK' },
  FI: { modelId: 'fi_v1', currency: 'EUR' },
  IS: { modelId: 'is_v1', currency: 'ISK' },
  HR: { modelId: 'hr_v1', currency: 'EUR' },
  BA: { modelId: 'ba_v1', currency: 'BAM' },
  RS: { modelId: 'rs_v1', currency: 'RSD' },
  ME: { modelId: 'me_v1', currency: 'EUR' },
  SI: { modelId: 'si_v1', currency: 'EUR' },
};

const TIMEZONE_TO_COUNTRY: Readonly<Record<string, IsoCountry>> = {
  'Europe/Vienna': 'AT',
  'Europe/Berlin': 'DE',
  'Europe/Busingen': 'DE',
  'Europe/Zurich': 'CH',
  'Europe/Vaduz': 'LI',
  'Europe/Luxembourg': 'LU',
  'Europe/Brussels': 'BE',
  'Europe/Rome': 'IT',
  'Europe/Paris': 'FR',
  'Europe/Amsterdam': 'NL',
  'Europe/Dublin': 'IE',
  'Europe/Malta': 'MT',
  'Europe/London': 'GB',
  'Europe/Belfast': 'GB',
  'Europe/Madrid': 'ES',
  'Atlantic/Canary': 'ES',
  'Africa/Ceuta': 'ES',
  'Europe/Copenhagen': 'DK',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Helsinki': 'FI',
  'Europe/Mariehamn': 'FI',
  'Atlantic/Reykjavik': 'IS',
  'Europe/Zagreb': 'HR',
  'Europe/Sarajevo': 'BA',
  'Europe/Belgrade': 'RS',
  'Europe/Podgorica': 'ME',
  'Europe/Ljubljana': 'SI',
  'Pacific/Auckland': 'NZ',
  'Pacific/Chatham': 'NZ',
  // Canada
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Montreal': 'CA',
  'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA',
  'America/Halifax': 'CA',
  'America/St_Johns': 'CA',
  'America/Regina': 'CA',
  'America/Moncton': 'CA',
  'America/Whitehorse': 'CA',
  'America/Yellowknife': 'CA',
  'America/Iqaluit': 'CA',
  // United States
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Phoenix': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  'America/Detroit': 'US',
  'America/Indiana/Indianapolis': 'US',
  'America/Boise': 'US',
};

function resolveCountryFromTimeZone(tz: string | null | undefined): IsoCountry | null {
  if (!tz || typeof tz !== 'string') return null;
  if (tz in TIMEZONE_TO_COUNTRY) return TIMEZONE_TO_COUNTRY[tz];
  const manifestTzs = getManifestTimezones();
  if (tz in manifestTzs) return manifestTzs[tz];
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
    if (mapped in COUNTRY_META || getManifestByCountry(mapped)) {
      return mapped as IsoCountry;
    }
  }
  return null;
}

function buildResult(
  country: IsoCountry,
  source: LocalCountryDetection['source'],
): LocalCountryDetection {
  const meta = COUNTRY_META[country] ?? getManifestByCountry(country)!;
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
