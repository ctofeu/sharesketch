import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import {
  decodeShareV2Hash,
  encodeShareV2Url,
  exportScenarioV2Json,
} from '../../codec/v2ShareCodec';
import { createScenarioStore } from '../../storage/scenarioStore';
import {
  getV2RulesetAdapter,
  listV2RulesetAdapters,
} from '../rulesetAdapter';
import { DEFAULT_SCENARIO_ID } from '../types';
import { calculateScenarioV2 } from '../v2Engine';
import { createDefaultV2Scenario } from '../v2Types';

describe('V2RulesetAdapter contract & registration', () => {
  it('keeps generic_v1 adapter intact and matches calculateScenarioV2', () => {
    const payload = createDefaultV2Scenario();
    const adapter = getV2RulesetAdapter('generic_v1');

    expect(adapter).toBeDefined();
    expect(adapter?.supportedCountries).toBe('*');
    const calc = adapter!.calculate(payload);
    const direct = calculateScenarioV2(payload);
    expect(calc.childSupport).toEqual(direct.childSupport);
    expect(calc.spousalSupport).toEqual(direct.spousalSupport);
    expect(adapter?.warnings(payload).map((w) => w.code)).toContain('generic_non_binding');
  });

  it('registers all 40 adapters (generic_v1 + 39 national models) and rejects unknown ids', () => {
    expect(listV2RulesetAdapters().map((a) => a.modelId)).toEqual([
      'generic_v1',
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
    ]);
    expect(getV2RulesetAdapter('at_stub')).toBeUndefined();
    expect(getV2RulesetAdapter('unknown_model')).toBeUndefined();
  });

  it('keeps optional region (AT-9, DE-BY, CH-ZH) strictly local and excluded from exports', async () => {
    const store = await createScenarioStore({ indexedDB: new IDBFactory() });
    const baseUrl = 'https://example.github.io/sharesketch/';

    for (const region of ['AT-9', 'DE-BY', 'CH-ZH']) {
      const payload = createDefaultV2Scenario();
      await store.save({
        id: DEFAULT_SCENARIO_ID,
        updatedAt: Date.now(),
        payload,
        localMeta: {
          region,
          countryPeriods: [[region.slice(0, 2)]],
        },
      });

      const loaded = await store.load(DEFAULT_SCENARIO_ID);
      expect(loaded?.localMeta.region).toBe(region);
      expect(loaded?.payload.v).toBe(2);
      if (!loaded) continue;

      const json = exportScenarioV2Json(loaded.payload);
      expect(json).not.toContain(region);
      expect(json).not.toContain('"region"');
      expect(json).not.toContain('"lang"');

      const urlRes = encodeShareV2Url(loaded.payload, baseUrl);
      expect(urlRes.ok).toBe(true);
      if (urlRes.ok) {
        const decoded = decodeShareV2Hash(urlRes.url);
        expect(decoded.ok).toBe(true);
        if (decoded.ok) {
          expect('region' in decoded.payload).toBe(false);
          expect('lang' in decoded.payload).toBe(false);
        }
      }
    }
  });
});
