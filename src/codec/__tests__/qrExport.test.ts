import { describe, expect, it } from 'vitest';
import { createDefaultScenario } from '../../domain/types';
import { createDefaultV2Scenario } from '../../domain/v2Types';
import { generateShareQrSvg, generateShareV2QrSvg } from '../qrExport';
import { encodeShareUrl } from '../shareCodec';
import { encodeShareV2Url } from '../v2ShareCodec';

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

  it('generates an SVG QR code for V2 payloads and enforces JSON fallback', async () => {
    const v2 = {
      ...createDefaultV2Scenario(),
      child: { id: 'child_1', careShareA: 0.5, payoutMode: 'direct_to_child' as const },
    };
    const expected = encodeShareV2Url(v2, BASE_URL);
    expect(expected.ok).toBe(true);
    if (!expected.ok) return;

    const qr = await generateShareV2QrSvg(v2, BASE_URL);
    expect(qr.ok).toBe(true);
    if (!qr.ok) return;
    expect(qr.url).toBe(expected.url);
    expect(qr.svg).toContain('<svg');

    const tooLong = await generateShareV2QrSvg(v2, BASE_URL, 50);
    expect(tooLong).toMatchObject({ ok: false, reason: 'too_long', fallbackToJson: true });
  });
});
