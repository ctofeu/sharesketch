import type { RulesetWarning } from '../domain/rulesetAdapter';
import { formatCoreRulesetWarning, formatWarningParams, formatWarningParentList } from './coreWarningCatalog';
import { formatChildName, formatParentName } from './entityLabels';
import { registerLocaleBundle } from './localeLoader';
import type { LocaleBundle } from './locales/bundleTypes';
import { BUNDLE_BS } from './locales/bs';
import { BUNDLE_DA } from './locales/da';
import { BUNDLE_ES } from './locales/es';
import { BUNDLE_FI } from './locales/fi';
import { BUNDLE_FR } from './locales/fr';
import { BUNDLE_HR } from './locales/hr';
import { BUNDLE_IS } from './locales/is';
import { BUNDLE_IT } from './locales/it';
import { BUNDLE_LB } from './locales/lb';
import { BUNDLE_NB } from './locales/nb';
import { BUNDLE_NL } from './locales/nl';
import { BUNDLE_RM } from './locales/rm';
import { BUNDLE_SL } from './locales/sl';
import { BUNDLE_SR } from './locales/sr';
import { BUNDLE_SV } from './locales/sv';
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
import type { Locale } from './locale';

const EXTRA_BUNDLES: Readonly<Record<Exclude<Locale, 'de' | 'en'>, LocaleBundle>> = {
  fr: BUNDLE_FR,
  it: BUNDLE_IT,
  nl: BUNDLE_NL,
  lb: BUNDLE_LB,
  rm: BUNDLE_RM,
  es: BUNDLE_ES,
  da: BUNDLE_DA,
  sv: BUNDLE_SV,
  nb: BUNDLE_NB,
  fi: BUNDLE_FI,
  is: BUNDLE_IS,
  hr: BUNDLE_HR,
  bs: BUNDLE_BS,
  sr: BUNDLE_SR,
  sl: BUNDLE_SL,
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

for (const [loc, bundle] of Object.entries(EXTRA_BUNDLES)) {
  registerLocaleBundle(loc as Locale, bundle);
}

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
  return EXTRA_BUNDLES[locale as Exclude<Locale, 'de' | 'en'>].formatWarning(warning, ctx);
}
