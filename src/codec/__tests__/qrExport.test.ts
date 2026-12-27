import { describe, expect, it } from 'vitest';
import { createDefaultV2Scenario } from '../../domain/v2Types';
import { generateShareV2QrSvg } from '../qrExport';
import { decodeShareV2Hash, encodeShareV2Url } from '../v2ShareCodec';

const BASE_URL = 'https://example.github.io/sharesketch/';

describe('generateShareV2QrSvg', () => {
  it('generates an inline SVG QR code matching encodeShareV2Url', async () => {
    const payload = {
      ...createDefaultV2Scenario(),
      year: 2026,
      child: { id: 'child_1', ageBracket: '3-9' as const, careShareA: 0.4, c: 'AT' },
      parents: {
        a: { netAnnual: 50000, pct: 20 },
        b: { netAnnual: 30000, pct: 20 },
      },
    };
    const urlRes = encodeShareV2Url(payload, BASE_URL);
    expect(urlRes.ok).toBe(true);
    if (!urlRes.ok) return;

    const qrRes = await generateShareV2QrSvg(payload, BASE_URL);
    expect(qrRes.ok).toBe(true);
    if (!qrRes.ok) return;

    expect(qrRes.url).toBe(urlRes.url);
    expect(qrRes.svg).toContain('<svg');
    const decoded = decodeShareV2Hash(qrRes.url);
    expect(decoded.ok).toBe(true);
  });

  it('returns too_long fallback when payload exceeds budget', async () => {
    const qrRes = await generateShareV2QrSvg(createDefaultV2Scenario(), BASE_URL, 60);
    expect(qrRes.ok).toBe(false);
    if (!qrRes.ok) {
      expect(qrRes.reason).toBe('too_long');
      expect(qrRes.fallbackToJson).toBe(true);
    }
  });
});
