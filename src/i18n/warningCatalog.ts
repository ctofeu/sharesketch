import type { RulesetWarning } from '../domain/rulesetAdapter';
import { formatCoreRulesetWarning, formatWarningParams, formatWarningParentList } from './coreWarningCatalog';
import { formatChildName, formatParentName } from './entityLabels';
import { registerExtraWarningFormatter, registerExtraWarningFormatter2, type ExtraLocale2 } from './localeLoader';
import { formatExtraLocaleWarning } from './locales/warningsExtra';
import { formatExtraLocaleWarning2 } from './locales/warningsExtra2';
import type { Locale } from './locale';

registerExtraWarningFormatter(formatExtraLocaleWarning);
registerExtraWarningFormatter2(formatExtraLocaleWarning2);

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
  return formatExtraLocaleWarning2(warning, locale as ExtraLocale2, ctx);
}
