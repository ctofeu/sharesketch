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
export const EU_GOLDEN_FIXTURES: readonly GoldenRulesetFixture[] = [
  {
    modelId: 'pl_v1',
    country: 'PL',
    expectedCurrency: 'PLN',
    year: 2027,
    scenario: {
      v: 2,
      modelId: 'pl_v1',
      year: 2027,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0, c: 'PL' },
      parents: { a: { netAnnual: 120000, pct: 0 }, b: { netAnnual: 60000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 15000,
    expectWarningCode: 'eu_benefit_non_deductible_info',
  },
  {
    modelId: 'cz_v1',
    country: 'CZ',
    expectedCurrency: 'CZK',
    year: 2027,
    scenario: {
      v: 2,
      modelId: 'cz_v1',
      year: 2027,
      child: { id: 'child_1', birth: '2015-01', careShareA: 0, c: 'CZ' },
      parents: { a: { netAnnual: 600000, pct: 0 }, b: { netAnnual: 360000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 80000,
  },
  {
    modelId: 'sk_v1',
    country: 'SK',
    expectedCurrency: 'EUR',
    year: 2027,
    scenario: {
      v: 2,
      modelId: 'sk_v1',
      year: 2027,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0, c: 'SK' },
      parents: { a: { netAnnual: 24000, pct: 0 }, b: { netAnnual: 12000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 134.8 * 12,
  },
  {
    modelId: 'hu_v1',
    country: 'HU',
    expectedCurrency: 'HUF',
    year: 2027,
    scenario: {
      v: 2,
      modelId: 'hu_v1',
      year: 2027,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0, c: 'HU' },
      parents: { a: { netAnnual: 7200000, pct: 0 }, b: { netAnnual: 3600000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 1000000,
  },
  {
    modelId: 'pt_v1',
    country: 'PT',
    expectedCurrency: 'EUR',
    year: 2027,
    scenario: {
      v: 2,
      modelId: 'pt_v1',
      year: 2027,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0, c: 'PT' },
      parents: { a: { netAnnual: 30000, pct: 0 }, b: { netAnnual: 15000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 2500,
  },
  {
    modelId: 'gr_v1',
    country: 'GR',
    expectedCurrency: 'EUR',
    year: 2026,
    scenario: {
      v: 2,
      modelId: 'gr_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0, c: 'GR' },
      parents: { a: { netAnnual: 24000, pct: 0 }, b: { netAnnual: 12000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 2000,
  },
  {
    modelId: 'cy_v1',
    country: 'CY',
    expectedCurrency: 'EUR',
    year: 2026,
    scenario: {
      v: 2,
      modelId: 'cy_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0, c: 'CY' },
      parents: { a: { netAnnual: 32000, pct: 0 }, b: { netAnnual: 18000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 2000,
  },
  {
    modelId: 'ro_v1',
    country: 'RO',
    expectedCurrency: 'RON',
    year: 2026,
    scenario: {
      v: 2,
      modelId: 'ro_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0, c: 'RO' },
      parents: { a: { netAnnual: 120000, pct: 0 }, b: { netAnnual: 60000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 12000,
    expectWarningCode: 'eu_benefit_non_deductible_info',
  },
  {
    modelId: 'bg_v1',
    country: 'BG',
    expectedCurrency: 'EUR',
    year: 2027,
    scenario: {
      v: 2,
      modelId: 'bg_v1',
      year: 2027,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0, c: 'BG' },
      parents: { a: { netAnnual: 18000, pct: 0 }, b: { netAnnual: 10000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 165 * 12,
  },
  {
    modelId: 'ee_v1',
    country: 'EE',
    expectedCurrency: 'EUR',
    year: 2027,
    scenario: {
      v: 2,
      modelId: 'ee_v1',
      year: 2027,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0, c: 'EE' },
      parents: { a: { netAnnual: 24000, pct: 0 }, b: { netAnnual: 12000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 3000,
  },
  {
    modelId: 'lv_v1',
    country: 'LV',
    expectedCurrency: 'EUR',
    year: 2027,
    scenario: {
      v: 2,
      modelId: 'lv_v1',
      year: 2027,
      child: { id: 'child_1', birth: '2018-01', careShareA: 0, c: 'LV' }, // age 9 -> 30% * 820 = 246/mo
      parents: { a: { netAnnual: 20000, pct: 0 }, b: { netAnnual: 12000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 246 * 12,
  },
  {
    modelId: 'lt_v1',
    country: 'LT',
    expectedCurrency: 'EUR',
    year: 2027,
    scenario: {
      v: 2,
      modelId: 'lt_v1',
      year: 2027,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0, c: 'LT' },
      parents: { a: { netAnnual: 24000, pct: 0 }, b: { netAnnual: 12000, pct: 0 } },
    },
    expectTransferFrom: 'parent_a',
    expectMinAnnual: 4000,
  },
];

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
