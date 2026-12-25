import QRCode from 'qrcode';
import type { V1ScenarioPayload } from '../domain/types';
import type { V2ScenarioPayload } from '../domain/v2Types';
import { encodeShareUrl, MAX_SHARE_URL_LENGTH } from './shareCodec';
import { encodeShareV2Url } from './v2ShareCodec';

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

async function renderQrSvg(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: 'svg',
    errorCorrectionLevel: 'L',
    margin: 2,
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
}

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

  return {
    ok: true,
    svg: await renderQrSvg(encoded.url),
    url: encoded.url,
    length: encoded.length,
    maxLength: encoded.maxLength,
    compactedCp: encoded.compactedCp,
  };
}

/**
 * Generates an inline-safe SVG QR code for a V2 share URL (`encodeShareV2Url`).
 */
export async function generateShareV2QrSvg(
  payload: V2ScenarioPayload,
  baseUrl: string,
  maxLength: number = MAX_SHARE_URL_LENGTH,
): Promise<QrExportResult> {
  const encoded = encodeShareV2Url(payload, baseUrl, maxLength);
  if (!encoded.ok) {
    return encoded;
  }

  return {
    ok: true,
    svg: await renderQrSvg(encoded.url),
    url: encoded.url,
    length: encoded.length,
    maxLength: encoded.maxLength,
    compactedCp: encoded.compactedCp,
  };
}
