import { describe, expect, it } from 'vitest';
import { NEW_EU_COUNTRY_MANIFESTS } from '../countryRegistry';
import { loadV2RulesetAdapter } from '../rulesetRegistry';
import type { TableSourceMeta } from '../rulesets/tableMeta';
import type { CurrencyCode, RulesetModelId, V2ScenarioPayload } from '../v2Types';

export interface GoldenRulesetFixture {
  readonly modelId: RulesetModelId;
  readonly country: string;
  readonly expectedCurrency: CurrencyCode;
  readonly year: number;
  readonly scenario: V2ScenarioPayload;
  readonly expectTransferFrom?: string;
  readonly expectMinAnnual?: number;
  readonly expectMaxAnnual?: number;
  readonly expectWarningCode?: string;
}

/**
 * Data-driven golden fixture runner for Wave 1–3 EU national models.
 * Populated as each wave adds countries so boilerplate test files stay minimal.
 */
export const EU_GOLDEN_FIXTURES: readonly GoldenRulesetFixture[] = [];

describe('declarative EU golden fixture runner', () => {
  it('validates all manifest entries and executes every golden fixture', async () => {
    for (const manifest of NEW_EU_COUNTRY_MANIFESTS) {
      const adapter = await loadV2RulesetAdapter(manifest.modelId);
      expect(adapter.defaultCurrency, manifest.modelId).toBe(manifest.currency);
      expect(adapter.supportedCountries).toContain(manifest.country);

      const rel = manifest.tableFile.replace(/^src\/domain\//, '../');
      const mod = (await import(/* @vite-ignore */ rel)) as { TABLE_META?: TableSourceMeta };
      expect(mod.TABLE_META, `${manifest.tableFile} TABLE_META`).toBeDefined();
      expect(mod.TABLE_META!.sourceUrl.startsWith('https://')).toBe(true);
      expect(['statutory_table', 'guideline_formula', 'proportional_heuristic']).toContain(
        mod.TABLE_META!.modelDepth,
      );
    }

    for (const fx of EU_GOLDEN_FIXTURES) {
      const adapter = await loadV2RulesetAdapter(fx.modelId);
      const res = adapter.calculate(fx.scenario);
      expect(res.currency, `${fx.modelId} currency`).toBe(fx.expectedCurrency);
      expect(
        res.warnings.some((w) => w.code === 'table_year_fallback'),
        `${fx.modelId} ${fx.year} must not trigger fallback`,
      ).toBe(false);
      const transfer = res.childSupport.betweenParentsTransfer;
      if (fx.expectTransferFrom) {
        expect(transfer?.from, `${fx.modelId} payer`).toBe(fx.expectTransferFrom);
      }
      if (fx.expectMinAnnual !== undefined) {
        expect(transfer?.annualAmount ?? 0, `${fx.modelId} min`).toBeGreaterThanOrEqual(
          fx.expectMinAnnual,
        );
      }
      if (fx.expectMaxAnnual !== undefined) {
        expect(transfer?.annualAmount ?? 0, `${fx.modelId} max`).toBeLessThanOrEqual(
          fx.expectMaxAnnual,
        );
      }
      if (fx.expectWarningCode) {
        expect(
          res.warnings.some((w) => w.code === fx.expectWarningCode),
          `${fx.modelId} expects warning ${fx.expectWarningCode}`,
        ).toBe(true);
      }
    }
  });
});
