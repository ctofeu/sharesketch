import { normalizeCountryPeriods, normalizeRegionCode } from '../domain/countryPeriods';
import { DEFAULT_SCENARIO_ID, type CountryPeriod, type LocalScenarioRecord, type V1ScenarioPayload } from '../domain/types';
import { validateV2ScenarioPayload } from '../domain/v2Migration';
import type { V2ScenarioPayload } from '../domain/v2Types';
import { validateV1ScenarioPayload } from '../domain/validation';

export const DB_NAME = 'sharesketch_v1';
export const DB_VERSION = 2;
export const STORE_NAME = 'scenarios';
export const GROSS_NET_STORE_NAME = 'gross_net_private';
export const MAX_LOCAL_SLOTS = 10;
export const MAX_SLOT_LABEL_LENGTH = 40;

export type StorageBackend = 'indexeddb' | 'memory';

export interface ScenarioStore {
  readonly backend: StorageBackend;
  load(id?: string): Promise<LocalScenarioRecord | null>;
  list(): Promise<LocalScenarioRecord[]>;
  save(record: LocalScenarioRecord): Promise<void>;
  delete(id?: string): Promise<void>;
  clear(): Promise<void>;
}

export function sanitizeSlotLabel(raw: string | undefined): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().replace(/\s+/g, ' ').slice(0, MAX_SLOT_LABEL_LENGTH);
  return trimmed.length > 0 ? trimmed : undefined;
}

export function createNextSlotId(existingIds: readonly string[]): string {
  const used = new Set(existingIds);
  for (let i = 2; i <= MAX_LOCAL_SLOTS + 20; i++) {
    const candidate = `slot_${i}`;
    if (!used.has(candidate)) return candidate;
  }
  return `slot_${Date.now()}`;
}

/**
 * Increments a trailing numeric suffix when duplicating a draft label:
 * - `"Variante 1"` -> `"Variante 2"` (skipping existing collisions -> `"Variante 3"`)
 * - `"Test 9"` -> `"Test 10"`
 * - `"Basis"` -> `"Basis 2"`
 */
export function nextDuplicateSlotLabel(
  currentDisplayLabel: string,
  existingDisplayLabels: readonly string[],
): string {
  const used = new Set(existingDisplayLabels.map((l) => l.trim().toLowerCase()));
  const trimmed = currentDisplayLabel.trim() || 'Variante 1';
  const match = /^(.*?)(\d+)$/.exec(trimmed);

  let prefix: string;
  let num: number;
  if (match) {
    prefix = match[1];
    num = Number(match[2]) + 1;
  } else {
    prefix = `${trimmed} `;
    num = 2;
  }

  for (let i = 0; i < 200; i++) {
    const numStr = String(num + i);
    const maxPrefixLen = Math.max(0, MAX_SLOT_LABEL_LENGTH - numStr.length);
    const candidate = `${prefix.slice(0, maxPrefixLen)}${numStr}`.trim();
    if (!used.has(candidate.toLowerCase())) {
      return candidate;
    }
  }
  return sanitizeSlotLabel(`${prefix}${num}`) ?? 'Variante 2';
}

/**
 * Validates and pseudonymizes a record before persisting:
 * - Strictly validates the share payload (drops unknown/PII keys or throws)
 * - Normalizes local-only CountryPeriod entries
 * - Keeps optional `region` strictly in `localMeta` (trimmed/uppercased)
 * - Drops any stray keys on record or localMeta
 */
export function sanitizeLocalRecord(record: LocalScenarioRecord): LocalScenarioRecord {
  const id = typeof record.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(record.id)
    ? record.id
    : DEFAULT_SCENARIO_ID;

  const validated =
    record.payload && typeof record.payload === 'object' && record.payload.v === 2
      ? validateV2ScenarioPayload(record.payload)
      : validateV1ScenarioPayload(record.payload);
  if (!validated.ok) {
    throw new Error(`Invalid scenario payload for storage: ${validated.issues.map((i) => i.message).join('; ')}`);
  }

  const normalizedPeriods = normalizeCountryPeriods(record.localMeta?.countryPeriods ?? []);
  const region = normalizeRegionCode(record.localMeta?.region);
  const label = sanitizeSlotLabel(record.localMeta?.label);

  const localMeta: LocalScenarioRecord['localMeta'] = {
    countryPeriods: normalizedPeriods,
  };
  if (label !== undefined) {
    localMeta.label = label;
  }
  if (region !== undefined) {
    localMeta.region = region;
  }

  return {
    id,
    updatedAt: Number.isFinite(record.updatedAt) ? record.updatedAt : Date.now(),
    payload: validated.payload,
    localMeta,
  };
}

