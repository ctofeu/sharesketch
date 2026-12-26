import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { decodeShareHash, encodeShareUrl, exportScenarioJson } from '../../codec/shareCodec';
import { createScenarioStore } from '../../storage/scenarioStore';
import { calculateGenericV1 } from '../engine';
import {
  atStubAdapter,
  genericV1Adapter,
  getRulesetAdapter,
  listRulesetAdapters,
} from '../rulesetAdapter';
import { createDefaultScenario, DEFAULT_SCENARIO_ID } from '../types';

describe('RulesetAdapter contract & stub registration', () => {
  it('keeps generic_v1 adapter intact and identical to calculateGenericV1', () => {
    const payload = createDefaultScenario();
    const adapter = getRulesetAdapter('generic_v1');

    expect(adapter).toBe(genericV1Adapter);
    expect(adapter?.supportedCountries).toBe('*');
    expect(adapter?.calculate(payload)).toEqual(calculateGenericV1(payload));
    expect(adapter?.warnings(payload).map((w) => w.code)).toContain('generic_non_binding');
  });

  it('registers at_stub as a non-binding AT placeholder with no legal formulas', () => {
    const payload = createDefaultScenario();
    const snapshot = structuredClone(payload);
    const adapter = getRulesetAdapter('at_stub');

    expect(adapter).toBe(atStubAdapter);
    expect(adapter?.modelId).toBe('at_stub');
    expect(adapter?.supportedCountries).toEqual(['AT']);
    expect(listRulesetAdapters().map((a) => a.modelId)).toEqual([
      'generic_v1',
      'at_stub',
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

    // Placeholder delegates math unchanged to generic_v1 and does not mutate input
    expect(adapter?.calculate(payload)).toEqual(calculateGenericV1(payload));
    expect(payload).toEqual(snapshot);

    const warnings = adapter?.warnings(payload, { localRegion: 'AT-9' }) ?? [];
    expect(warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: 'at_stub_placeholder',
          severity: 'warning',
          originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        }),
        expect.objectContaining({
          code: 'local_region_not_exported',
          severity: 'info',
        }),
      ]),
    );
    expect(getRulesetAdapter('unknown_model')).toBeUndefined();
  });

  it('keeps optional region (AT-9, DE-BY, CH-ZH) strictly local and excluded from exports', async () => {
    const store = await createScenarioStore({ indexedDB: new IDBFactory() });
    const baseUrl = 'https://example.github.io/sharesketch/';

    for (const region of ['AT-9', 'DE-BY', 'CH-ZH']) {
      const payload = createDefaultScenario();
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
      expect(loaded?.payload.v).toBe(1);
      if (!loaded || loaded.payload.v !== 1) continue;

      const json = exportScenarioJson(loaded.payload);
      expect(json).not.toContain(region);
      expect(json).not.toContain('"region"');
      expect(json).not.toContain('"lang"');

      const urlRes = encodeShareUrl(loaded.payload, baseUrl);
      expect(urlRes.ok).toBe(true);
      if (urlRes.ok) {
        const decoded = decodeShareHash(urlRes.url);
        expect(decoded.ok).toBe(true);
        if (decoded.ok) {
          expect('region' in decoded.payload).toBe(false);
          expect('lang' in decoded.payload).toBe(false);
        }
      }
    }
  });
});
