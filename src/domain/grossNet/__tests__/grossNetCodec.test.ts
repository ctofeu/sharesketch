import { describe, expect, it } from 'vitest';
import { InMemoryGrossNetStore } from '../../../storage/grossNetStore';
import { importStoreBackupJson } from '../../../storage/scenarioStore';
import {
  importScenarioOrPartialJson,
  validatePartialImportPayload,
} from '../../partialImport';
import { validateV2ScenarioPayload } from '../../v2Migration';
import { validateV1ScenarioPayload } from '../../validation';
import { exportPrivateGrossNetJson, importPrivateGrossNetJson } from '../codec';
import { createDefaultGrossNetInput } from '../types';

const SAMPLE_CONTEXT = {
  slotId: 'slot_1',
  parentId: 'parent_a',
  country: 'AT' as const,
  year: 2026,
  currency: 'EUR' as const,
  childrenUnder18Count: 1,
  children18PlusCount: 0,
  isPrimaryCarerAnyChild: false,
  isCashPayerAnyChild: true,
};

describe('private Gross-to-Net codec, share rejection & storage', () => {
  it('round-trips private JSON exports including Markdown code fences', () => {
    const input = createDefaultGrossNetInput(SAMPLE_CONTEXT);
    input.employedGrossAnnual = 56000;

    const exported = exportPrivateGrossNetJson(input, true);
    const parsedDirect = importPrivateGrossNetJson(exported);
    expect(parsedDirect.ok).toBe(true);
    if (parsedDirect.ok) {
      expect(parsedDirect.input.employedGrossAnnual).toBe(56000);
      expect(parsedDirect.input.country).toBe('AT');
    }

    const fenced = `\`\`\`json\n${exported}\n\`\`\``;
    const parsedFenced = importPrivateGrossNetJson(fenced);
    expect(parsedFenced.ok).toBe(true);
  });

  it('strictly rejects unknown PII keys (name, iban, taxId, lang, region)', () => {
    const input = createDefaultGrossNetInput(SAMPLE_CONTEXT);
    const envelope = JSON.parse(exportPrivateGrossNetJson(input, false)) as {
      kind: string;
      v: number;
      localOnly: boolean;
      input: Record<string, unknown>;
    };

    for (const forbidden of ['name', 'iban', 'taxId', 'lang', 'region']) {
      const tampered = {
        ...envelope,
        input: { ...envelope.input, [forbidden]: 'secret' },
      };
      const res = importPrivateGrossNetJson(JSON.stringify(tampered));
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.issues.some((i) => i.code === 'unexpected_key')).toBe(true);
      }
    }
  });

  it('rejects private Gross-to-Net envelope in all share & backup importers', () => {
    const input = createDefaultGrossNetInput(SAMPLE_CONTEXT);
    const raw = exportPrivateGrossNetJson(input, false);
    const obj = JSON.parse(raw) as unknown;

    const v1Res = validateV1ScenarioPayload(obj);
    expect(v1Res.ok).toBe(false);
    if (!v1Res.ok) {
      expect(v1Res.issues.some((i) => i.code === 'private_gross_net_payload')).toBe(true);
    }

    const v2Res = validateV2ScenarioPayload(obj);
    expect(v2Res.ok).toBe(false);
    if (!v2Res.ok) {
      expect(v2Res.issues.some((i) => i.code === 'private_gross_net_payload')).toBe(true);
    }

    const partialRes = validatePartialImportPayload(obj);
    expect(partialRes.ok).toBe(false);
    if (!partialRes.ok) {
      expect(partialRes.issues.some((i) => i.code === 'private_gross_net_payload')).toBe(true);
    }

    const combinedRes = importScenarioOrPartialJson(raw);
    expect(combinedRes.ok).toBe(false);
    if (!combinedRes.ok) {
      expect(combinedRes.issues.some((i) => i.code === 'private_gross_net_payload')).toBe(true);
    }

    const backupRes = importStoreBackupJson(raw);
    expect(backupRes.ok).toBe(false);
  });

  it('manages per-slot/parent records, remaps on parent removal, and wipes on clear()', async () => {
    const store = new InMemoryGrossNetStore();
    const a = createDefaultGrossNetInput({ ...SAMPLE_CONTEXT, parentId: 'parent_a' });
    a.employedGrossAnnual = 40000;
    const b = createDefaultGrossNetInput({ ...SAMPLE_CONTEXT, parentId: 'parent_b' });
    b.employedGrossAnnual = 50000;
    const c = createDefaultGrossNetInput({ ...SAMPLE_CONTEXT, parentId: 'parent_c' });
    c.employedGrossAnnual = 60000;

    await store.save('slot_1', 'parent_a', a);
    await store.save('slot_1', 'parent_b', b);
    await store.save('slot_1', 'parent_c', c);
    await store.save('slot_2', 'parent_a', a);

    expect(await store.listParentIdsForSlot('slot_1')).toEqual([
      'parent_a',
      'parent_b',
      'parent_c',
    ]);

    // Remove parent_b -> parent_c shifts down to parent_b
    await store.remapAfterParentRemoval('slot_1', 'parent_b', [
      'parent_a',
      'parent_b',
      'parent_c',
    ]);
    expect(await store.listParentIdsForSlot('slot_1')).toEqual(['parent_a', 'parent_b']);
    expect((await store.load('slot_1', 'parent_a'))?.employedGrossAnnual).toBe(40000);
    expect((await store.load('slot_1', 'parent_b'))?.employedGrossAnnual).toBe(60000);

    // Delete slot_1 leaves slot_2 intact
    await store.deleteBySlot('slot_1');
    expect(await store.listParentIdsForSlot('slot_1')).toEqual([]);
    expect(await store.listParentIdsForSlot('slot_2')).toEqual(['parent_a']);

    // Clear wipes everything
    await store.clear();
    expect(await store.listParentIdsForSlot('slot_2')).toEqual([]);
  });
});
