import { deflateSync } from 'fflate';
import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { calculateGenericV1 } from '../../domain/engine';
import { createDefaultScenario, type CountryPeriod, type V1ScenarioPayload } from '../../domain/types';
import { generateShareQrSvg } from '../qrExport';
import {
  decodeShareHash,
  encodeShareHash,
  encodeShareUrl,
  exportScenarioJson,
  fromBase64Url,
  importScenarioJson,
  MAX_SHARE_URL_LENGTH,
  toBase64Url,
} from '../shareCodec';

const BASE_URL = 'https://example.github.io/sharesketch/';

describe('shareCodec', () => {
  it('roundtrips payload and calculation result via #s=z.<base64url(deflate-raw(json))>', () => {
    const payload: V1ScenarioPayload = {
      v: 1,
      modelId: 'generic_v1',
      year: 2026,
      child: {
        id: 'child_1',
        ageBracket: '3-9',
        careShareA: 0.57,
        cp: [
          ['AT', '2026-01', '2026-06'],
          ['DE', '2026-07', '2026-12'],
        ],
      },
      parents: {
        a: { netAnnual: 52000, pct: 20 },
        b: { netAnnual: 38000, pct: 18 },
      },
    };

    const encoded = encodeShareUrl(payload, BASE_URL);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    expect(encoded.compactedCp).toBe(false);
    expect(encoded.url.startsWith(`${BASE_URL}#s=z.`)).toBe(true);
    expect(encoded.length).toBe(encoded.url.length);
    expect(encoded.length).toBeLessThanOrEqual(MAX_SHARE_URL_LENGTH);

    // Cross-check deflate-raw wire format using Node zlib
    const token = encoded.hash.replace('#s=z.', '');
    const inflatedJson = inflateRawSync(fromBase64Url(token)).toString('utf8');
    const parsed = JSON.parse(inflatedJson) as Record<string, unknown>;
    expect(parsed.lang).toBeUndefined();
    expect(parsed.region).toBeUndefined();
    expect(parsed.modelId).toBe('generic_v1');

    // Decode back via app decoder and compare both payload and calculation
    const decoded = decodeShareHash(encoded.url);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    expect(decoded.payload).toEqual(payload);
    expect(calculateGenericV1(decoded.payload)).toEqual(calculateGenericV1(payload));
  });

  it('compacts cp when URL exceeds maxLength and falls back to JSON if still too long', () => {
    const manyPeriods: CountryPeriod[] = [];
    for (let i = 0; i < 60; i++) {
      const year = 2000 + Math.floor(i / 6);
      const startMonth = String((i % 6) * 2 + 1).padStart(2, '0');
      const endMonth = String((i % 6) * 2 + 2).padStart(2, '0');
      manyPeriods.push([i % 2 === 0 ? 'AT' : 'DE', `${year}-${startMonth}`, `${year}-${endMonth}`]);
    }

    const payload: V1ScenarioPayload = {
      ...createDefaultScenario(),
      child: {
        id: 'child_1',
        careShareA: 0.5,
        cp: manyPeriods,
      },
    };

    const fullHash = encodeShareHash(payload);
    const tightLimit = Math.min(fullHash.length + BASE_URL.length - 10, 400);
    const compacted = encodeShareUrl(payload, BASE_URL, tightLimit);
    expect(compacted.ok).toBe(true);
    if (compacted.ok) {
      expect(compacted.compactedCp).toBe(true);
      const decoded = decodeShareHash(compacted.hash);
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        expect(decoded.payload.child.cp).toBeUndefined();
      }
    }

    const impossible = encodeShareUrl(payload, BASE_URL, 60);
    expect(impossible).toMatchObject({ ok: false, reason: 'too_long', fallbackToJson: true });
  });

  it('exports clean JSON without lang/region and imports strictly', () => {
    const payload = createDefaultScenario();
    const json = exportScenarioJson(payload);
    const parsed = JSON.parse(json) as Record<string, unknown>;
    expect(parsed.lang).toBeUndefined();
    expect(parsed.region).toBeUndefined();

    const okResult = importScenarioJson(json);
    expect(okResult.ok).toBe(true);
    if (okResult.ok) {
      expect(okResult.payload).toEqual(payload);
    }
  });

  it('rejects malformed or schema-violating JSON cleanly without throwing', () => {
    const invalidCases = [
      '',
      '{not valid json',
      'null',
      '[]',
      JSON.stringify({ ...createDefaultScenario(), v: 2 }),
      JSON.stringify({ ...createDefaultScenario(), modelId: 'at_v1' }),
      JSON.stringify({ ...createDefaultScenario(), lang: 'de' }),
      JSON.stringify({ ...createDefaultScenario(), region: 'AT-9' }),
      JSON.stringify({ ...createDefaultScenario(), fullName: 'Max Mustermann' }),
      JSON.stringify({
        ...createDefaultScenario(),
        child: { id: 'child_1', careShareA: 1.5 },
      }),
      JSON.stringify({
        ...createDefaultScenario(),
        child: { id: 'child_1', careShareA: -0.1 },
      }),
      JSON.stringify({
        ...createDefaultScenario(),
        parents: { a: { netAnnual: -100, pct: 20 }, b: { netAnnual: 1000, pct: 20 } },
      }),
      JSON.stringify({
        ...createDefaultScenario(),
        parents: { a: { netAnnual: 1000, pct: 120 }, b: { netAnnual: 1000, pct: 20 } },
      }),
      JSON.stringify({
        ...createDefaultScenario(),
        child: { id: 'child_1', careShareA: 0.5, c: 'Austria' },
      }),
      JSON.stringify({
        ...createDefaultScenario(),
        child: { id: 'child_1', careShareA: 0.5, cp: [['AT', '2026-10', '2026-02']] },
      }),
      // JSON.stringify turns NaN/Infinity into null -> must also reject
      JSON.stringify({
        ...createDefaultScenario(),
        parents: { a: { netAnnual: Number.NaN, pct: 20 }, b: { netAnnual: 1000, pct: 20 } },
      }),
    ];

    for (const raw of invalidCases) {
      const res = importScenarioJson(raw);
      expect(res.ok).toBe(false);
    }
  });

  it('enforces the default 2500-char URL guard with cp truncation and JSON fallback', async () => {
    // Use 180 distinct ISO-2 codes so deflate-raw cannot easily compress them away
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const distinctPeriods: CountryPeriod[] = [];
    for (let i = 0; i < 180; i++) {
      const code = `${letters[Math.floor(i / 26)]}${letters[i % 26]}`;
      const year = 2000 + Math.floor(i / 12);
      const month = String((i % 12) + 1).padStart(2, '0');
      distinctPeriods.push([code, `${year}-${month}`, `${year}-${month}`]);
    }

    const payload: V1ScenarioPayload = {
      ...createDefaultScenario(),
      child: {
        id: 'child_1',
        careShareA: 0.5,
        cp: distinctPeriods,
      },
    };

    const fullHash = encodeShareHash(payload);
    const padLen = Math.max(0, MAX_SHARE_URL_LENGTH - fullHash.length + 25);
    const baseOverBudget = `https://example.github.io/sharesketch/${'a'.repeat(padLen)}/`;
    expect(baseOverBudget.length + fullHash.length).toBeGreaterThan(MAX_SHARE_URL_LENGTH);

    // Default limit (2500): trims `cp` and fits within 2500 chars
    const compacted = encodeShareUrl(payload, baseOverBudget);
    expect(compacted.ok).toBe(true);
    if (compacted.ok) {
      expect(compacted.compactedCp).toBe(true);
      expect(compacted.length).toBeLessThanOrEqual(MAX_SHARE_URL_LENGTH);
      const decoded = decodeShareHash(compacted.url);
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        expect(decoded.payload.child.cp).toBeUndefined();
      }
    }

    // Even after trimming `cp`, URL exceeds 2500 chars -> JSON fallback for both URL and QR
    const hugeBase = `https://example.github.io/sharesketch/${'b'.repeat(MAX_SHARE_URL_LENGTH)}/`;
    const urlFallback = encodeShareUrl(payload, hugeBase);
    expect(urlFallback).toMatchObject({
      ok: false,
      reason: 'too_long',
      maxLength: MAX_SHARE_URL_LENGTH,
      fallbackToJson: true,
    });

    const qrFallback = await generateShareQrSvg(payload, hugeBase);
    expect(qrFallback).toMatchObject({
      ok: false,
      reason: 'too_long',
      maxLength: MAX_SHARE_URL_LENGTH,
      fallbackToJson: true,
    });
  });

  it('rejects v: 2 payloads strictly on JSON and compressed hash import without throwing', () => {
    const v2Variants = [
      { ...createDefaultScenario(), v: 2 },
      { ...createDefaultScenario(), v: 2, modelId: 'at_stub' },
      { ...createDefaultScenario(), v: 2, region: 'AT-9', lang: 'de' },
    ];

    for (const candidate of v2Variants) {
      const jsonRes = importScenarioJson(JSON.stringify(candidate));
      expect(jsonRes.ok).toBe(false);
      if (!jsonRes.ok) {
        expect(jsonRes.issues.some((i) => i.code === 'invalid_version')).toBe(true);
      }

      const compressed = deflateSync(new TextEncoder().encode(JSON.stringify(candidate)), { level: 9 });
      const hash = `#s=z.${toBase64Url(compressed)}`;
      const hashRes = decodeShareHash(hash);
      expect(hashRes.ok).toBe(false);
      if (!hashRes.ok) {
        expect(hashRes.code).toBe('invalid_payload');
        expect(hashRes.issues?.some((i) => i.code === 'invalid_version')).toBe(true);
      }
    }
  });

  it('rejects corrupted share hashes cleanly without throwing', () => {
    expect(decodeShareHash('')).toMatchObject({ ok: false, code: 'missing_param' });
    expect(decodeShareHash('#foo=bar')).toMatchObject({ ok: false, code: 'missing_param' });
    expect(decodeShareHash('#s=plain.abc')).toMatchObject({ ok: false, code: 'unsupported_prefix' });
    expect(decodeShareHash('#s=z.!!!invalid!!!')).toMatchObject({ ok: false, code: 'invalid_base64url' });
    expect(decodeShareHash('#s=z.YWJjZA')).toMatchObject({ ok: false, code: 'inflate_failed' });
  });
});
