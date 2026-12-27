import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { importScenarioV2Json } from '../../codec/v2ShareCodec';
import { DEFAULT_SCENARIO_ID, type LocalScenarioRecord } from '../../domain/types';
import { createDefaultV2Scenario } from '../../domain/v2Types';
import {
  createNextSlotId,
  createScenarioStore,
  exportStoreBackupJson,
  importStoreBackupJson,
  nextDuplicateSlotLabel,
} from '../scenarioStore';

function makeRecord(overrides?: Partial<LocalScenarioRecord>): LocalScenarioRecord {
  return {
    id: DEFAULT_SCENARIO_ID,
    updatedAt: 1700000000000,
    payload: { ...createDefaultV2Scenario(), year: 2026 },
    localMeta: {
      region: ' at-9 ',
      countryPeriods: [
        ['de', '2026-07', '2026-12'],
        ['at', '2026-01', '2026-06'],
      ],
    },
    ...overrides,
  };
}

describe('scenarioStore', () => {
  it('persists, normalizes, loads, deletes, and clears via IndexedDB', async () => {
    const store = await createScenarioStore({ indexedDB: new IDBFactory() });
    expect(store.backend).toBe('indexeddb');
    expect(await store.load()).toBeNull();

    await store.save(makeRecord());
    const loaded = await store.load();
    expect(loaded).not.toBeNull();
    expect(loaded?.id).toBe(DEFAULT_SCENARIO_ID);
    expect(loaded?.localMeta.region).toBe('AT-9');
    expect(loaded?.localMeta.countryPeriods).toEqual([
      ['AT', '2026-01', '2026-06'],
      ['DE', '2026-07', '2026-12'],
    ]);
    expect('region' in (loaded?.payload ?? {})).toBe(false);
    expect('lang' in (loaded?.payload ?? {})).toBe(false);

    // Overwrite
    const updatedPayload = { ...createDefaultV2Scenario(), year: 2027 };
    await store.save(makeRecord({ payload: updatedPayload }));
    expect((await store.load())?.payload.year).toBe(2027);

    await store.delete();
    expect(await store.load()).toBeNull();

    await store.save(makeRecord({ id: 'slot_a' }));
    await store.save(makeRecord({ id: 'slot_b' }));
    await store.clear();
    expect(await store.load('slot_a')).toBeNull();
    expect(await store.load('slot_b')).toBeNull();
  });

  it('falls back to in-memory store when indexedDB is null', async () => {
    const store = await createScenarioStore({ indexedDB: null });
    expect(store.backend).toBe('memory');

    await store.save(makeRecord());
    const loaded = await store.load();
    expect(loaded?.localMeta.region).toBe('AT-9');
    expect(loaded?.payload.modelId).toBe('generic_v1');

    await store.delete();
    expect(await store.load()).toBeNull();
  });

  it('falls back to in-memory store when indexedDB.open throws SecurityError', async () => {
    const blockedFactory = {
      open: () => {
        throw new Error('SecurityError: IndexedDB access denied');
      },
    } as unknown as IDBFactory;

    const store = await createScenarioStore({ indexedDB: blockedFactory });
    expect(store.backend).toBe('memory');

    await store.save(makeRecord());
    expect((await store.load())?.payload.year).toBe(2026);
  });

  it('rejects payloads containing PII/lang/region keys during save', async () => {
    const store = await createScenarioStore({ indexedDB: null });
    const badRecord = makeRecord();
    (badRecord.payload as unknown as Record<string, unknown>).lang = 'de';
    await expect(store.save(badRecord)).rejects.toThrow();
  });

  it('roundtrips local-only Store Backup JSON and keeps it rejected by V1 share import', () => {
    for (const region of ['AT-9', 'DE-BY', 'CH-ZH']) {
      const record = makeRecord({
        localMeta: {
          region,
          countryPeriods: [
            ['de', '2026-07', '2026-12'],
            ['at', '2026-01', '2026-06'],
          ],
        },
      });
      const backupJson = exportStoreBackupJson(record);

      // Must NOT pass strict V2 share JSON import
      expect(importScenarioV2Json(backupJson).ok).toBe(false);

      const imported = importStoreBackupJson(backupJson);
      expect(imported.ok).toBe(true);
      if (imported.ok) {
        expect(imported.record.localMeta.region).toBe(region);
        expect(imported.record.localMeta.countryPeriods).toEqual([
          ['AT', '2026-01', '2026-06'],
          ['DE', '2026-07', '2026-12'],
        ]);
        expect('region' in imported.record.payload).toBe(false);
        expect('lang' in imported.record.payload).toBe(false);
      }
    }

    const tampered = JSON.parse(exportStoreBackupJson(makeRecord())) as Record<string, unknown>;
    ((tampered.record as Record<string, unknown>).payload as Record<string, unknown>).lang = 'en';

    const invalidCases = [
      '',
      '{not json',
      JSON.stringify({ kind: 'wrong', schemaVersion: 1, localOnly: true, record: makeRecord() }),
      JSON.stringify({ kind: 'sharesketch_local_backup', schemaVersion: 1, localOnly: false, record: makeRecord() }),
      JSON.stringify(tampered),
    ];
    for (const raw of invalidCases) {
      expect(importStoreBackupJson(raw).ok).toBe(false);
    }
  });

  it('persists and backs up V2 direct_to_child + spousal payloads with local region', async () => {
    const store = await createScenarioStore({ indexedDB: new IDBFactory() });
    const v2Record: LocalScenarioRecord = {
      id: DEFAULT_SCENARIO_ID,
      updatedAt: 1700000000000,
      payload: {
        v: 2,
        modelId: 'generic_v1',
        year: 2026,
        child: { id: 'child_1', ageBracket: '19+', careShareA: 0.5, payoutMode: 'direct_to_child' },
        parents: { a: { netAnnual: 50000, pct: 20 }, b: { netAnnual: 30000, pct: 15 } },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 20 },
      },
      localMeta: {
        region: 'AT-9',
        countryPeriods: [['AT']],
      },
    };

    await store.save(v2Record);
    const loaded = await store.load();
    expect(loaded?.payload).toEqual(v2Record.payload);
    expect(loaded?.localMeta.region).toBe('AT-9');

    const backupJson = exportStoreBackupJson(v2Record);
    const restored = importStoreBackupJson(backupJson);
    expect(restored.ok).toBe(true);
    if (restored.ok) {
      expect(restored.record.payload).toEqual(v2Record.payload);
      expect(restored.record.localMeta.region).toBe('AT-9');
    }
  });

  it('lists multiple local slots sorted by updatedAt and sanitizes localMeta.label', async () => {
    const store = await createScenarioStore({ indexedDB: new IDBFactory() });
    await store.save(
      makeRecord({
        id: 'active_scenario',
        updatedAt: 100,
        localMeta: { label: '  Variante   A  ', countryPeriods: [['AT']] },
      }),
    );
    const nextId = createNextSlotId(['active_scenario']);
    expect(nextId).toBe('slot_2');

    await store.save(
      makeRecord({
        id: nextId,
        updatedAt: 200,
        localMeta: { label: 'x'.repeat(80), countryPeriods: [['DE']] },
      }),
    );

    const listed = await store.list();
    expect(listed).toHaveLength(2);
    expect(listed[0].id).toBe('active_scenario');
    expect(listed[0].localMeta.label).toBe('Variante A');
    expect(listed[1].id).toBe('slot_2');
    expect(listed[1].localMeta.label).toHaveLength(40);
    expect('label' in listed[0].payload).toBe(false);

    const memStore = await createScenarioStore({ indexedDB: null });
    await memStore.save(makeRecord({ id: 'slot_a', updatedAt: 20 }));
    await memStore.save(makeRecord({ id: 'slot_b', updatedAt: 10 }));
    expect((await memStore.list()).map((s) => s.id)).toEqual(['slot_b', 'slot_a']);
  });

  it('increments trailing numeric value when duplicating variant labels', () => {
    expect(nextDuplicateSlotLabel('Variante 1', ['Variante 1'])).toBe('Variante 2');
    expect(nextDuplicateSlotLabel('Variante 1', ['Variante 1', 'Variante 2'])).toBe('Variante 3');
    expect(nextDuplicateSlotLabel('Test 9', ['Test 9'])).toBe('Test 10');
    expect(nextDuplicateSlotLabel('Basis', ['Basis'])).toBe('Basis 2');
  });
});
