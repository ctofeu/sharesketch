import type { RulesetWarning } from '../domain/rulesetAdapter';
import { formatCoreRulesetWarning, formatWarningParams, formatWarningParentList } from './coreWarningCatalog';
import { registerExtraWarningFormatter } from './localeLoader';
import { formatExtraLocaleWarning } from './locales/warningsExtra';
import type { Locale } from './locale';
import { formatChildName, formatParentName } from './entityLabels';

registerExtraWarningFormatter(formatExtraLocaleWarning);

export function formatRulesetWarning(warning: RulesetWarning, locale: Locale): string {
  if (locale === 'de' || locale === 'en') {
    return formatCoreRulesetWarning(warning, locale);
  }
  const p = warning.params;
  const child = formatWarningParams(p, 'childId') ? formatChildName(formatWarningParams(p, 'childId'), locale) : '';
  const parent = formatWarningParams(p, 'parentId') ? formatParentName(formatWarningParams(p, 'parentId'), locale) : '';
  return formatExtraLocaleWarning(warning, locale, {
    str: (key) => formatWarningParams(p, key),
    child,
    parent,
    fmtParentList: (raw) => formatWarningParentList(raw, locale),
  });
}
