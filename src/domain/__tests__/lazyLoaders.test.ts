import { describe, expect, it } from 'vitest';
import {
  formatRuntimeRulesetWarning,
  getLegalCatalog,
  getUiCatalog,
  isLocaleLoaded,
  loadLocaleResources,
} from '../../i18n/localeLoader';
import { renderPromptTemplate } from '../../i18n/promptTemplates';
import { calculateScenarioWithAdapter } from '../rulesetAdapter';
import {
  calculateWithLoadedAdapter,
  isChildBenefitsLoaded,
  isV2RulesetLoaded,
  loadChildBenefitsCalculator,
  loadV2RulesetAdapter,
} from '../rulesetRegistry';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('on-demand lazy loaders (rulesets, childBenefits, locales)', () => {
  it('loads national ruleset adapters and matches synchronous adapter results', async () => {
    const models: Array<{ modelId: V2ScenarioPayload['modelId']; c: string }> = [
      { modelId: 'at_v1', c: 'AT' },
      { modelId: 'ca_v1', c: 'CA' },
      { modelId: 'au_v1', c: 'AU' },
      { modelId: 'us_v1', c: 'US' },
      { modelId: 'es_v1', c: 'ES' },
      { modelId: 'se_v1', c: 'SE' },
      { modelId: 'hr_v1', c: 'HR' },
    ];

    for (const { modelId, c } of models) {
      const adapter = await loadV2RulesetAdapter(modelId);
      expect(adapter.modelId).toBe(modelId);
      expect(isV2RulesetLoaded(modelId)).toBe(true);

      const payload: V2ScenarioPayload = {
        ...createDefaultV2Scenario(),
        modelId,
        year: 2026,
        child: { id: 'child_1', careShareA: 0.2, ageBracket: '3-9', c },
        parents: {
          a: { netAnnual: 70000, pct: 0 },
          b: { netAnnual: 35000, pct: 0 },
        },
      };

      expect(calculateWithLoadedAdapter(payload)).toEqual(calculateScenarioWithAdapter(payload));
    }
  });

  it('loads child benefits calculator on demand', async () => {
    await loadChildBenefitsCalculator();
    expect(isChildBenefitsLoaded()).toBe(true);
  });

  it('loads extra locales (fr, rm, es, sv, hr) and returns localized UI, legal, and warning output', async () => {
    await loadLocaleResources('fr');
    await loadLocaleResources('rm');
    await loadLocaleResources('es');
    await loadLocaleResources('sv');
    await loadLocaleResources('hr');
    expect(isLocaleLoaded('fr')).toBe(true);
    expect(isLocaleLoaded('rm')).toBe(true);
    expect(isLocaleLoaded('es')).toBe(true);
    expect(isLocaleLoaded('sv')).toBe(true);
    expect(isLocaleLoaded('hr')).toBe(true);

    expect(getUiCatalog('fr').modelCaV1Option).toContain('Canada');
    expect(getUiCatalog('rm').modelAuV1Option).toContain('Australia');
    expect(getUiCatalog('es').modelEsV1Option).toContain('España');
    expect(getUiCatalog('sv').modelSeV1Option).toContain('Sverige');
    expect(getUiCatalog('hr').modelHrV1Option).toContain('Hrvatska');
    expect(getLegalCatalog('fr').jurisdictions.CA!.officialLinks.length).toBeGreaterThan(0);
    expect(getLegalCatalog('rm').jurisdictions.AU!.officialLinks.length).toBeGreaterThan(0);

    const frWarn = formatRuntimeRulesetWarning(
      { code: 'ca_guidelines_info', severity: 'info', message: 'fallback' },
      'fr',
    );
    expect(frWarn).toContain('Federal Child Support Guidelines');

    const rmWarn = formatRuntimeRulesetWarning(
      { code: 'au_services_australia_info', severity: 'info', message: 'fallback' },
      'rm',
    );
    expect(rmWarn).toContain('Services Australia');

    expect(renderPromptTemplate('income_doc', 'fr', 'parent_a')).toContain('parent_a');
    expect(renderPromptTemplate('income_doc', 'fr', 'parent_a')).not.toBe(
      renderPromptTemplate('income_doc', 'en', 'parent_a'),
    );
    expect(renderPromptTemplate('income_doc', 'es', 'parent_a')).not.toBe(
      renderPromptTemplate('income_doc', 'en', 'parent_a'),
    );
    expect(renderPromptTemplate('income_doc', 'hr', 'parent_a')).not.toBe(
      renderPromptTemplate('income_doc', 'en', 'parent_a'),
    );
  });
});
