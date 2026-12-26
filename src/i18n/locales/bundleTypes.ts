import type { RulesetWarning } from '../../domain/rulesetAdapter';
import type { LegalCatalog } from '../coreLegalCatalog';
import type { UiCatalog } from '../coreCatalog';
import type { PromptTemplateId } from '../promptTemplates';

export interface WarningFormatterCtx {
  str: (key: string) => string;
  child: string;
  parent: string;
  fmtParentList: (raw: string) => string;
}

export interface LocaleBundle {
  readonly ui: UiCatalog;
  readonly legal: LegalCatalog;
  readonly formatWarning: (warning: RulesetWarning, ctx: WarningFormatterCtx) => string;
  readonly renderPrompt: (id: PromptTemplateId, targetParentId: string) => string;
}

/** Shared `eu_*` warning formatting for Group 1 legacy locales (fr, it, nl, lb, rm). */
export function formatEuWarningGroup1(
  warning: RulesetWarning,
  ctx: WarningFormatterCtx,
  specialNeedsText: string,
): string | null {
  if (!warning.code.startsWith('eu_')) return null;
  const c = ctx.str('country');
  switch (warning.code) {
    case 'eu_national_model_info':
      return `${c}: ${ctx.str('basis')}`;
    case 'eu_subsistence_floor_warning':
      return `${c}: ${ctx.str('floorMonthly')} ${ctx.str('currency')}/mo`;
    case 'eu_statutory_cap_applied':
      return ctx.parent
        ? `${ctx.parent}: ${c} max. ${ctx.str('capPct')} %`
        : `${c}: max. ${ctx.str('capPct')} %`;
    case 'eu_benefit_non_deductible_info':
      return `${c}: ${ctx.str('benefitName')}`;
    case 'eu_special_needs_info':
      return `${c}: ${specialNeedsText}.`;
    case 'eu_spousal_sketch_info':
      return `${c}: ${ctx.str('pct')} %`;
    case 'eu_gn_orientation_hint':
      return `${c}: ${ctx.str('summary')}`;
    default:
      return null;
  }
}

/** Shared JSON schema blocks for Group 1 prompt renderers (fr, it, nl, lb, rm). */
export function getGroup1PromptSchemas(safeParent: string) {
  return {
    schemaIncome: [
      '{',
      '  "v": 2,',
      '  "partial": true,',
      '  "year": 2026,',
      '  "parents": {',
      `    "${safeParent}": { "netAnnual": 0 }`,
      '  }',
      '}',
    ],
    schemaDivorce: [
      '{',
      '  "v": 2,',
      '  "partial": true,',
      '  "year": 2026,',
      '  "children": [',
      '    {',
      '      "id": "child_1",',
      '      "birth": "2016",',
      '      "careShareA": 0.5,',
      '      "payoutMode": "between_parents"',
      '    }',
      '  ],',
      '  "spousals": [',
      '    {',
      '      "enabled": true,',
      '      "mode": "manual",',
      '      "manualAnnual": 0,',
      '      "manualPayer": "parent_a"',
      '    }',
      '  ]',
      '}',
    ],
    schemaCare: [
      '{',
      '  "v": 2,',
      '  "partial": true,',
      '  "children": [',
      '    { "id": "child_1", "careShareA": 0.5 }',
      '  ]',
      '}',
    ],
    schemaFull: [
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
    ],
    schemaGrossNet: [
      '{',
      '  "kind": "sharesketch_gross_net_private",',
      '  "v": 1,',
      '  "localOnly": true,',
      '  "input": {',
      '    "country": "AT",',
      '    "year": 2026,',
      '    "positions": [',
      '      { "id": "pos_1", "kind": "employed", "basis": "gross", "amount": 0, "multiplier": 14 }',
      '    ],',
      '    "extraTaxDeductibleAnnual": 0,',
      '    "extraTaxCreditAnnual": 0,',
      '    "customMaintenanceAdjustmentAnnual": 0',
      '  }',
      '}',
    ],
  };
}