function clonePayload(payload: V1ScenarioPayload | V2ScenarioPayload): V1ScenarioPayload | V2ScenarioPayload {
  const cp = payload.child.cp
    ? payload.child.cp.map((p) => [...p] as CountryPeriod)
    : undefined;

  if (payload.v === 2) {
    return {
      ...payload,
      child: {
        ...payload.child,
        ...(payload.child.parentShares ? { parentShares: { ...payload.child.parentShares } } : {}),
        ...(payload.child.parentPcts ? { parentPcts: { ...payload.child.parentPcts } } : {}),
        ...(cp ? { cp } : {}),
      },
      ...(payload.children
        ? {
            children: payload.children.map((entry) => ({
              ...entry,
              ...(entry.parentShares ? { parentShares: { ...entry.parentShares } } : {}),
              ...(entry.parentPcts ? { parentPcts: { ...entry.parentPcts } } : {}),
              ...(entry.cp ? { cp: entry.cp.map((p) => [...p] as CountryPeriod) } : {}),
            })),
          }
        : {}),
      parents: {
        a: { ...payload.parents.a },
        b: { ...payload.parents.b },
      },
      ...(payload.extraParents
        ? { extraParents: payload.extraParents.map((p) => ({ ...p })) }
        : {}),
      ...(payload.spousal
        ? {
            spousal: {
              ...payload.spousal,
              ...(payload.spousal.parentIds
                ? { parentIds: [...payload.spousal.parentIds] as [string, string] }
                : {}),
            },
          }
        : {}),
      ...(payload.extraSpousals
        ? {
            extraSpousals: payload.extraSpousals.map((s) => ({
              ...s,
              ...(s.parentIds ? { parentIds: [...s.parentIds] as [string, string] } : {}),
            })),
          }
        : {}),
    };
  }

  return {
    ...payload,
    child: {
      ...payload.child,
      ...(cp ? { cp } : {}),
    },
    parents: {
      a: { ...payload.parents.a },
      b: { ...payload.parents.b },
    },
  };
}

function cloneRecord(record: LocalScenarioRecord): LocalScenarioRecord {
  return {
    id: record.id,
    updatedAt: record.updatedAt,
    payload: clonePayload(record.payload),
    localMeta: {
      ...(record.localMeta.label !== undefined ? { label: record.localMeta.label } : {}),
      ...(record.localMeta.region !== undefined ? { region: record.localMeta.region } : {}),
      countryPeriods: record.localMeta.countryPeriods.map((p) => [...p] as CountryPeriod),
    },
  };
}

export class InMemoryScenarioStore implements ScenarioStore {
  readonly backend: StorageBackend = 'memory';
  private readonly records = new Map<string, LocalScenarioRecord>();

  async load(id: string = DEFAULT_SCENARIO_ID): Promise<LocalScenarioRecord | null> {
    const found = this.records.get(id);
    return found ? cloneRecord(found) : null;
  }

  async list(): Promise<LocalScenarioRecord[]> {
    return Array.from(this.records.values())
      .map((r) => cloneRecord(r))
      .sort((a, b) => a.updatedAt - b.updatedAt);
  }

  async save(record: LocalScenarioRecord): Promise<void> {
    const sanitized = sanitizeLocalRecord(record);
    this.records.set(sanitized.id, cloneRecord(sanitized));
  }

  async delete(id: string = DEFAULT_SCENARIO_ID): Promise<void> {
    this.records.delete(id);
  }

  async clear(): Promise<void> {
    this.records.clear();
  }
}

class IndexedDbScenarioStore implements ScenarioStore {
  readonly backend: StorageBackend = 'indexeddb';
  private readonly db: IDBDatabase;

  constructor(db: IDBDatabase) {
    this.db = db;
  }

