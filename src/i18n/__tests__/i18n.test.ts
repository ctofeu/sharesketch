import { describe, expect, it } from 'vitest';
import { exportScenarioV2Json } from '../../codec/v2ShareCodec';
import type { RulesetWarning } from '../../domain/rulesetAdapter';
import { createDefaultV2Scenario } from '../../domain/v2Types';
import {
  compareNaturalId,
  formatChildName,
  formatFlowArrow,
  formatParentName,
} from '../entityLabels';
import { LEGAL_CATALOG, resolveJurisdictionKey } from '../legalCatalog';
import { detectInitialLocale, SUPPORTED_LOCALES } from '../locale';
import { PROMPT_TEMPLATES, renderPromptTemplate } from '../promptTemplates';
import { UI_CATALOG } from '../uiCatalog';
import { formatRulesetWarning } from '../warningCatalog';

describe('i18n catalogs & locale separation', () => {
  it('keeps UI_CATALOG keys complete across all 17 official locales', () => {
    const deKeys = Object.keys(UI_CATALOG.de).sort();
    for (const locale of SUPPORTED_LOCALES) {
      const keys = Object.keys(UI_CATALOG[locale.code]).sort();
      expect(keys).toEqual(deKeys);
      for (const key of deKeys) {
        expect(UI_CATALOG[locale.code][key as keyof typeof UI_CATALOG.de].length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps LEGAL_CATALOG separated with jurisdiction original terms and required disclaimer across all 17 locales', () => {
    expect(LEGAL_CATALOG.de.nonBindingDisclaimer).toContain('unverbindlich');
    expect(LEGAL_CATALOG.de.nonBindingDisclaimer).toContain('kein Rechtsrat');
    expect(LEGAL_CATALOG.en.nonBindingDisclaimer.toLowerCase()).toContain('non-binding');

    for (const { code: locale } of SUPPORTED_LOCALES) {
      expect(LEGAL_CATALOG[locale].nonBindingDisclaimer.length).toBeGreaterThan(20);
      expect(LEGAL_CATALOG[locale].privacyTitle.length).toBeGreaterThan(5);
      for (const key of ['generic', 'AT', 'DE', 'CH', 'LI', 'LU', 'BE', 'IT', 'FR', 'NL', 'IE', 'MT', 'GB', 'US', 'CA', 'AU', 'ES', 'NZ', 'DK', 'SE', 'NO', 'FI', 'IS', 'HR', 'BA', 'RS', 'ME', 'SI'] as const) {
        const notice = LEGAL_CATALOG[locale].jurisdictions[key]!;
        expect(notice.originalTerm.length).toBeGreaterThan(0);
        if (key !== 'generic') {
          expect(notice.officialLinks.length).toBeGreaterThan(0);
          for (const link of notice.officialLinks) {
            expect(link.url.startsWith('https://')).toBe(true);
          }
        }
      }
      for (const tpl of PROMPT_TEMPLATES) {
        expect(tpl.title[locale].length).toBeGreaterThan(3);
        expect(tpl.description[locale].length).toBeGreaterThan(10);
        const text = renderPromptTemplate(tpl.id, locale, 'parent_a');
        expect(text.length).toBeGreaterThan(50);
        expect(text).not.toContain('Max Mustermann');
      }
    }

    expect(resolveJurisdictionKey('AT')).toBe('AT');
    expect(resolveJurisdictionKey('de')).toBe('DE');
    expect(resolveJurisdictionKey('CH')).toBe('CH');
    expect(resolveJurisdictionKey('LI')).toBe('LI');
    expect(resolveJurisdictionKey('lu')).toBe('LU');
    expect(resolveJurisdictionKey('BE')).toBe('BE');
    expect(resolveJurisdictionKey('it')).toBe('IT');
    expect(resolveJurisdictionKey('fr')).toBe('FR');
    expect(resolveJurisdictionKey('NL')).toBe('NL');
    expect(resolveJurisdictionKey('ie')).toBe('IE');
    expect(resolveJurisdictionKey('mt')).toBe('MT');
    expect(resolveJurisdictionKey('GB')).toBe('GB');
    expect(resolveJurisdictionKey('US')).toBe('US');
    expect(resolveJurisdictionKey('JP')).toBe('generic');
    expect(resolveJurisdictionKey(undefined)).toBe('generic');
  });

  it('detects locale from stored preference or browser language, never share payload', () => {
    expect(detectInitialLocale({ stored: 'en', navigatorLanguages: ['de-AT'] })).toBe('en');
    expect(detectInitialLocale({ stored: 'fr', navigatorLanguages: ['de-AT'] })).toBe('fr');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['en-US'] })).toBe('en');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['de-AT'] })).toBe('de');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['fr-CH'] })).toBe('fr');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['it-IT'] })).toBe('it');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['nl-BE'] })).toBe('nl');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['lb-LU'] })).toBe('lb');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['rm-CH'] })).toBe('rm');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['es-ES'] })).toBe('es');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['no-NO'] })).toBe('nb');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['nn-NO'] })).toBe('nb');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['hr-HR'] })).toBe('hr');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['sr-RS'] })).toBe('sr');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['sl-SI'] })).toBe('sl');
    expect(detectInitialLocale({ stored: null, navigatorLanguages: ['ja-JP'] })).toBe('de');

    const json = exportScenarioV2Json(createDefaultV2Scenario());
    expect(json).not.toContain('"lang"');
  });

  it('provides full native UI, legal/privacy, and warning translations for all 10 extra2 locales', () => {
    const extra2Locales = ['es', 'da', 'sv', 'nb', 'fi', 'is', 'hr', 'bs', 'sr', 'sl'] as const;
    const uiKeys = [
      'shareBarTitle',
      'exportScopeLabel',
      'grossNetModalTitle',
      'benefitsCardTitle',
      'ageTransitionTitle',
      'printSheetTitle',
    ] as const;
    const legalKeys = [
      'privacyClientOnly',
      'privacyFragmentCaveat',
      'privacyLlmRedaction',
    ] as const;
    const sampleWarning: RulesetWarning = {
      code: 'at_anspannung_info',
      severity: 'warning',
      message: 'fallback',
      params: { triggered: 1, parentIds: 'parent_a' },
    };

    for (const locale of extra2Locales) {
      for (const k of uiKeys) {
        expect(UI_CATALOG[locale][k], `${locale}.${k}`).not.toBe(UI_CATALOG.en[k]);
      }
      for (const k of legalKeys) {
        expect(LEGAL_CATALOG[locale][k], `${locale}.${k}`).not.toBe(LEGAL_CATALOG.en[k]);
      }
      const msg = formatRulesetWarning(sampleWarning, locale);
      expect(msg.startsWith('['), `${locale} warning should not use [Prefix] wrapper: ${msg}`).toBe(
        false,
      );
      expect(msg).not.toBe(formatRulesetWarning(sampleWarning, 'en'));

      const descriptions = PROMPT_TEMPLATES.map((tpl) => tpl.description[locale]);
      expect(new Set(descriptions).size, `${locale} prompt descriptions should be distinct`).toBe(5);
      for (const tpl of PROMPT_TEMPLATES) {
        expect(tpl.description[locale], `${locale}.${tpl.id}.description`).not.toBe(
          tpl.description.en,
        );
        const rendered = renderPromptTemplate(tpl.id, locale, 'parent_a');
        expect(rendered.length, `${locale}.${tpl.id}.length`).toBeGreaterThan(200);
        expect(rendered, `${locale}.${tpl.id} no English LOCAL ONLY`).not.toContain('LOCAL ONLY:');
        const jsonStart = rendered.indexOf('{');
        const jsonEnd = rendered.lastIndexOf('}');
        expect(jsonStart, `${locale}.${tpl.id} json start`).toBeGreaterThan(-1);
        expect(jsonEnd, `${locale}.${tpl.id} json end`).toBeGreaterThan(jsonStart);
        expect(() => JSON.parse(rendered.slice(jsonStart, jsonEnd + 1))).not.toThrow();
      }
    }
  });

  it('formats unified parent/child names and sorts naturally across all 17 locales', () => {
    expect(formatParentName('parent_a', 'de')).toBe('Elternteil A');
    expect(formatParentName('parent_c', 'en')).toBe('Parent C');
    expect(formatParentName('parent_a', 'fr')).toBe('Parent A');
    expect(formatParentName('parent_a', 'it')).toBe('Genitore A');
    expect(formatParentName('parent_a', 'nl')).toBe('Ouder A');
    expect(formatParentName('parent_a', 'lb')).toBe('Elterendeel A');
    expect(formatParentName('parent_a', 'rm')).toBe('Genitur A');
    expect(formatParentName('parent_a', 'pl')).toBe('Rodzic A');
    expect(formatChildName('child_2', 'cs')).toBe('Dítě 2');
    expect(formatChildName('child_2', 'el')).toBe('Παιδί 2');
    expect(formatChildName('child_2', 'lt')).toBe('Vaikas 2');
    expect(formatChildName('child_1', 'de')).toBe('Kind 1');
    expect(formatChildName('child_10', 'en')).toBe('Child 10');
    expect(formatChildName('child_2', 'fr')).toBe('Enfant 2');
    expect(formatChildName('child_2', 'it')).toBe('Figlio 2');
    expect(formatChildName('child_2', 'nl')).toBe('Kind 2');
    expect(formatChildName('child_2', 'lb')).toBe('Kand 2');
    expect(formatChildName('child_2', 'rm')).toBe('Uffant 2');
    expect(formatFlowArrow('parent_a', 'child_2', 'de')).toBe('Elternteil A → Kind 2');
    expect(['child_10', 'child_2', 'child_1'].sort(compareNaturalId)).toEqual([
      'child_1',
      'child_2',
      'child_10',
    ]);
  });

  it('localizes ruleset and gross-to-net warnings in all 17 locales', () => {
    const samples: RulesetWarning[] = [
      {
        code: 'at_anspannung_info',
        severity: 'warning' as const,
        message: 'fallback',
        params: { triggered: 1, parentIds: 'parent_a' },
      },
      {
        code: 'de_anspannung_info',
        severity: 'info' as const,
        message: 'fallback',
        params: { triggered: 0 },
      },
      {
        code: 'ch_anspannung_schulstufen_info',
        severity: 'info' as const,
        message: 'fallback',
        params: { youngestAge: 7, expectedPct: 50, triggered: 0 },
      },
      {
        code: 'at_familienbonus_plus_info',
        severity: 'info' as const,
        message: 'fallback',
        params: { total: '2000.16', half: '1000.08', uab1: 38, uab2: 56, uab3: 75 },
      },
      {
        code: 'gross_net_fx_applied',
        severity: 'info' as const,
        message: 'fallback',
        params: { currency: 'EUR', fxRate: 1.05 },
      },
      {
        code: 'at_spousal_sketch_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'de_spousal_sketch_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'ch_spousal_sketch_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'ch_spousal_manko_info',
        severity: 'warning' as const,
        message: 'fallback',
        params: { parentId: 'parent_a' },
      },
      {
        code: 'li_spousal_sketch_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'lu_case_by_case_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'be_renard_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'it_case_by_case_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'fr_table_reference_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'nl_tremanormen_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'ie_case_by_case_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'mt_case_by_case_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'uk_cms_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      {
        code: 'us_state_law_info',
        severity: 'info' as const,
        message: 'fallback',
      },
      { code: 'be_gn_municipal_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'it_gn_irpef_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'lu_gn_class1_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'li_gn_orientation_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'ie_gn_paye_usc_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'nz_gn_paye_acc_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'mt_gn_orientation_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'is_gn_orientation_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'hr_gn_orientation_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'ba_gn_orientation_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'rs_gn_orientation_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'me_gn_orientation_hint', severity: 'info' as const, message: 'fallback' },
      { code: 'si_gn_orientation_hint', severity: 'info' as const, message: 'fallback' },
    ];

    for (const w of samples) {
      for (const { code: locale } of SUPPORTED_LOCALES) {
        const msg = formatRulesetWarning(w, locale);
        expect(msg.length).toBeGreaterThan(15);
        expect(msg).not.toBe('fallback');
      }
      expect(formatRulesetWarning(w, 'de')).not.toBe(formatRulesetWarning(w, 'en'));
    }
    expect(formatRulesetWarning(samples[0], 'de')).toContain('Elternteil A');
    expect(formatRulesetWarning(samples[0], 'en')).toContain('Parent A');
    expect(formatRulesetWarning(samples[0], 'it')).toContain('Genitore A');
    expect(formatRulesetWarning(samples[0], 'nl')).toContain('Ouder A');
    expect(formatRulesetWarning(samples[0], 'lb')).toContain('Elterendeel A');
    expect(formatRulesetWarning(samples[0], 'rm')).toContain('Genitur A');
  });

  it('provides full native UI, legal/privacy, warning, and prompt translations for all 11 eu3 locales', () => {
    const eu3Locales = ['pl', 'cs', 'sk', 'hu', 'ro', 'bg', 'pt', 'el', 'et', 'lv', 'lt'] as const;
    const uiKeys = [
      'shareBarTitle',
      'exportScopeLabel',
      'grossNetModalTitle',
      'benefitsCardTitle',
      'ageTransitionTitle',
      'printSheetTitle',
    ] as const;
    const legalKeys = [
      'privacyClientOnly',
      'privacyFragmentCaveat',
      'privacyLlmRedaction',
    ] as const;
    const sampleWarning: RulesetWarning = {
      code: 'eu_benefit_non_deductible_info',
      severity: 'info',
      message: 'fallback',
      params: { country: 'PL', benefitName: 'Rodzina 800+' },
    };

    for (const locale of eu3Locales) {
      for (const k of uiKeys) {
        expect(UI_CATALOG[locale][k], `${locale}.${k}`).not.toBe(UI_CATALOG.en[k]);
      }
      for (const k of legalKeys) {
        expect(LEGAL_CATALOG[locale][k], `${locale}.${k}`).not.toBe(LEGAL_CATALOG.en[k]);
      }
      const msg = formatRulesetWarning(sampleWarning, locale);
      expect(msg.startsWith('['), `${locale} warning no [Prefix]: ${msg}`).toBe(false);
      expect(msg).not.toBe(formatRulesetWarning(sampleWarning, 'en'));
      expect(msg).toContain('Rodzina 800+');

      const descriptions = PROMPT_TEMPLATES.map((tpl) => tpl.description[locale]);
      expect(new Set(descriptions).size, `${locale} prompt descriptions distinct`).toBe(5);
      for (const tpl of PROMPT_TEMPLATES) {
        expect(tpl.description[locale], `${locale}.${tpl.id}.description`).not.toBe(
          tpl.description.en,
        );
        const rendered = renderPromptTemplate(tpl.id, locale, 'parent_b');
        expect(rendered.length, `${locale}.${tpl.id}.length`).toBeGreaterThan(200);
        const jsonStart = rendered.indexOf('{');
        const jsonEnd = rendered.lastIndexOf('}');
        expect(jsonStart, `${locale}.${tpl.id} json start`).toBeGreaterThan(-1);
        expect(jsonEnd, `${locale}.${tpl.id} json end`).toBeGreaterThan(jsonStart);
        expect(() => JSON.parse(rendered.slice(jsonStart, jsonEnd + 1))).not.toThrow();
      }
    }
  });
});
