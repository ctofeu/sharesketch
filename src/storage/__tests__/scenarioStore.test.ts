import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { createDefaultScenario, DEFAULT_SCENARIO_ID, type LocalScenarioRecord } from '../../domain/types';
import { createScenarioStore } from '../scenarioStore';

function makeRecord(overrides?: Partial<LocalScenarioRecord>): LocalScenarioRecord {
  return {
    id: DEFAULT_SCENARIO_ID,
    updatedAt: 1700000000000,
    payload: createDefaultScenario(),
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
    const updatedPayload = { ...createDefaultScenario(), year: 2027 };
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
});
