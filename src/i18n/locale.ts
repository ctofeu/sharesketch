export type Locale =
  | 'de'
  | 'en'
  | 'fr'
  | 'it'
  | 'nl'
  | 'lb'
  | 'rm'
  | 'es'
  | 'da'
  | 'sv'
  | 'nb'
  | 'fi'
  | 'is'
  | 'hr'
  | 'bs'
  | 'sr'
  | 'sl'
  | 'pl'
  | 'cs'
  | 'sk'
  | 'hu'
  | 'ro'
  | 'bg'
  | 'pt'
  | 'el'
  | 'et'
  | 'lv'
  | 'lt';

export interface SupportedLocaleMeta {
  code: Locale;
  shortCode: string;
  nativeLabel: string;
}

export const SUPPORTED_LOCALES: readonly SupportedLocaleMeta[] = [
  { code: 'de', shortCode: 'DE', nativeLabel: 'DE · Deutsch' },
  { code: 'en', shortCode: 'EN', nativeLabel: 'EN · English' },
  { code: 'fr', shortCode: 'FR', nativeLabel: 'FR · Français' },
  { code: 'it', shortCode: 'IT', nativeLabel: 'IT · Italiano' },
  { code: 'nl', shortCode: 'NL', nativeLabel: 'NL · Nederlands' },
  { code: 'lb', shortCode: 'LB', nativeLabel: 'LB · Lëtzebuergesch' },
  { code: 'rm', shortCode: 'RM', nativeLabel: 'RM · Rumantsch' },
  { code: 'es', shortCode: 'ES', nativeLabel: 'ES · Español' },
  { code: 'da', shortCode: 'DA', nativeLabel: 'DA · Dansk' },
  { code: 'sv', shortCode: 'SV', nativeLabel: 'SV · Svenska' },
  { code: 'nb', shortCode: 'NB', nativeLabel: 'NB · Norsk' },
  { code: 'fi', shortCode: 'FI', nativeLabel: 'FI · Suomi' },
  { code: 'is', shortCode: 'IS', nativeLabel: 'IS · Íslenska' },
  { code: 'hr', shortCode: 'HR', nativeLabel: 'HR · Hrvatski' },
  { code: 'bs', shortCode: 'BS', nativeLabel: 'BS · Bosanski' },
  { code: 'sr', shortCode: 'SR', nativeLabel: 'SR · Srpski' },
  { code: 'sl', shortCode: 'SL', nativeLabel: 'SL · Slovenščina' },
  { code: 'pl', shortCode: 'PL', nativeLabel: 'PL · Polski' },
  { code: 'cs', shortCode: 'CS', nativeLabel: 'CS · Čeština' },
  { code: 'sk', shortCode: 'SK', nativeLabel: 'SK · Slovenčina' },
  { code: 'hu', shortCode: 'HU', nativeLabel: 'HU · Magyar' },
  { code: 'ro', shortCode: 'RO', nativeLabel: 'RO · Română' },
  { code: 'bg', shortCode: 'BG', nativeLabel: 'BG · Български' },
  { code: 'pt', shortCode: 'PT', nativeLabel: 'PT · Português' },
  { code: 'el', shortCode: 'EL', nativeLabel: 'EL · Ελληνικά' },
  { code: 'et', shortCode: 'ET', nativeLabel: 'ET · Eesti' },
  { code: 'lv', shortCode: 'LV', nativeLabel: 'LV · Latviešu' },
  { code: 'lt', shortCode: 'LT', nativeLabel: 'LT · Lietuvių' },
];

const LOCALE_SET: ReadonlySet<string> = new Set(SUPPORTED_LOCALES.map((l) => l.code));

export const LOCALE_STORAGE_KEY = 'sharesketch.locale';

export interface DetectLocaleOptions {
  stored?: string | null;
  navigatorLanguages?: readonly string[];
}

function isSupportedLocale(value: string | null | undefined): value is Locale {
  return typeof value === 'string' && LOCALE_SET.has(value);
}

/**
 * Resolves the UI locale strictly from local storage / browser language.
 * Never reads `lang` from a share payload (per SPECS.md Section 4).
 */