  async load(id: string = DEFAULT_SCENARIO_ID): Promise<LocalScenarioRecord | null> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);

      req.onsuccess = () => {
        const value = req.result as LocalScenarioRecord | undefined;
        if (!value) {
          resolve(null);
          return;
        }
        try {
          resolve(sanitizeLocalRecord(value));
        } catch {
          resolve(null);
        }
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to load record from IndexedDB.'));
    });
  }

  async list(): Promise<LocalScenarioRecord[]> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();

      req.onsuccess = () => {
        const rawList = (req.result as LocalScenarioRecord[] | undefined) ?? [];
        const sanitized: LocalScenarioRecord[] = [];
        for (const item of rawList) {
          try {
            sanitized.push(sanitizeLocalRecord(item));
          } catch {
            // Skip corrupted records safely
          }
        }
        sanitized.sort((a, b) => a.updatedAt - b.updatedAt);
        resolve(sanitized);
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to list records from IndexedDB.'));
    });
  }

  async save(record: LocalScenarioRecord): Promise<void> {
    const sanitized = sanitizeLocalRecord(record);
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(sanitized);

      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Failed to save record to IndexedDB.'));
    });
  }

  async delete(id: string = DEFAULT_SCENARIO_ID): Promise<void> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);

      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Failed to delete record from IndexedDB.'));
    });
  }

  async clear(): Promise<void> {
    return new Promise((resolve, reject) => {
      const storeNames = this.db.objectStoreNames.contains(GROSS_NET_STORE_NAME)
        ? [STORE_NAME, GROSS_NET_STORE_NAME]
        : [STORE_NAME];
      const tx = this.db.transaction(storeNames, 'readwrite');
      for (const name of storeNames) {
        tx.objectStore(name).clear();
      }

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to clear IndexedDB store.'));
    });
  }
}

export function openShareSketchDb(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const fail = (err: unknown) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    };

    let request: IDBOpenDBRequest;
    try {
      request = factory.open(DB_NAME, DB_VERSION);
    } catch (err) {
      fail(err);
      return;
    }

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(GROSS_NET_STORE_NAME)) {
        db.createObjectStore(GROSS_NET_STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => {
      if (!settled) {
        settled = true;
        resolve(request.result);
      }
    };

    request.onerror = () => fail(request.error ?? new Error('IndexedDB open failed.'));
    request.onblocked = () => fail(new Error('IndexedDB open blocked.'));
  });
}

export interface CreateScenarioStoreOptions {
  indexedDB?: IDBFactory | null;
}

/**
 * Opens the pseudonymized IndexedDB scenario store.
 * Falls back silently to an in-memory store if IndexedDB is unavailable or blocked.
 */
export async function createScenarioStore(options: CreateScenarioStoreOptions = {}): Promise<ScenarioStore> {
  const factory = options.indexedDB === undefined ? globalThis.indexedDB : options.indexedDB;
  if (!factory) {
    return new InMemoryScenarioStore();
  }

  try {
    const db = await openShareSketchDb(factory);
    return new IndexedDbScenarioStore(db);
  } catch {
    return new InMemoryScenarioStore();
  }
}

export interface LocalStoreBackup {
  kind: 'sharesketch_local_backup';
  schemaVersion: 1;
  localOnly: true;
  record: LocalScenarioRecord;
}

export type ImportStoreBackupResult =
  | { ok: true; record: LocalScenarioRecord }
  | { ok: false; error: string };

/**
 * Exports a local-only IndexedDB record backup (JSON) including `localMeta.region`.
 * Strictly separated from V1 share payloads (`#s=`, QR, and V1 share JSON).
 */
export function exportStoreBackupJson(record: LocalScenarioRecord, pretty = true): string {
  const sanitized = sanitizeLocalRecord(record);
  const backup: LocalStoreBackup = {
    kind: 'sharesketch_local_backup',
    schemaVersion: 1,
    localOnly: true,
    record: sanitized,
  };
  return JSON.stringify(backup, null, pretty ? 2 : 0);
}

/**
 * Strictly parses and validates a local-only Store Backup JSON string without throwing.
 */
export function importStoreBackupJson(raw: string): ImportStoreBackupResult {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return { ok: false, error: 'Backup JSON input is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'Backup input is not valid JSON.' };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, error: 'Backup must be a JSON object.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.kind !== 'sharesketch_local_backup' || obj.schemaVersion !== 1 || obj.localOnly !== true) {
    return { ok: false, error: 'Invalid backup header (expected sharesketch_local_backup v1, localOnly: true).' };
  }

  if (typeof obj.record !== 'object' || obj.record === null || Array.isArray(obj.record)) {
    return { ok: false, error: 'Backup record is missing or invalid.' };
  }

  try {
    const sanitized = sanitizeLocalRecord(obj.record as LocalScenarioRecord);
    return { ok: true, record: sanitized };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Backup record failed validation.',
    };
  }
}