const GN_DETAILS: Readonly<Record<string, string>> = {
  be_gn_municipal_hint: 'BE · RSZ/ONSS + IPP + ~7 %',
  it_gn_irpef_hint: 'IT · INPS + IRPEF (23/35/43 %) + ~2 %',
  lu_gn_class1_hint: 'LU · Classe 1 (0–42 %) + 7 %',
  li_gn_orientation_hint: 'LI · AHV/IV/FAK/ALV + BVG',
  ie_gn_paye_usc_hint: 'IE · PAYE (20/40 %) + PRSI + USC',
  nz_gn_paye_acc_hint: 'NZ · PAYE (10,5–39 %) + ACC',
  mt_gn_orientation_hint: 'MT · Income Tax (0–35 %) + SSC',
  is_gn_orientation_hint: 'IS · Pension + Tekjuskattur/Útsvar',
  hr_gn_orientation_hint: 'HR · MIO (20 %) + Porez (20/30 %)',
  ba_gn_orientation_hint: 'BA · Doprinosi (31 %) + Porez (10 %)',
  rs_gn_orientation_hint: 'RS · Doprinosi (19,9 %) + Porez (10 %)',
  me_gn_orientation_hint: 'ME · Evropa sad 2.0 (PIO 10 % + 0/9/15 %)',
  si_gn_orientation_hint: 'SI · Prispevki (22,1 %) + Dohodnina (16–50 %)',
};

/** Shared map-based warning formatter for Group 2 legacy locales (es..sl). */
export function buildMapWarningFormatter(
  dict: Readonly<Record<string, string>>,
  gnLocalPrefix: string,
): LocaleBundle['formatWarning'] {
  return (warning, ctx) => {
    if (warning.code.startsWith('eu_')) {
      const c = ctx.str('country');
      switch (warning.code) {
        case 'eu_national_model_info':
          return `${c}: ${ctx.str('basis')} — ${dict.fallbackSuffix}`;
        case 'eu_subsistence_floor_warning':
          return `${c}: ${ctx.str('floorMonthly')} ${ctx.str('currency')}/mo — ${dict.fallbackSuffix}`;
        case 'eu_statutory_cap_applied':
          return `${ctx.parent ? `${ctx.parent}: ` : ''}${c} max. ${ctx.str('capPct')} % — ${dict.fallbackSuffix}`;
        case 'eu_benefit_non_deductible_info':
          return `${c}: ${ctx.str('benefitName')} — ${dict.fallbackSuffix}`;
        case 'eu_special_needs_info':
          return `${c}: ${dict.fallbackSuffix}`;
        case 'eu_spousal_sketch_info':
          return `${c}: ${ctx.str('pct')} % — ${dict.fallbackSuffix}`;
        case 'eu_gn_orientation_hint':
          return `${c}: ${ctx.str('summary')} — ${gnLocalPrefix}.`;
      }
    }
    if (warning.code in GN_DETAILS) {
      return `${GN_DETAILS[warning.code]} — ${gnLocalPrefix}.`;
    }
    if (warning.code in dict && warning.code !== 'fallbackSuffix') {
      const base = dict[warning.code];
      const who = ctx.parent || (ctx.str('parentIds') ? ctx.fmtParentList(ctx.str('parentIds')) : '');
      return who ? `${who}: ${base}` : base;
    }
    const term = warning.originalTerm ? `${warning.originalTerm} — ` : '';
    return `${term}${dict.fallbackSuffix}`;
  };
}

export interface PromptLocalePack {
  readonly role: string;
  readonly privacyHeading: string;
  readonly privacyNoPii: string;
  readonly privacyNoMeta: string;
  readonly privacyJsonOnly: string;
  readonly privacyPseudonyms: string;
  readonly privacyBirthMin: string;
  readonly taskHeading: string;
  readonly incomeDocIntro: string;
  readonly incomeTaskLine1: (parent: string) => string;
  readonly incomeTaskLine2: string;
  readonly divorceIntro: string;
  readonly divorceTaskLine: string;
  readonly careIntro: string;
  readonly careTaskLine: string;
  readonly fullIntro: string;
  readonly fullTaskLine: string;
  readonly grossNetIntro: string;
  readonly grossNetLocalWarning: string;
  readonly grossNetTaskLine: string;
  readonly grossNetCountry: string;
  readonly grossNetMultiplier: number;
  readonly schemaPartialHeading: string;
  readonly schemaFullHeading: string;
  readonly schemaPrivateHeading: string;
}