export function detectInitialLocale(options: DetectLocaleOptions = {}): Locale {
  const stored = options.stored !== undefined ? options.stored : readStoredLocale();
  if (isSupportedLocale(stored)) return stored;

  const languages =
    options.navigatorLanguages !== undefined
      ? options.navigatorLanguages
      : typeof navigator !== 'undefined'
        ? (navigator.languages?.length ? navigator.languages : [navigator.language])
        : [];

  for (const tag of languages) {
    if (!tag) continue;
    const normalized = tag.toLowerCase();
    if (normalized === 'no' || normalized.startsWith('no-') || normalized === 'nn' || normalized.startsWith('nn-')) {
      return 'nb';
    }
    for (const prefix of [
      'de', 'en', 'fr', 'it', 'nl', 'lb', 'rm',
      'es', 'da', 'sv', 'nb', 'fi', 'is', 'hr', 'bs', 'sr', 'sl',
      'pl', 'cs', 'sk', 'hu', 'ro', 'bg', 'pt', 'el', 'et', 'lv', 'lt',
    ] as const) {
      if (normalized === prefix || normalized.startsWith(`${prefix}-`) || normalized.startsWith(`${prefix}_`)) {
        return prefix;
      }
    }
  }

  return 'de';
}

export function readStoredLocale(): Locale | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const val = localStorage.getItem(LOCALE_STORAGE_KEY);
    return isSupportedLocale(val) ? val : null;
  } catch {
    return null;
  }
}

export function writeStoredLocale(locale: Locale): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage restrictions
  }
}

export type FormatCurrencyCode =
  | 'EUR'
  | 'CHF'
  | 'USD'
  | 'GBP'
  | 'CAD'
  | 'AUD'
  | 'NZD'
  | 'DKK'
  | 'SEK'
  | 'NOK'
  | 'ISK'
  | 'BAM'
  | 'RSD'
  | 'PLN'
  | 'CZK'
  | 'HUF'
  | 'RON';

export function getIntlLocaleTag(
  locale: Locale,
  currency: FormatCurrencyCode = 'EUR',
): string {
  switch (locale) {
    case 'de':
      return currency === 'CHF' ? 'de-CH' : 'de-AT';
    case 'en':
      return currency === 'CHF'
        ? 'en-CH'
        : currency === 'USD'
          ? 'en-US'
          : currency === 'GBP'
            ? 'en-GB'
            : currency === 'CAD'
              ? 'en-CA'
              : currency === 'AUD'
                ? 'en-AU'
                : currency === 'NZD'
                  ? 'en-NZ'
                  : 'en-IE';
    case 'fr':
      return currency === 'CHF' ? 'fr-CH' : currency === 'CAD' ? 'fr-CA' : 'fr-FR';
    case 'it':
      return currency === 'CHF' ? 'it-CH' : 'it-IT';
    case 'nl':
      return 'nl-BE';
    case 'lb':
      return 'lb-LU';
    case 'rm':
      return 'rm-CH';
    case 'es':
      return 'es-ES';
    case 'da':
      return 'da-DK';
    case 'sv':
      return 'sv-SE';
    case 'nb':
      return 'nb-NO';
    case 'fi':
      return 'fi-FI';
    case 'is':
      return 'is-IS';
    case 'hr':
      return 'hr-HR';
    case 'bs':
      return 'bs-BA';
    case 'sr':
      return 'sr-Latn-RS';
    case 'sl':
      return 'sl-SI';
    case 'pl':
      return 'pl-PL';
    case 'cs':
      return 'cs-CZ';
    case 'sk':
      return 'sk-SK';
    case 'hu':
      return 'hu-HU';
    case 'ro':
      return 'ro-RO';
    case 'bg':
      return 'bg-BG';
    case 'pt':
      return 'pt-PT';
    case 'el':
      return 'el-GR';
    case 'et':
      return 'et-EE';
    case 'lv':
      return 'lv-LV';
    case 'lt':
      return 'lt-LT';
  }
}

function safeNumberFormat(tag: string, options: Intl.NumberFormatOptions, value: number): string {
  try {
    return new Intl.NumberFormat(tag, options).format(value);
  } catch {
    const fallback = tag.startsWith('rm') || tag.endsWith('-CH') ? 'de-CH' : 'de-AT';
    return new Intl.NumberFormat(fallback, options).format(value);
  }
}

export function formatCurrency(
  amount: number,
  locale: Locale,
  currency: FormatCurrencyCode = 'EUR',
): string {
  const tag = getIntlLocaleTag(locale, currency);
  const safe = Object.is(amount, -0) ? 0 : amount;
  return safeNumberFormat(
    tag,
    {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
    safe,
  );
}

export function formatPercent(value: number, locale: Locale): string {
  const tag = getIntlLocaleTag(locale);
  return safeNumberFormat(
    tag,
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    },
    value,
  );
}
