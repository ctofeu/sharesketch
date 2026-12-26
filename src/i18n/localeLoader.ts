import type { RulesetWarning } from '../domain/rulesetAdapter';
import { UI_CORE, type UiCatalog } from './coreCatalog';
import { LEGAL_CORE, type LegalCatalog } from './coreLegalCatalog';
import {
  formatCoreRulesetWarning,
  formatWarningParams,
  formatWarningParentList,
} from './coreWarningCatalog';
import { formatChildName, formatParentName } from './entityLabels';
import type { Eu3Locale, Eu3LocaleBundle } from './locales/eu3/types';
import type { Locale } from './locale';

type ExtraLocale1 = 'fr' | 'it' | 'nl' | 'lb' | 'rm';
export type ExtraLocale2 = 'es' | 'da' | 'sv' | 'nb' | 'fi' | 'is' | 'hr' | 'bs' | 'sr' | 'sl';
type AnyExtraLocale = ExtraLocale1 | ExtraLocale2 | Eu3Locale;

export type WarningFormatterCtx = {
  str: (key: string) => string;
  child: string;
  parent: string;
  fmtParentList: (raw: string) => string;
};

export type ExtraWarningFormatter = (
  warning: RulesetWarning,
  locale: ExtraLocale1,
  ctx: WarningFormatterCtx,
) => string;

export type ExtraWarningFormatter2 = (
  warning: RulesetWarning,
  locale: ExtraLocale2,
  ctx: WarningFormatterCtx,
) => string;

const EXTRA1_SET = new Set<string>(['fr', 'it', 'nl', 'lb', 'rm']);
const EU3_SET = new Set<string>(['pl', 'cs', 'sk', 'hu', 'ro', 'bg', 'pt', 'el', 'et', 'lv', 'lt']);

const uiCache = new Map<Locale, UiCatalog>([
  ['de', UI_CORE.de],
  ['en', UI_CORE.en],
]);
const legalCache = new Map<Locale, LegalCatalog>([
  ['de', LEGAL_CORE.de],
  ['en', LEGAL_CORE.en],
]);
const eu3BundleCache = new Map<Eu3Locale, Eu3LocaleBundle>();
let extraWarningFormatter1: ExtraWarningFormatter | null = null;
let extraWarningFormatter2: ExtraWarningFormatter2 | null = null;
const inFlightLocales = new Map<Locale, Promise<void>>();

export function registerEu3Bundle(locale: Eu3Locale, bundle: Eu3LocaleBundle): void {
  eu3BundleCache.set(locale, bundle);
  uiCache.set(locale, bundle.ui);
  legalCache.set(locale, bundle.legal);
}

export function getLoadedEu3PromptRenderer(locale: Locale): Eu3LocaleBundle['renderPrompt'] | null {
  return EU3_SET.has(locale) ? (eu3BundleCache.get(locale as Eu3Locale)?.renderPrompt ?? null) : null;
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

export function registerExtraWarningFormatter(fn: ExtraWarningFormatter): void {
  extraWarningFormatter1 = fn;
}

export function registerExtraWarningFormatter2(fn: ExtraWarningFormatter2): void {
  extraWarningFormatter2 = fn;
}

export function isLocaleLoaded(locale: Locale): boolean {
  if (locale === 'de' || locale === 'en') return true;
  if (EU3_SET.has(locale)) return eu3BundleCache.has(locale as Eu3Locale);
  const hasWarn = EXTRA1_SET.has(locale)
    ? extraWarningFormatter1 !== null
    : extraWarningFormatter2 !== null;
  return uiCache.has(locale) && legalCache.has(locale) && hasWarn;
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

  if (EXTRA1_SET.has(locale)) {
    return extraWarningFormatter1
      ? extraWarningFormatter1(warning, locale as ExtraLocale1, ctx)
      : formatCoreRulesetWarning(warning, 'en');
  }
  if (EU3_SET.has(locale)) {
    const bundle = eu3BundleCache.get(locale as Eu3Locale);
    return bundle ? bundle.formatWarning(warning, ctx) : formatCoreRulesetWarning(warning, 'en');
  }
  return extraWarningFormatter2
    ? extraWarningFormatter2(warning, locale as ExtraLocale2, ctx)
    : formatCoreRulesetWarning(warning, 'en');
}

async function importUiForLocale(locale: AnyExtraLocale): Promise<UiCatalog> {
  switch (locale) {
    case 'fr':
      return (await import('./locales/fr')).UI_FR;
    case 'it':
      return (await import('./locales/it')).UI_IT;
    case 'nl':
      return (await import('./locales/nl')).UI_NL;
    case 'lb':
      return (await import('./locales/lb')).UI_LB;
    case 'rm':
      return (await import('./locales/rm')).UI_RM;
    case 'es':
      return (await import('./locales/es')).UI_ES;
    case 'da':
      return (await import('./locales/da')).UI_DA;
    case 'sv':
      return (await import('./locales/sv')).UI_SV;
    case 'nb':
      return (await import('./locales/nb')).UI_NB;
    case 'fi':
      return (await import('./locales/fi')).UI_FI;
    case 'is':
      return (await import('./locales/is')).UI_IS;
    case 'hr':
      return (await import('./locales/hr')).UI_HR;
    case 'bs':
      return (await import('./locales/bs')).UI_BS;
    case 'sr':
      return (await import('./locales/sr')).UI_SR;
    case 'sl':
      return (await import('./locales/sl')).UI_SL;
    default:
      return UI_CORE.en;
  }
}

async function importEu3Bundle(locale: Eu3Locale): Promise<Eu3LocaleBundle> {
  switch (locale) {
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

  if (EU3_SET.has(locale)) {
    const eu3Locale = locale as Eu3Locale;
    const eu3Promise = importEu3Bundle(eu3Locale)
      .then((bundle) => {
        registerEu3Bundle(eu3Locale, bundle);
      })
      .finally(() => {
        inFlightLocales.delete(locale);
      });
    inFlightLocales.set(locale, eu3Promise);
    return eu3Promise;
  }

  const extraLocale = locale as Exclude<AnyExtraLocale, Eu3Locale>;
  const isGroup1 = EXTRA1_SET.has(extraLocale);

  const promise = Promise.all([
    uiCache.has(extraLocale)
      ? Promise.resolve(uiCache.get(extraLocale)!)
      : importUiForLocale(extraLocale),
    legalCache.has(extraLocale)
      ? Promise.resolve(null)
      : isGroup1
        ? import('./locales/legalExtra').then((m) => m.LEGAL_EXTRA)
        : import('./locales/legalExtra2').then((m) => m.LEGAL_EXTRA_2),
    (isGroup1 ? extraWarningFormatter1 : extraWarningFormatter2)
      ? Promise.resolve(null)
      : isGroup1
        ? import('./locales/warningsExtra').then((m) => m.formatExtraLocaleWarning)
        : import('./locales/warningsExtra2').then((m) => m.formatExtraLocaleWarning2),
  ])
    .then(([uiCat, legalMap, warnFn]) => {
      uiCache.set(extraLocale, uiCat);
      if (legalMap) registerLegalCatalogs(legalMap);
      if (warnFn) {
        if (isGroup1) extraWarningFormatter1 = warnFn as ExtraWarningFormatter;
        else extraWarningFormatter2 = warnFn as ExtraWarningFormatter2;
      }
    })
    .finally(() => {
      inFlightLocales.delete(locale);
    });

  inFlightLocales.set(locale, promise);
  return promise;
}
