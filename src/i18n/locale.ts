export type Locale = 'de' | 'en';

export const LOCALE_STORAGE_KEY = 'sharesketch.locale';

export interface DetectLocaleOptions {
  stored?: string | null;
  navigatorLanguages?: readonly string[];
}

/**
 * Resolves the UI locale strictly from local storage / browser language.
 * Never reads `lang` from a share payload (per SPECS.md Section 4).
 */
export function detectInitialLocale(options: DetectLocaleOptions = {}): Locale {
  const stored = options.stored !== undefined ? options.stored : readStoredLocale();
  if (stored === 'de' || stored === 'en') return stored;

  const languages =
    options.navigatorLanguages !== undefined
      ? options.navigatorLanguages
      : typeof navigator !== 'undefined'
        ? (navigator.languages?.length ? navigator.languages : [navigator.language])
        : [];

  for (const tag of languages) {
    if (!tag) continue;
    const normalized = tag.toLowerCase();
    if (normalized.startsWith('de')) return 'de';
    if (normalized.startsWith('en')) return 'en';
  }

  return 'de';
}

export function readStoredLocale(): Locale | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const val = localStorage.getItem(LOCALE_STORAGE_KEY);
    return val === 'de' || val === 'en' ? val : null;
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

export function formatCurrency(
  amount: number,
  locale: Locale,
  currency: 'EUR' | 'CHF' | 'USD' | 'GBP' = 'EUR',
): string {
  const tag =
    currency === 'CHF'
      ? locale === 'de'
        ? 'de-CH'
        : 'en-CH'
      : currency === 'USD'
        ? locale === 'de'
          ? 'de-AT'
          : 'en-US'
        : currency === 'GBP'
          ? locale === 'de'
            ? 'de-AT'
            : 'en-GB'
          : locale === 'de'
            ? 'de-AT'
            : 'en-IE';
  const safe = Object.is(amount, -0) ? 0 : amount;
  return new Intl.NumberFormat(tag, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatPercent(value: number, locale: Locale): string {
  const tag = locale === 'de' ? 'de-AT' : 'en-IE';
  return new Intl.NumberFormat(tag, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value);
}
