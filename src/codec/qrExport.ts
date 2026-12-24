import QRCode from 'qrcode';
import type { V1ScenarioPayload } from '../domain/types';
import { encodeShareUrl, MAX_SHARE_URL_LENGTH } from './shareCodec';

export type QrExportResult =
  | {
      ok: true;
      svg: string;
      url: string;
      length: number;
      maxLength: number;
      compactedCp: boolean;
    }
  | {
      ok: false;
      reason: 'too_long';
      length: number;
      maxLength: number;
      fallbackToJson: true;
    };

/**
 * Generates an inline-safe SVG QR code for the exact same URL produced by `encodeShareUrl`,
 * using `errorCorrectionLevel: "L"` per SPECS.md Section 5.
 */
export async function generateShareQrSvg(
  payload: V1ScenarioPayload,
  baseUrl: string,
  maxLength: number = MAX_SHARE_URL_LENGTH,
): Promise<QrExportResult> {
  const encoded = encodeShareUrl(payload, baseUrl, maxLength);
  if (!encoded.ok) {
    return encoded;
  }

  const svg = await QRCode.toString(encoded.url, {
    type: 'svg',
    errorCorrectionLevel: 'L',
    margin: 2,
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });

  return {
    ok: true,
    svg,
    url: encoded.url,
    length: encoded.length,
    maxLength: encoded.maxLength,
    compactedCp: encoded.compactedCp,
  };
}
