import { describe, expect, it } from 'vitest';
import { exportPrivateGrossNetJson, importPrivateGrossNetJson } from '../grossNet/codec';
import { calculateGrossNet } from '../grossNet/engine';
import {
  ALL_GROSS_NET_COUNTRIES,
  currencyForCountry,
  defaultPaymentsForCountry,
  type GrossNetCountry,
  type GrossNetInput,
} from '../grossNet/types';
import { loadV2RulesetAdapter } from '../rulesetRegistry';
import type { TableSourceMeta } from '../rulesets/tableMeta';
import type { RulesetModelId, V2ScenarioPayload } from '../v2Types';

const ALL_TABLE_KEYS = [
  'at', 'de', 'ch', 'li', 'lu', 'be', 'it', 'fr', 'nl', 'ie', 'mt', 'uk', 'us', 'ca', 'au',
  'es', 'nz', 'dk', 'se', 'no', 'fi', 'is', 'hr', 'ba', 'rs', 'me', 'si',
  'pl', 'cz', 'sk', 'hu', 'pt', 'gr', 'cy', 'ro', 'bg', 'ee', 'lv', 'lt',
] as const;

const ALL_NATIONAL_MODEL_IDS: readonly Exclude<RulesetModelId, 'generic_v1' | 'at_stub'>[] = [
  'at_v1',
  'de_v1',
  'ch_v1',
  'li_v1',
  'lu_v1',
  'be_v1',
  'it_v1',
  'fr_v1',
  'nl_v1',
  'ie_v1',
  'mt_v1',
  'uk_v1',
  'us_v1',
  'ca_v1',
  'au_v1',
  'es_v1',
  'nz_v1',
  'dk_v1',
  'se_v1',
  'no_v1',
  'fi_v1',
  'is_v1',
  'hr_v1',
  'ba_v1',
  'rs_v1',
  'me_v1',
  'si_v1',
  'pl_v1',
  'cz_v1',
  'sk_v1',
  'hu_v1',
  'pt_v1',
  'gr_v1',
  'cy_v1',
  'ro_v1',
  'bg_v1',
  'ee_v1',
  'lv_v1',
  'lt_v1',
];

function makeGnInput(country: GrossNetCountry, year: number, monthlyGross: number): GrossNetInput {
  return {
    country,
    year,
    positions: [
      {
        id: 'pos_1',
        kind: 'employed',
        basis: 'gross',
        amount: monthlyGross,
        multiplier: defaultPaymentsForCountry(country),
      },
    ],
    extraTaxDeductibleAnnual: 0,
    extraTaxCreditAnnual: 0,
    customMaintenanceAdjustmentAnnual: 0,
  };
}

function sampleMonthlyAmounts(country: GrossNetCountry): { low: number; high: number } {
  switch (country) {
    case 'IS':
      return { low: 450000, high: 950000 };
    case 'RS':
      return { low: 120000, high: 350000 };
    case 'HU':
      return { low: 400000, high: 1200000 };
    case 'CZ':
      return { low: 35000, high: 110000 };
    case 'PL':
      return { low: 6000, high: 20000 };
    case 'DK':
    case 'SE':
    case 'NO':
      return { low: 30000, high: 65000 };
    case 'BA':
      return { low: 2000, high: 5000 };
    default:
      return { low: 2500, high: 6500 };
  }
}

const MODELS_WITH_2027_TABLES = new Set<RulesetModelId>([
  'at_v1',
  'de_v1',
  'ch_v1',
  'pl_v1',
  'cz_v1',
  'sk_v1',
  'hu_v1',
  'pt_v1',
  'bg_v1',
  'ee_v1',
  'lv_v1',
  'lt_v1',
]);

