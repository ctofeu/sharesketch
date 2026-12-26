import type { RulesetWarning } from '../../domain/rulesetAdapter';
import { formatCoreRulesetWarning } from '../coreWarningCatalog';
import type { ExtraLocale2, WarningFormatterCtx } from '../localeLoader';

const PREFIX: Readonly<Record<ExtraLocale2, string>> = {
  "es": "Nota",
  "da": "Bemærk",
  "sv": "Obs",
  "nb": "Merk",
  "fi": "Huom",
  "is": "Ath",
  "hr": "Napomena",
  "bs": "Napomena",
  "sr": "Napomena",
  "sl": "Opomba"
};

export function formatExtraLocaleWarning2(
  warning: RulesetWarning,
  locale: ExtraLocale2,
  _ctx: WarningFormatterCtx,
): string {
  const core = formatCoreRulesetWarning(warning, 'en');
  return `[${PREFIX[locale]}] ${core}`;
}
