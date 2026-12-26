import type { RulesetWarning } from '../domain/rulesetAdapter';
import { formatCoreRulesetWarning, formatWarningParams, formatWarningParentList } from './coreWarningCatalog';
import { formatChildName, formatParentName } from './entityLabels';
import { registerExtraWarningFormatter, registerExtraWarningFormatter2, registerEu3Bundle, type ExtraLocale2 } from './localeLoader';
import { formatExtraLocaleWarning } from './locales/warningsExtra';
import { formatExtraLocaleWarning2 } from './locales/warningsExtra2';
import { EU3_BG } from './locales/eu3/bg';
import { EU3_CS } from './locales/eu3/cs';
import { EU3_EL } from './locales/eu3/el';
import { EU3_ET } from './locales/eu3/et';
import { EU3_HU } from './locales/eu3/hu';
import { EU3_LT } from './locales/eu3/lt';
import { EU3_LV } from './locales/eu3/lv';
import { EU3_PL } from './locales/eu3/pl';
import { EU3_PT } from './locales/eu3/pt';
import { EU3_RO } from './locales/eu3/ro';
import { EU3_SK } from './locales/eu3/sk';
import type { Eu3Locale, Eu3LocaleBundle } from './locales/eu3/types';
import type { Locale } from './locale';

const EU3_BUNDLES: Readonly<Record<Eu3Locale, Eu3LocaleBundle>> = {
  pl: EU3_PL,
  cs: EU3_CS,
  sk: EU3_SK,
  hu: EU3_HU,
  ro: EU3_RO,
  bg: EU3_BG,
  pt: EU3_PT,
  el: EU3_EL,
  et: EU3_ET,
  lv: EU3_LV,
  lt: EU3_LT,
};

registerExtraWarningFormatter(formatExtraLocaleWarning);
registerExtraWarningFormatter2(formatExtraLocaleWarning2);
for (const [loc, bundle] of Object.entries(EU3_BUNDLES)) {
  registerEu3Bundle(loc as Eu3Locale, bundle);
}

const EXTRA1 = new Set<string>(['fr', 'it', 'nl', 'lb', 'rm']);

export function formatRulesetWarning(warning: RulesetWarning, locale: Locale): string {
  if (locale === 'de' || locale === 'en') {
    return formatCoreRulesetWarning(warning, locale);
  }
  const p = warning.params;
  const ctx = {
    str: (key: string) => formatWarningParams(p, key),
    child: formatWarningParams(p, 'childId') ? formatChildName(formatWarningParams(p, 'childId'), locale) : '',
    parent: formatWarningParams(p, 'parentId') ? formatParentName(formatWarningParams(p, 'parentId'), locale) : '',
    fmtParentList: (raw: string) => formatWarningParentList(raw, locale),
  };
  if (EXTRA1.has(locale)) {
    return formatExtraLocaleWarning(warning, locale as 'fr' | 'it' | 'nl' | 'lb' | 'rm', ctx);
  }
  if (locale in EU3_BUNDLES) {
    return EU3_BUNDLES[locale as Eu3Locale].formatWarning(warning, ctx);
  }
  return formatExtraLocaleWarning2(warning, locale as ExtraLocale2, ctx);
}