describe('EU+ international table consistency suite (2025/2026, 2027 & fallback)', () => {
  it('verifies all national ruleset adapters have exact 2025/2026 tables, exact 2027 where published, and safe fallback', async () => {
    expect(ALL_NATIONAL_MODEL_IDS.length).toBe(39);

    for (const modelId of ALL_NATIONAL_MODEL_IDS) {
      const adapter = await loadV2RulesetAdapter(modelId);
      const baseScenario: V2ScenarioPayload = {
        v: 2,
        modelId,
        year: 2026,
        child: {
          id: 'child_1',
          birth: '2018-01',
          careShareA: 0.2,
          c: adapter.supportedCountries[0],
        },
        parents: {
          a: { netAnnual: 50000, pct: 0 },
          b: { netAnnual: 25000, pct: 0 },
        },
      };

      for (const year of [2025, 2026] as const) {
        const res = adapter.calculate({ ...baseScenario, year });
        expect(Number.isFinite(res.childSupport.totalDemand), `${modelId} ${year} finite`).toBe(true);
        expect(res.childSupport.totalDemand, `${modelId} ${year} >= 0`).toBeGreaterThanOrEqual(0);
        expect(
          res.warnings.some((w) => w.code === 'table_year_fallback'),
          `${modelId} ${year} must not trigger table_year_fallback`,
        ).toBe(false);
      }

      const res2027 = adapter.calculate({ ...baseScenario, year: 2027 });
      expect(Number.isFinite(res2027.childSupport.totalDemand), `${modelId} 2027 finite`).toBe(
        true,
      );
      expect(res2027.childSupport.totalDemand, `${modelId} 2027 >= 0`).toBeGreaterThanOrEqual(0);
      if (MODELS_WITH_2027_TABLES.has(modelId)) {
        expect(
          res2027.warnings.some((w) => w.code === 'table_year_fallback'),
          `${modelId} 2027 must not trigger table_year_fallback`,
        ).toBe(false);
        const res2028 = adapter.calculate({ ...baseScenario, year: 2028 });
        expect(
          res2028.warnings.some((w) => w.code === 'table_year_fallback'),
          `${modelId} 2028 should trigger table_year_fallback`,
        ).toBe(true);
      } else {
        expect(
          res2027.warnings.some((w) => w.code === 'table_year_fallback'),
          `${modelId} 2027 should trigger table_year_fallback`,
        ).toBe(true);
      }
    }
  });

  it('verifies all native Gross-to-Net engines (2025/2026 exact, 2027, fallback, monotonicity, codec roundtrip)', () => {
    expect(ALL_GROSS_NET_COUNTRIES.length).toBe(39);

    for (const country of ALL_GROSS_NET_COUNTRIES) {
      const { low, high } = sampleMonthlyAmounts(country);
      const expectedCurrency = currencyForCountry(country);

      for (const year of [2025, 2026] as const) {
        const resLow = calculateGrossNet(makeGnInput(country, year, low));
        const resHigh = calculateGrossNet(makeGnInput(country, year, high));

        expect(resLow.currency, `${country} currency`).toBe(expectedCurrency);
        expect(resLow.tableYear, `${country} ${year} exact tableYear`).toBe(year);
        expect(
          resLow.warnings.some((w) => w.code === 'table_year_fallback'),
          `${country} ${year} must not trigger table_year_fallback`,
        ).toBe(false);
        expect(resLow.maintenanceNetAnnual, `${country} ${year} net > 0`).toBeGreaterThan(0);
        expect(resLow.maintenanceNetAnnual, `${country} ${year} net < gross`).toBeLessThan(
          resLow.grossTotalAnnual,
        );
        expect(resHigh.maintenanceNetAnnual, `${country} ${year} monotonic`).toBeGreaterThan(
          resLow.maintenanceNetAnnual,
        );
      }

      const fb = calculateGrossNet(makeGnInput(country, 2028, low));
      expect(
        fb.warnings.some((w) => w.code === 'table_year_fallback'),
        `${country} 2028 should emit table_year_fallback`,
      ).toBe(true);

      const roundtrip = importPrivateGrossNetJson(
        exportPrivateGrossNetJson(makeGnInput(country, 2026, low), false),
      );
      expect(roundtrip.ok, `${country} private codec roundtrip`).toBe(true);
    }
  });

  it('verifies all national ruleset table modules export valid TABLE_META', async () => {
    expect(ALL_TABLE_KEYS.length).toBe(39);
    for (const key of ALL_TABLE_KEYS) {
      const mod = (await import(`../rulesets/tables/${key}Tables.ts`)) as {
        TABLE_META?: TableSourceMeta;
      };
      expect(mod.TABLE_META, `${key}Tables.ts must export TABLE_META`).toBeDefined();
      expect(mod.TABLE_META!.legalBasis.length, `${key} legalBasis`).toBeGreaterThan(5);
      expect(
        mod.TABLE_META!.sourceUrl.startsWith('https://'),
        `${key} sourceUrl must be https://`,
      ).toBe(true);
      expect(['official_table', 'orientation_estimate']).toContain(mod.TABLE_META!.status);
      expect(['statutory_table', 'guideline_formula', 'proportional_heuristic']).toContain(
        mod.TABLE_META!.modelDepth,
      );
      expect(mod.TABLE_META!.asOf.length, `${key} asOf`).toBeGreaterThan(3);
    }
  });
});
