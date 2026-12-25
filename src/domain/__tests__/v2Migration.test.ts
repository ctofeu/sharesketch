import { describe, expect, it } from 'vitest';
import { encodeShareUrl, MAX_SHARE_URL_LENGTH } from '../../codec/shareCodec';
import {
  decodeShareV2Hash,
  encodeShareV2Hash,
  encodeShareV2Url,
  exportScenarioV2Json,
  importScenarioV2Json,
} from '../../codec/v2ShareCodec';
import { createDefaultScenario, type CountryPeriod } from '../types';
import { calculateScenarioV2 } from '../v2Engine';
import { migrateV1ToV2, validateV2ScenarioPayload } from '../v2Migration';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

const BASE_URL = 'https://example.github.io/sharesketch/';

describe('V2 migration, validation & share codec', () => {
  it('migrates V1 payload cleanly and omits default payoutMode and disabled spousal', () => {
    const v1 = createDefaultScenario();
    const v2 = migrateV1ToV2(v1);

    expect(v2.v).toBe(2);
    expect(v2.modelId).toBe('generic_v1');
    expect('payoutMode' in v2.child).toBe(false);
    expect('spousal' in v2).toBe(false);

    const json = exportScenarioV2Json({
      ...v2,
      child: { ...v2.child, payoutMode: 'between_parents' },
      spousal: { enabled: false, mode: 'manual', manualAnnual: 500, manualPayer: 'parent_a' },
    });
    const parsed = JSON.parse(json) as Record<string, unknown>;
    expect((parsed.child as Record<string, unknown>).payoutMode).toBeUndefined();
    expect(parsed.spousal).toBeUndefined();
    expect(parsed.lang).toBeUndefined();
    expect(parsed.region).toBeUndefined();
  });

  it('upgrades valid V1 share hash transparently via decodeShareV2Hash', () => {
    const v1 = createDefaultScenario();
    const v1Url = encodeShareUrl(v1, BASE_URL);
    expect(v1Url.ok).toBe(true);
    if (!v1Url.ok) return;

    const decoded = decodeShareV2Hash(v1Url.url);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    expect(decoded.migratedFromV1).toBe(true);
    expect(decoded.payload.v).toBe(2);
    expect(decoded.payload.year).toBe(v1.year);
    expect(decoded.payload.child.careShareA).toBe(v1.child.careShareA);
  });

  it('roundtrips V2 direct_to_child + spousal payload and calculation via #s=z....', () => {
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_stub',
      child: {
        id: 'child_1',
        ageBracket: '19+',
        careShareA: 0.5,
        payoutMode: 'direct_to_child',
        c: 'AT',
      },
      spousal: {
        enabled: true,
        mode: 'income_diff_pct',
        diffPct: 20,
      },
    };

    const encoded = encodeShareV2Url(payload, BASE_URL);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    expect(encoded.url.startsWith(`${BASE_URL}#s=z.`)).toBe(true);
    const decoded = decodeShareV2Hash(encoded.url);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    expect(decoded.migratedFromV1).toBeUndefined();
    expect(decoded.payload).toEqual(payload);
    expect(calculateScenarioV2(decoded.payload)).toEqual(calculateScenarioV2(payload));
  });

  it('enforces the 2500-char URL guard with cp truncation and JSON fallback on V2 URLs', () => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const distinctPeriods: CountryPeriod[] = [];
    for (let i = 0; i < 180; i++) {
      const code = `${letters[Math.floor(i / 26)]}${letters[i % 26]}`;
      const year = 2000 + Math.floor(i / 12);
      const month = String((i % 12) + 1).padStart(2, '0');
      distinctPeriods.push([code, `${year}-${month}`, `${year}-${month}`]);
    }

    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        careShareA: 0.5,
        payoutMode: 'direct_to_child',
        cp: distinctPeriods,
      },
    };

    const fullHash = encodeShareV2Hash(payload);
    const padLen = Math.max(0, MAX_SHARE_URL_LENGTH - fullHash.length + 25);
    const baseOver = `https://example.github.io/sharesketch/${'a'.repeat(padLen)}/`;

    const compacted = encodeShareV2Url(payload, baseOver);
    expect(compacted.ok).toBe(true);
    if (compacted.ok) {
      expect(compacted.compactedCp).toBe(true);
      const decoded = decodeShareV2Hash(compacted.url);
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        expect(decoded.payload.child.cp).toBeUndefined();
        expect(decoded.payload.child.payoutMode).toBe('direct_to_child');
      }
    }

    const hugeBase = `https://example.github.io/sharesketch/${'b'.repeat(MAX_SHARE_URL_LENGTH)}/`;
    expect(encodeShareV2Url(payload, hugeBase)).toMatchObject({
      ok: false,
      reason: 'too_long',
      maxLength: MAX_SHARE_URL_LENGTH,
      fallbackToJson: true,
    });
  });

  it('rejects invalid V2 payloads including lang, region, unknown models, and bad spousal inputs', () => {
    const base = createDefaultV2Scenario();
    const invalidCases = [
      { ...base, v: 3 },
      { ...base, lang: 'de' },
      { ...base, region: 'AT-9' },
      { ...base, modelId: 'unknown_model' },
      { ...base, child: { ...base.child, payoutMode: 'split_invalid' } },
      { ...base, spousal: { enabled: true, mode: 'manual', manualAnnual: -10, manualPayer: 'parent_a' } },
      { ...base, spousal: { enabled: true, mode: 'manual', manualAnnual: 500, manualPayer: 'child_1' } },
      { ...base, spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 120 } },
    ];

    for (const candidate of invalidCases) {
      expect(validateV2ScenarioPayload(candidate).ok).toBe(false);
      expect(importScenarioV2Json(JSON.stringify(candidate)).ok).toBe(false);
    }
  });

  it('roundtrips multi-child payloads and rejects duplicate IDs or >8 children', () => {
    const multiChild: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      children: [
        {
          id: 'child_2',
          ageBracket: '19+',
          careShareA: 0.5,
          payoutMode: 'direct_to_child',
          pctA: 18,
          pctB: 12,
        },
        {
          id: 'child_3',
          ageBracket: '10-18',
          careShareA: 0.4,
          // between_parents omitted on canonicalize
        },
      ],
    };

    const encoded = encodeShareV2Url(multiChild, BASE_URL);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    const decoded = decodeShareV2Hash(encoded.url);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    expect(decoded.payload).toEqual(multiChild);
    expect(decoded.payload.children?.[1]?.payoutMode).toBeUndefined();

    // Duplicate ID
    const dupId = {
      ...createDefaultV2Scenario(),
      children: [{ id: 'child_1', careShareA: 0.5 }],
    };
    expect(validateV2ScenarioPayload(dupId).ok).toBe(false);

    // >8 total children
    const tooMany = {
      ...createDefaultV2Scenario(),
      children: Array.from({ length: 8 }, (_, i) => ({
        id: `child_${i + 2}`,
        careShareA: 0.5,
      })),
    };
    expect(validateV2ScenarioPayload(tooMany).ok).toBe(false);
  });
});
