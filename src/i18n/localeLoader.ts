import type { RulesetWarning } from '../domain/rulesetAdapter';
import { UI_CORE, type UiCatalog } from './coreCatalog';
import { LEGAL_CORE, type LegalCatalog } from './coreLegalCatalog';
import {
  formatCoreRulesetWarning,
  formatWarningParams,
  formatWarningParentList,
} from './coreWarningCatalog';
import { formatChildName, formatParentName } from './entityLabels';
import type { LocaleBundle, WarningFormatterCtx } from './locales/bundleTypes';
import type { Locale } from './locale';

export type { WarningFormatterCtx, LocaleBundle };

const uiCache = new Map<Locale, UiCatalog>([
  ['de', UI_CORE.de],
  ['en', UI_CORE.en],
]);
const legalCache = new Map<Locale, LegalCatalog>([
  ['de', LEGAL_CORE.de],
  ['en', LEGAL_CORE.en],
]);
const bundleCache = new Map<Locale, LocaleBundle>();
const inFlightLocales = new Map<Locale, Promise<void>>();

export function registerLocaleBundle(locale: Locale, bundle: LocaleBundle): void {
  bundleCache.set(locale, bundle);
  uiCache.set(locale, bundle.ui);
  legalCache.set(locale, bundle.legal);
}

/** @deprecated Use `registerLocaleBundle`. Kept as compatibility alias. */
export function registerEu3Bundle(locale: Locale, bundle: LocaleBundle): void {
  registerLocaleBundle(locale, bundle);
}

export function getLoadedPromptRenderer(locale: Locale): LocaleBundle['renderPrompt'] | null {
  return bundleCache.get(locale)?.renderPrompt ?? null;
}

/** @deprecated Use `getLoadedPromptRenderer`. Kept as compatibility alias. */
export function getLoadedEu3PromptRenderer(locale: Locale): LocaleBundle['renderPrompt'] | null {
  return getLoadedPromptRenderer(locale);
}

export function registerUiCatalogs(catalogs: Partial<Record<Locale, UiCatalog>>): void {
  for (const [locale, cat] of Object.entries(catalogs)) {
    if (cat) uiCache.set(locale as Locale, cat);
  }
}

export function registerLegalCatalogs(catalogs: Partial<Record<Locale, LegalCatalog>>): void {
  for (const [locale, cat] of Object.entries(catalogs)) {
    if (cat) legalCache.set(locale as Locale, cat);
  }
}

export function isLocaleLoaded(locale: Locale): boolean {
  if (locale === 'de' || locale === 'en') return true;
  return bundleCache.has(locale);
}

export function getUiCatalog(locale: Locale): UiCatalog {
  return uiCache.get(locale) ?? UI_CORE.en;
}

export function getLegalCatalog(locale: Locale): LegalCatalog {
  return legalCache.get(locale) ?? LEGAL_CORE.en;
}

export function formatRuntimeRulesetWarning(warning: RulesetWarning, locale: Locale): string {
  if (locale === 'de' || locale === 'en') {
    return formatCoreRulesetWarning(warning, locale);
  }
  const bundle = bundleCache.get(locale);
  if (!bundle) {
    return formatCoreRulesetWarning(warning, 'en');
  }
  const p = warning.params;
  const ctx: WarningFormatterCtx = {
    str: (key) => formatWarningParams(p, key),
    child: formatWarningParams(p, 'childId')
      ? formatChildName(formatWarningParams(p, 'childId'), locale)
      : '',
    parent: formatWarningParams(p, 'parentId')
      ? formatParentName(formatWarningParams(p, 'parentId'), locale)
      : '',
    fmtParentList: (raw) => formatWarningParentList(raw, locale),
  };
  return bundle.formatWarning(warning, ctx);
}

async function importLocaleBundle(locale: Exclude<Locale, 'de' | 'en'>): Promise<LocaleBundle> {
  switch (locale) {
    case 'fr':
      return (await import('./locales/fr')).BUNDLE_FR;
    case 'it':
      return (await import('./locales/it')).BUNDLE_IT;
    case 'nl':
      return (await import('./locales/nl')).BUNDLE_NL;
    case 'lb':
      return (await import('./locales/lb')).BUNDLE_LB;
    case 'rm':
      return (await import('./locales/rm')).BUNDLE_RM;
    case 'es':
      return (await import('./locales/es')).BUNDLE_ES;
    case 'da':
      return (await import('./locales/da')).BUNDLE_DA;
    case 'sv':
      return (await import('./locales/sv')).BUNDLE_SV;
    case 'nb':
      return (await import('./locales/nb')).BUNDLE_NB;
    case 'fi':
      return (await import('./locales/fi')).BUNDLE_FI;
    case 'is':
      return (await import('./locales/is')).BUNDLE_IS;
    case 'hr':
      return (await import('./locales/hr')).BUNDLE_HR;
    case 'bs':
      return (await import('./locales/bs')).BUNDLE_BS;
    case 'sr':
      return (await import('./locales/sr')).BUNDLE_SR;
    case 'sl':
      return (await import('./locales/sl')).BUNDLE_SL;
    case 'pl':
      return (await import('./locales/eu3/pl')).EU3_PL;
    case 'cs':
      return (await import('./locales/eu3/cs')).EU3_CS;
    case 'sk':
      return (await import('./locales/eu3/sk')).EU3_SK;
    case 'hu':
      return (await import('./locales/eu3/hu')).EU3_HU;
    case 'ro':
      return (await import('./locales/eu3/ro')).EU3_RO;
    case 'bg':
      return (await import('./locales/eu3/bg')).EU3_BG;
    case 'pt':
      return (await import('./locales/eu3/pt')).EU3_PT;
    case 'el':
      return (await import('./locales/eu3/el')).EU3_EL;
    case 'et':
      return (await import('./locales/eu3/et')).EU3_ET;
    case 'lv':
      return (await import('./locales/eu3/lv')).EU3_LV;
    case 'lt':
      return (await import('./locales/eu3/lt')).EU3_LT;
  }
}

export function loadLocaleResources(locale: Locale): Promise<void> {
  if (isLocaleLoaded(locale)) return Promise.resolve();
  const inFlight = inFlightLocales.get(locale);
  if (inFlight) return inFlight;

  const extraLocale = locale as Exclude<Locale, 'de' | 'en'>;
  const promise = importLocaleBundle(extraLocale)
    .then((bundle) => {
      registerLocaleBundle(extraLocale, bundle);
    })
    .finally(() => {
      inFlightLocales.delete(locale);
    });

  inFlightLocales.set(locale, promise);
  return promise;
}
