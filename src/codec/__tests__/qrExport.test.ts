import { describe, expect, it } from 'vitest';
import { createDefaultScenario } from '../../domain/types';
import { generateShareQrSvg } from '../qrExport';
import { encodeShareUrl } from '../shareCodec';

const BASE_URL = 'https://example.github.io/sharesketch/';

describe('qrExport', () => {
  it('generates an SVG QR code using the exact same URL as encodeShareUrl', async () => {
    const payload = createDefaultScenario();
    const expected = encodeShareUrl(payload, BASE_URL);
    expect(expected.ok).toBe(true);
    if (!expected.ok) return;

    const qr = await generateShareQrSvg(payload, BASE_URL);
    expect(qr.ok).toBe(true);
    if (!qr.ok) return;

    expect(qr.url).toBe(expected.url);
    expect(qr.length).toBe(expected.length);
    expect(qr.svg).toContain('<svg');
    expect(qr.svg).toContain('</svg>');
  });

  it('returns too_long with JSON fallback when exceeding maxLength', async () => {
    const payload = createDefaultScenario();
    const qr = await generateShareQrSvg(payload, BASE_URL, 50);
    expect(qr).toMatchObject({
      ok: false,
      reason: 'too_long',
      fallbackToJson: true,
    });
  });
});
