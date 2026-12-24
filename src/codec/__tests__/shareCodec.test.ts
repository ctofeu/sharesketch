import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { calculateGenericV1 } from '../../domain/engine';
import { createDefaultScenario, type CountryPeriod, type V1ScenarioPayload } from '../../domain/types';
import {
  decodeShareHash,
  encodeShareHash,
  encodeShareUrl,
  exportScenarioJson,
  fromBase64Url,
  importScenarioJson,
  MAX_SHARE_URL_LENGTH,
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

  it('rejects corrupted share hashes cleanly without throwing', () => {
    expect(decodeShareHash('')).toMatchObject({ ok: false, code: 'missing_param' });
    expect(decodeShareHash('#foo=bar')).toMatchObject({ ok: false, code: 'missing_param' });
    expect(decodeShareHash('#s=plain.abc')).toMatchObject({ ok: false, code: 'unsupported_prefix' });
    expect(decodeShareHash('#s=z.!!!invalid!!!')).toMatchObject({ ok: false, code: 'invalid_base64url' });
    expect(decodeShareHash('#s=z.YWJjZA')).toMatchObject({ ok: false, code: 'inflate_failed' });
  });
});
