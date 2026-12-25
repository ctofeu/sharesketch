import { validatePrivateGrossNetInput } from '../domain/grossNet/codec';
import type { GrossNetInput } from '../domain/grossNet/types';
import {
  GROSS_NET_STORE_NAME,
  openShareSketchDb,
  type StorageBackend,
} from './scenarioStore';

export interface PrivateGrossNetRecord {
  key: string;
  slotId: string;
  parentId: string;
  updatedAt: number;
  input: GrossNetInput;
}

export interface GrossNetStore {
  readonly backend: StorageBackend;
  load(slotId: string, parentId: string): Promise<GrossNetInput | null>;
  listParentIdsForSlot(slotId: string): Promise<string[]>;
  save(slotId: string, parentId: string, input: GrossNetInput): Promise<void>;
  delete(slotId: string, parentId: string): Promise<void>;
  deleteBySlot(slotId: string): Promise<void>;
  remapAfterParentRemoval(
    slotId: string,
    removedParentId: string,
    prevParentIds: readonly string[],
  ): Promise<void>;
  clear(): Promise<void>;
}

function makeKey(slotId: string, parentId: string): string {
  return `${slotId}::${parentId}`;
}

function cloneInput(input: GrossNetInput): GrossNetInput {
  return {
    ...input,
    ...(input.selfEmployedProfitYears
      ? { selfEmployedProfitYears: [...input.selfEmployedProfitYears] as [number, number, number] }
      : {}),
    ...(input.at ? { at: { ...input.at } } : {}),
    ...(input.de ? { de: { ...input.de } } : {}),
    ...(input.ch ? { ch: { ...input.ch } } : {}),
  };
}

function buildRecord(
  slotId: string,
  parentId: string,
  input: GrossNetInput,
): PrivateGrossNetRecord {
  const validated = validatePrivateGrossNetInput(input);
  if (!validated.ok) {
    throw new Error(
      `Invalid private gross-net input: ${validated.issues.map((i) => i.message).join('; ')}`,
    );
  }
  return {
    key: makeKey(slotId, parentId),
    slotId,
    parentId,
    updatedAt: Date.now(),
    input: cloneInput(validated.input),
  };
}

/**
 * Matches removeParentAndRenumber ID shifting:
 * e.g. removing 'parent_b' from ['parent_a', 'parent_b', 'parent_c']
 * maps 'parent_a' -> 'parent_a', drops 'parent_b', and shifts 'parent_c' -> 'parent_b'.
 */
function buildRemapEntries(
  prevParentIds: readonly string[],
  removedParentId: string,
): Array<{ oldId: string; newId: string }> {
  if (prevParentIds.length <= 2) return [];
  const survivors = prevParentIds.filter((id) => id !== removedParentId);
  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  return survivors.map((oldId, idx) => ({
    oldId,
    newId: `parent_${alphabet[idx] ?? idx}`,
  }));
}

export class InMemoryGrossNetStore implements GrossNetStore {
  readonly backend: StorageBackend = 'memory';
  private readonly records = new Map<string, PrivateGrossNetRecord>();

  async load(slotId: string, parentId: string): Promise<GrossNetInput | null> {
    const found = this.records.get(makeKey(slotId, parentId));
    return found ? cloneInput(found.input) : null;
  }

  async listParentIdsForSlot(slotId: string): Promise<string[]> {
    const out: string[] = [];
    for (const rec of this.records.values()) {
      if (rec.slotId === slotId) out.push(rec.parentId);
    }
    return out.sort();
  }

  async save(slotId: string, parentId: string, input: GrossNetInput): Promise<void> {
    const rec = buildRecord(slotId, parentId, input);
    this.records.set(rec.key, rec);
  }

  async delete(slotId: string, parentId: string): Promise<void> {
    this.records.delete(makeKey(slotId, parentId));
  }

  async deleteBySlot(slotId: string): Promise<void> {
    for (const [key, rec] of this.records.entries()) {
      if (rec.slotId === slotId) this.records.delete(key);
    }
  }

  async remapAfterParentRemoval(
    slotId: string,
    removedParentId: string,
    prevParentIds: readonly string[],
  ): Promise<void> {
    const mapping = buildRemapEntries(prevParentIds, removedParentId);
    if (mapping.length === 0) return;

    const snapshots = new Map<string, GrossNetInput>();
    for (const { oldId } of mapping) {
      const existing = this.records.get(makeKey(slotId, oldId));
      if (existing) snapshots.set(oldId, cloneInput(existing.input));
    }

    await this.deleteBySlot(slotId);
    for (const { oldId, newId } of mapping) {
      const snap = snapshots.get(oldId);
      if (snap) {
        const rec = buildRecord(slotId, newId, snap);
        this.records.set(rec.key, rec);
      }
    }
  }

