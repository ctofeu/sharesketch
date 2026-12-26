import type { LegalCatalog } from '../../coreLegalCatalog';
import type { UiCatalog } from '../../coreCatalog';
import type { RulesetWarning } from '../../../domain/rulesetAdapter';
import type { WarningFormatterCtx } from '../../localeLoader';
import type { PromptTemplateId } from '../../promptTemplates';

export type Eu3Locale =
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

export interface Eu3LocaleBundle {
  readonly ui: UiCatalog;
  readonly legal: LegalCatalog;
  readonly formatWarning: (warning: RulesetWarning, ctx: WarningFormatterCtx) => string;
  readonly renderPrompt: (id: PromptTemplateId, targetParentId: string) => string;
}

export interface Eu3PromptStrings {
  readonly introShare: string;
  readonly introIncome: string;
  readonly introDivorce: string;
  readonly introCare: string;
  readonly introFull: string;
  readonly introPrivate: string;
  readonly privacyHeader: string;
  readonly noPii: string;
  readonly noMeta: string;
  readonly minimalBirth: string;
  readonly jsonOnly: string;
  readonly expectedFormat: string;
  readonly localOnlyRule: string;
  readonly allowedKinds: string;
}

export interface Eu3WarningStrings {
  readonly fallbackSuffix: string;
  readonly genericNonBinding: string;
  readonly tableYearFallback: string;
  readonly multiParentFallback: string;
  readonly specialNeeds: string;
  readonly spousalSketch: string;
  readonly gnHintPrefix: string;
  readonly nonDeductible: string;
  readonly capApplied: string;
  readonly floorWarning: string;
}

export function buildEu3WarningFormatter(
  strings: Eu3WarningStrings,
): Eu3LocaleBundle['formatWarning'] {
  return (warning, ctx) => {
    const c = ctx.str('country');
    switch (warning.code) {
      case 'generic_non_binding':
        return strings.genericNonBinding;
      case 'table_year_fallback':
        return `${strings.tableYearFallback} (${ctx.str('year')} → ${ctx.str('tableYear')})`;
      case 'multi_parent_national_fallback':
        return ctx.child ? `${ctx.child}: ${strings.multiParentFallback}` : strings.multiParentFallback;
      case 'eu_national_model_info':
        return `${c}: ${ctx.str('basis')} — ${strings.fallbackSuffix}`;
      case 'eu_subsistence_floor_warning':
        return `${c}: ${strings.floorWarning} (${ctx.str('floorMonthly')} ${ctx.str('currency')}/mo)`;
      case 'eu_statutory_cap_applied':
        return `${ctx.parent ? `${ctx.parent}: ` : ''}${c} ${strings.capApplied} (${ctx.str('capPct')} %)`;
      case 'eu_benefit_non_deductible_info':
        return `${c}: ${ctx.str('benefitName')} — ${strings.nonDeductible}`;
      case 'eu_special_needs_info':
        return `${c}: ${strings.specialNeeds}`;
      case 'eu_spousal_sketch_info':
        return `${c}: ${strings.spousalSketch} (${ctx.str('pct')} %)`;
      case 'eu_gn_orientation_hint':
        return `${c}: ${ctx.str('summary')} — ${strings.gnHintPrefix}.`;
      default: {
        const who = ctx.parent || (ctx.str('parentIds') ? ctx.fmtParentList(ctx.str('parentIds')) : '');
        const term = warning.originalTerm ? `${warning.originalTerm} — ` : '';
        return `${who ? `${who}: ` : ''}${term}${strings.fallbackSuffix}`;
      }
    }
  };
}

export function buildEu3PromptRenderer(
  p: Eu3PromptStrings,
): Eu3LocaleBundle['renderPrompt'] {
  return (id, targetParentId) => {
    const safeParent = /^parent_[a-f]$/.test(targetParentId) ? targetParentId : 'parent_a';
    const privacy = [p.privacyHeader, p.noPii, p.noMeta, p.minimalBirth, p.jsonOnly];
    switch (id) {
      case 'income_doc':
        return [
          p.introShare,
          p.introIncome,
          '',
          ...privacy,
          '',
          p.expectedFormat,
          '{',
          '  "v": 2,',
          '  "partial": true,',
          '  "year": 2026,',
          `  "parents": { "${safeParent}": { "netAnnual": 0 } }`,
          '}',
        ].join('\n');
      case 'divorce_agreement':
        return [
          p.introShare,
          p.introDivorce,
          '',
          ...privacy,
          '',
          p.expectedFormat,
          '{',
          '  "v": 2,',
          '  "partial": true,',
          '  "year": 2026,',
          '  "children": [',
          '    { "id": "child_1", "ageBracket": "3-9", "careShareA": 0.5 }',
          '  ],',
          '  "spousals": [',
          '    { "enabled": false, "mode": "manual", "manualAnnual": 0, "manualPayer": "parent_a" }',
          '  ]',
          '}',
        ].join('\n');
      case 'care_calendar':
        return [
          p.introShare,
          p.introCare,
          '',
          ...privacy,
          '',
          p.expectedFormat,
          '{',
          '  "v": 2,',
          '  "partial": true,',
          '  "children": [',
          '    { "id": "child_1", "careShareA": 0.5 }',
          '  ]',
          '}',
        ].join('\n');
      case 'full_scenario':
        return [
          p.introFull,
          '',
          ...privacy,
          '',
          p.expectedFormat,
          '{',
          '  "v": 2,',
          '  "modelId": "generic_v1",',
          '  "year": 2026,',
          '  "child": { "id": "child_1", "ageBracket": "3-9", "careShareA": 0.5 },',
          '  "parents": {',
          '    "a": { "netAnnual": 0, "pct": 20 },',
          '    "b": { "netAnnual": 0, "pct": 20 }',
          '  }',
          '}',
        ].join('\n');
      case 'gross_net_private':
        return [
          p.introPrivate,
          '',
          p.privacyHeader,
          p.noPii,
          p.localOnlyRule,
          p.jsonOnly,
          '',
          p.expectedFormat,
          '{',
          '  "kind": "sharesketch_gross_net_private",',
          '  "v": 1,',
          '  "localOnly": true,',
          '  "input": {',
          '    "country": "AT",',
          '    "year": 2026,',
          '    "positions": [',
          '      { "id": "pos_1", "kind": "employed", "basis": "gross", "amount": 0, "multiplier": 12 }',
          '    ],',
          '    "extraTaxDeductibleAnnual": 0,',
          '    "extraTaxCreditAnnual": 0,',
          '    "customMaintenanceAdjustmentAnnual": 0',
          '  }',
          '}',
          '',
          p.allowedKinds,
        ].join('\n');
    }
  };
}
