import type { RulesetWarning } from '../domain/rulesetAdapter';
import { UI_CORE, type UiCatalog } from './coreCatalog';
import { LEGAL_CORE, type LegalCatalog } from './coreLegalCatalog';
import {
  formatCoreRulesetWarning,
  formatWarningParams,
  formatWarningParentList,
} from './coreWarningCatalog';
import { formatChildName, formatParentName } from './entityLabels';
import type { Locale } from './locale';

type ExtraLocale = Exclude<Locale, 'de' | 'en'>;
export type ExtraWarningFormatter = (
  warning: RulesetWarning,
  locale: ExtraLocale,
  ctx: {
    str: (key: string) => string;
    child: string;
    parent: string;
    fmtParentList: (raw: string) => string;
  },
) => string;

const uiCache = new Map<Locale, UiCatalog>([
  ['de', UI_CORE.de],
  ['en', UI_CORE.en],
]);
const legalCache = new Map<Locale, LegalCatalog>([
  ['de', LEGAL_CORE.de],
  ['en', LEGAL_CORE.en],
]);
let extraWarningFormatter: ExtraWarningFormatter | null = null;
const inFlightLocales = new Map<Locale, Promise<void>>();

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
  extraWarningFormatter = fn;
}

export function isLocaleLoaded(locale: Locale): boolean {
  if (locale === 'de' || locale === 'en') return true;
  return uiCache.has(locale) && legalCache.has(locale) && extraWarningFormatter !== null;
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
  if (!extraWarningFormatter) {
    return formatCoreRulesetWarning(warning, 'en');
  }
  const p = warning.params;
  const child = formatWarningParams(p, 'childId')
    ? formatChildName(formatWarningParams(p, 'childId'), locale)
    : '';
  const parent = formatWarningParams(p, 'parentId')
    ? formatParentName(formatWarningParams(p, 'parentId'), locale)
    : '';
  return extraWarningFormatter(warning, locale, {
    str: (key) => formatWarningParams(p, key),
    child,
    parent,
    fmtParentList: (raw) => formatWarningParentList(raw, locale),
  });
}

async function importUiForLocale(locale: ExtraLocale): Promise<UiCatalog> {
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
  }
}

export function loadLocaleResources(locale: Locale): Promise<void> {
  if (isLocaleLoaded(locale)) return Promise.resolve();
  const inFlight = inFlightLocales.get(locale);
  if (inFlight) return inFlight;

  const extraLocale = locale as ExtraLocale;
  const promise = Promise.all([
    uiCache.has(extraLocale) ? Promise.resolve(uiCache.get(extraLocale)!) : importUiForLocale(extraLocale),
    legalCache.has(extraLocale) ? Promise.resolve(null) : import('./locales/legalExtra'),
    extraWarningFormatter ? Promise.resolve(null) : import('./locales/warningsExtra'),
  ])
    .then(([uiCat, legalMod, warnMod]) => {
      uiCache.set(extraLocale, uiCat);
      if (legalMod) registerLegalCatalogs(legalMod.LEGAL_EXTRA);
      if (warnMod) extraWarningFormatter = warnMod.formatExtraLocaleWarning;
    })
    .finally(() => {
      inFlightLocales.delete(locale);
    });

  inFlightLocales.set(locale, promise);
  return promise;
}