  async clear(): Promise<void> {
    this.records.clear();
  }
}

class IndexedDbGrossNetStore implements GrossNetStore {
  readonly backend: StorageBackend = 'indexeddb';
  private readonly db: IDBDatabase;

  constructor(db: IDBDatabase) {
    this.db = db;
  }

  async load(slotId: string, parentId: string): Promise<GrossNetInput | null> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(GROSS_NET_STORE_NAME, 'readonly');
      const req = tx.objectStore(GROSS_NET_STORE_NAME).get(makeKey(slotId, parentId));
      req.onsuccess = () => {
        const raw = req.result as PrivateGrossNetRecord | undefined;
        if (!raw) {
          resolve(null);
          return;
        }
        const validated = validatePrivateGrossNetInput(raw.input);
        resolve(validated.ok ? cloneInput(validated.input) : null);
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to load private gross-net record.'));
    });
  }

  private async getAllForSlot(slotId: string): Promise<PrivateGrossNetRecord[]> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(GROSS_NET_STORE_NAME, 'readonly');
      const req = tx.objectStore(GROSS_NET_STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result as PrivateGrossNetRecord[] | undefined) ?? [];
        resolve(rows.filter((r) => r.slotId === slotId));
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to list private gross-net records.'));
    });
  }

  async listParentIdsForSlot(slotId: string): Promise<string[]> {
    const rows = await this.getAllForSlot(slotId);
    return rows.map((r) => r.parentId).sort();
  }

  async save(slotId: string, parentId: string, input: GrossNetInput): Promise<void> {
    const rec = buildRecord(slotId, parentId, input);
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(GROSS_NET_STORE_NAME, 'readwrite');
      tx.objectStore(GROSS_NET_STORE_NAME).put(rec);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save private gross-net record.'));
    });
  }

  async delete(slotId: string, parentId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(GROSS_NET_STORE_NAME, 'readwrite');
      tx.objectStore(GROSS_NET_STORE_NAME).delete(makeKey(slotId, parentId));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete private gross-net record.'));
    });
  }

  async deleteBySlot(slotId: string): Promise<void> {
    const rows = await this.getAllForSlot(slotId);
    if (rows.length === 0) return;
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(GROSS_NET_STORE_NAME, 'readwrite');
      const store = tx.objectStore(GROSS_NET_STORE_NAME);
      for (const row of rows) {
        store.delete(row.key);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete slot gross-net records.'));
    });
  }

  async remapAfterParentRemoval(
    slotId: string,
    removedParentId: string,
    prevParentIds: readonly string[],
  ): Promise<void> {
    const mapping = buildRemapEntries(prevParentIds, removedParentId);
    if (mapping.length === 0) return;
    const rows = await this.getAllForSlot(slotId);
    if (rows.length === 0) return;

    const byParent = new Map<string, PrivateGrossNetRecord>();
    for (const row of rows) byParent.set(row.parentId, row);

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(GROSS_NET_STORE_NAME, 'readwrite');
      const store = tx.objectStore(GROSS_NET_STORE_NAME);
      for (const row of rows) {
        store.delete(row.key);
      }
      for (const { oldId, newId } of mapping) {
        const existing = byParent.get(oldId);
        if (!existing) continue;
        const validated = validatePrivateGrossNetInput(existing.input);
        if (validated.ok) {
          store.put(buildRecord(slotId, newId, validated.input));
        }
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to remap private gross-net records.'));
    });
  }

  async clear(): Promise<void> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(GROSS_NET_STORE_NAME, 'readwrite');
      tx.objectStore(GROSS_NET_STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to clear private gross-net store.'));
    });
  }
}

export interface CreateGrossNetStoreOptions {
  indexedDB?: IDBFactory | null;
}

export async function createGrossNetStore(
  options: CreateGrossNetStoreOptions = {},
): Promise<GrossNetStore> {
  const factory = options.indexedDB === undefined ? globalThis.indexedDB : options.indexedDB;
  if (!factory) {
    return new InMemoryGrossNetStore();
  }
  try {
    const db = await openShareSketchDb(factory);
    if (!db.objectStoreNames.contains(GROSS_NET_STORE_NAME)) {
      return new InMemoryGrossNetStore();
    }
    return new IndexedDbGrossNetStore(db);
  } catch {
    return new InMemoryGrossNetStore();
  }
}