/** Shared pack-based prompt renderer for Group 2 legacy locales (es..sl). */
export function buildPromptFromPack(p: PromptLocalePack): LocaleBundle['renderPrompt'] {
  return (id, targetParentId) => {
    const safeParent = /^parent_[a-f]$/.test(targetParentId) ? targetParentId : 'parent_a';
    switch (id) {
      case 'income_doc':
        return [
          p.role,
          p.incomeDocIntro,
          '',
          p.privacyHeading,
          p.privacyNoPii,
          p.privacyNoMeta,
          p.privacyJsonOnly,
          '',
          p.taskHeading,
          p.incomeTaskLine1(safeParent),
          p.incomeTaskLine2,
          '',
          p.schemaPartialHeading,
          '{',
          '  "v": 2,',
          '  "partial": true,',
          '  "year": 2026,',
          '  "parents": {',
          `    "${safeParent}": { "netAnnual": 0 }`,
          '  }',
          '}',
        ].join('\n');
      case 'divorce_agreement':
        return [
          p.role,
          p.divorceIntro,
          '',
          p.privacyHeading,
          p.privacyPseudonyms,
          p.privacyNoPii,
          p.privacyBirthMin,
          p.privacyNoMeta,
          p.privacyJsonOnly,
          '',
          p.taskHeading,
          p.divorceTaskLine,
          '',
          p.schemaPartialHeading,
          '{',
          '  "v": 2,',
          '  "partial": true,',
          '  "year": 2026,',
          '  "children": [',
          '    {',
          '      "id": "child_1",',
          '      "birth": "2016",',
          '      "careShareA": 0.5,',
          '      "payoutMode": "between_parents"',
          '    }',
          '  ],',
          '  "spousals": [',
          '    {',
          '      "enabled": true,',
          '      "mode": "manual",',
          '      "manualAnnual": 0,',
          '      "manualPayer": "parent_a"',
          '    }',
          '  ]',
          '}',
        ].join('\n');
      case 'care_calendar':
        return [
          p.role,
          p.careIntro,
          '',
          p.privacyHeading,
          p.privacyPseudonyms,
          p.privacyNoPii,
          p.privacyNoMeta,
          p.privacyJsonOnly,
          '',
          p.taskHeading,
          p.careTaskLine,
          '',
          p.schemaPartialHeading,
          '{',
          '  "v": 2,',
          '  "partial": true,',
          '  "children": [',
          '    { "id": "child_1", "careShareA": 0.5 }',
          '  ]',
          '}',
        ].join('\n');
      case 'gross_net_private':
        return [
          p.role,
          p.grossNetIntro,
          '',
          p.grossNetLocalWarning,
          '',
          p.privacyHeading,
          p.privacyNoPii,
          p.privacyNoMeta,
          p.privacyJsonOnly,
          '',
          p.taskHeading,
          p.grossNetTaskLine,
          '',
          p.schemaPrivateHeading,
          '{',
          '  "kind": "sharesketch_gross_net_private",',
          '  "v": 1,',
          '  "localOnly": true,',
          '  "input": {',
          `    "country": "${p.grossNetCountry}",`,
          '    "year": 2026,',
          '    "positions": [',
          `      { "id": "pos_1", "kind": "employed", "basis": "gross", "amount": 0, "multiplier": ${p.grossNetMultiplier} }`,
          '    ],',
          '    "extraTaxDeductibleAnnual": 0,',
          '    "extraTaxCreditAnnual": 0,',
          '    "customMaintenanceAdjustmentAnnual": 0',
          '  }',
          '}',
        ].join('\n');
      default:
        return [
          p.role,
          p.fullIntro,
          '',
          p.privacyHeading,
          p.privacyPseudonyms,
          p.privacyNoPii,
          p.privacyBirthMin,
          p.privacyNoMeta,
          p.privacyJsonOnly,
          '',
          p.taskHeading,
          p.fullTaskLine,
          '',
          p.schemaFullHeading,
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
    }
  };
}
