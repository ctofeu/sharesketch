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

describe('private Gross-to-Net codec, share rejection & storage (positions schema)', () => {
  it('round-trips private JSON exports including Markdown code fences and FX metadata', () => {
    const input = createDefaultGrossNetInput(SAMPLE_CONTEXT);
    input.chfToEurRate = 1.05;
    input.positions = [
      { id: 'pos_1', kind: 'employed', basis: 'gross', amount: 4000, multiplier: 14 },
      { id: 'pos_2', kind: 'childcare_benefit', basis: 'net', amount: 1200, multiplier: 4.5, currency: 'CHF' },
    ];

    const exported = exportPrivateGrossNetJson(input, true);
    const parsedDirect = importPrivateGrossNetJson(exported);
    expect(parsedDirect.ok).toBe(true);
    if (parsedDirect.ok) {
      expect(parsedDirect.input.chfToEurRate).toBe(1.05);
      expect(parsedDirect.input.positions).toHaveLength(2);
      expect(parsedDirect.input.positions[0].amount).toBe(4000);
      expect(parsedDirect.input.positions[1].multiplier).toBe(4.5);
      expect(parsedDirect.input.positions[1].currency).toBe('CHF');
    }

    const fenced = `\`\`\`json\n${exported}\n\`\`\``;
    const parsedFenced = importPrivateGrossNetJson(fenced);
    expect(parsedFenced.ok).toBe(true);

    const badFx = JSON.stringify({
      kind: 'sharesketch_gross_net_private',
      v: 1,
      localOnly: true,
      input: { ...input, chfToEurRate: 25 },
    });
    expect(importPrivateGrossNetJson(badFx).ok).toBe(false);

    // USD / GBP / CAD / AUD + fxRatesToEur roundtrip and strict rejection
    const fxMulti = {
      ...input,
      country: 'US' as const,
      us: { headOfHousehold: true },
      fr: { childParts: 1 },
      fxRatesToEur: { USD: 0.91, GBP: 1.18, CAD: 0.68, AUD: 0.62 },
      positions: [
        { id: 'pos_1', kind: 'employed' as const, basis: 'gross' as const, amount: 4000, multiplier: 12, currency: 'USD' as const },
        { id: 'pos_2', kind: 'other_net' as const, basis: 'net' as const, amount: 500, multiplier: 12, currency: 'GBP' as const },
        { id: 'pos_3', kind: 'other_net' as const, basis: 'net' as const, amount: 300, multiplier: 12, currency: 'CAD' as const },
        { id: 'pos_4', kind: 'other_net' as const, basis: 'net' as const, amount: 200, multiplier: 12, currency: 'AUD' as const },
      ],
    };
    const parsedMulti = importPrivateGrossNetJson(exportPrivateGrossNetJson(fxMulti, false));
    expect(parsedMulti.ok).toBe(true);
    if (parsedMulti.ok) {
      expect(parsedMulti.input.country).toBe('US');
      expect(parsedMulti.input.us?.headOfHousehold).toBe(true);
      expect(parsedMulti.input.fr?.childParts).toBe(1);
      expect(parsedMulti.input.fxRatesToEur).toEqual({
        USD: 0.91,
        GBP: 1.18,
        CAD: 0.68,
        AUD: 0.62,
      });
      expect(parsedMulti.input.positions[2].currency).toBe('CAD');
      expect(parsedMulti.input.positions[3].currency).toBe('AUD');
    }

    const caRoundtrip = importPrivateGrossNetJson(
      exportPrivateGrossNetJson({ ...input, country: 'CA' }, false),
    );
    expect(caRoundtrip.ok).toBe(true);
    const auRoundtrip = importPrivateGrossNetJson(
      exportPrivateGrossNetJson({ ...input, country: 'AU' }, false),
    );
    expect(auRoundtrip.ok).toBe(true);
    for (const c of ['ES', 'DK', 'SE', 'NO', 'FI', 'BE', 'IT', 'LU', 'LI', 'IE', 'NZ'] as const) {
      expect(
        importPrivateGrossNetJson(exportPrivateGrossNetJson({ ...input, country: c }, false)).ok,
      ).toBe(true);
    }

    const badFxKey = JSON.stringify({
      kind: 'sharesketch_gross_net_private',
      v: 1,
      localOnly: true,
      input: { ...input, fxRatesToEur: { JPY: 0.006 } },
    });
    expect(importPrivateGrossNetJson(badFxKey).ok).toBe(false);

    const badFxValue = JSON.stringify({
      kind: 'sharesketch_gross_net_private',
      v: 1,
      localOnly: true,
      input: { ...input, fxRatesToEur: { USD: 50 } },
    });
    expect(importPrivateGrossNetJson(badFxValue).ok).toBe(false);
  });

  it('strictly rejects unknown PII keys on input and inside positions', () => {
    const input = createDefaultGrossNetInput(SAMPLE_CONTEXT);
    const envelope = JSON.parse(exportPrivateGrossNetJson(input, false)) as {
      kind: string;
      v: number;
      localOnly: boolean;
      input: { positions: Array<Record<string, unknown>> } & Record<string, unknown>;
    };

    for (const forbidden of ['name', 'iban', 'taxId', 'lang', 'region']) {
      const tamperedRoot = {
        ...envelope,
        input: { ...envelope.input, [forbidden]: 'secret' },
      };
      const resRoot = importPrivateGrossNetJson(JSON.stringify(tamperedRoot));
      expect(resRoot.ok).toBe(false);
      if (!resRoot.ok) {
        expect(resRoot.issues.some((i) => i.code === 'unexpected_key')).toBe(true);
      }
    }

    const tamperedPos = {
      ...envelope,
      input: {
        ...envelope.input,
        positions: [{ ...envelope.input.positions[0], employer: 'Acme GmbH' }],
      },
    };
    const resPos = importPrivateGrossNetJson(JSON.stringify(tamperedPos));
    expect(resPos.ok).toBe(false);
    if (!resPos.ok) {
      expect(resPos.issues.some((i) => i.code === 'unexpected_key')).toBe(true);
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
    a.positions[0].amount = 3000;
    const b = createDefaultGrossNetInput({ ...SAMPLE_CONTEXT, parentId: 'parent_b' });
    b.positions[0].amount = 4000;
    const c = createDefaultGrossNetInput({ ...SAMPLE_CONTEXT, parentId: 'parent_c' });
    c.positions[0].amount = 5000;

    await store.save('slot_1', 'parent_a', a);
    await store.save('slot_1', 'parent_b', b);
    await store.save('slot_1', 'parent_c', c);
    await store.save('slot_2', 'parent_a', a);

    expect(await store.listParentIdsForSlot('slot_1')).toEqual([
      'parent_a',
      'parent_b',
      'parent_c',
    ]);

    await store.remapAfterParentRemoval('slot_1', 'parent_b', [
      'parent_a',
      'parent_b',
      'parent_c',
    ]);
    expect(await store.listParentIdsForSlot('slot_1')).toEqual(['parent_a', 'parent_b']);
    expect((await store.load('slot_1', 'parent_a'))?.positions[0].amount).toBe(3000);
    expect((await store.load('slot_1', 'parent_b'))?.positions[0].amount).toBe(5000);

    await store.deleteBySlot('slot_1');
    expect(await store.listParentIdsForSlot('slot_1')).toEqual([]);
    expect(await store.listParentIdsForSlot('slot_2')).toEqual(['parent_a']);

    await store.clear();
    expect(await store.listParentIdsForSlot('slot_2')).toEqual([]);
  });
});
