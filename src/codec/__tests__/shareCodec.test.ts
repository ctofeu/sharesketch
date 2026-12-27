import { deflateSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { createDefaultV2Scenario } from '../../domain/v2Types';
import {
  decodeShareV2Hash,
  encodeShareV2Hash,
  encodeShareV2Url,
  exportScenarioV2Json,
  fromBase64Url,
  importScenarioV2Json,
  MAX_SHARE_URL_LENGTH,
  toBase64Url,
} from '../v2ShareCodec';

const BASE_URL = 'https://example.github.io/sharesketch/';

describe('v2ShareCodec (pure V2 JSON & URL hash)', () => {
  it('roundtrips base64url bytes without padding', () => {
    const raw = new Uint8Array([0, 1, 2, 253, 254, 255, 42, 99]);
    const encoded = toBase64Url(raw);
    expect(encoded).not.toMatch(/[+/=]/);
    expect(fromBase64Url(encoded)).toEqual(raw);
  });

  it('roundtrips V2 JSON & compressed hash cleanly with zero lang/region leaks', () => {
    const payload = {
      ...createDefaultV2Scenario(),
      year: 2026,
      child: { id: 'child_1', ageBracket: '3-9' as const, careShareA: 0.4, c: 'DE' },
      parents: {
        a: { netAnnual: 50000, pct: 20 },
        b: { netAnnual: 30000, pct: 20 },
      },
    };
    const json = exportScenarioV2Json(payload);
    expect(json).not.toContain('"lang"');
    expect(json).not.toContain('"region"');

    const imported = importScenarioV2Json(json);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.payload).toEqual(payload);
    }

    const encoded = encodeShareV2Url(payload, BASE_URL);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;
    expect(encoded.url.length).toBeLessThanOrEqual(MAX_SHARE_URL_LENGTH);
    const decoded = decodeShareV2Hash(encoded.hash);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.payload).toEqual(payload);
    }
  });

  it('strictly rejects v: 1 payloads, lang, region, and malformed hashes', () => {
    const v1Like = { ...createDefaultV2Scenario(), v: 1 };
    const resV1 = importScenarioV2Json(JSON.stringify(v1Like));
    expect(resV1.ok).toBe(false);
    if (!resV1.ok) {
      expect(resV1.issues.some((i) => i.code === 'invalid_version')).toBe(true);
    }

    const withLeak = { ...createDefaultV2Scenario(), lang: 'de', region: 'AT-9' };
    const resLeak = importScenarioV2Json(JSON.stringify(withLeak));
    expect(resLeak.ok).toBe(false);

    const badHash = `#s=z.${toBase64Url(deflateSync(new TextEncoder().encode(JSON.stringify(v1Like))))}`;
    expect(decodeShareV2Hash(badHash).ok).toBe(false);
    expect(decodeShareV2Hash('#s=plain').ok).toBe(false);
    expect(decodeShareV2Hash('#other=1').ok).toBe(false);
  });

  it('compacts cp when URL exceeds tight budget and falls back to JSON if still too long', () => {
    const payload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        careShareA: 0.5,
        cp: Array.from({ length: 12 }, (_, idx) => [
          idx % 2 === 0 ? 'AT' : 'DE',
          `2026-${String(idx + 1).padStart(2, '0')}`,
          `2026-${String(idx + 1).padStart(2, '0')}`,
        ] as [string, string, string]),
      },
    };
    const full = encodeShareV2Hash(payload);
    const tightBudget = BASE_URL.length + full.length - 5;
    const compacted = encodeShareV2Url(payload, BASE_URL, tightBudget);
    expect(compacted.ok).toBe(true);
    if (compacted.ok) {
      expect(compacted.compactedCp).toBe(true);
    }
    const tooSmall = encodeShareV2Url(payload, BASE_URL, 100);
    expect(tooSmall.ok).toBe(false);
    if (!tooSmall.ok) {
      expect(tooSmall.reason).toBe('too_long');
      expect(tooSmall.fallbackToJson).toBe(true);
    }
  });
});
