import { deflateSync, inflateSync } from 'fflate';
import { stripCountryPeriodsForBudget } from '../domain/countryPeriods';
import type { V1ScenarioPayload } from '../domain/types';
import { validateV1ScenarioPayload, type ValidationIssue, type ValidationResult } from '../domain/validation';

export const MAX_SHARE_URL_LENGTH = 2500;
export const MAX_DECOMPRESSED_BYTES = 65536;
export const SHARE_PARAM = 's';
export const CODEC_PREFIX = 'z.';

const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

export function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(input: string): Uint8Array {
  if (!input || !BASE64URL_RE.test(input)) {
    throw new Error('Invalid base64url characters.');
  }
  const rem = input.length % 4;
  if (rem === 1) {
    throw new Error('Invalid base64url length.');
  }
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + (rem === 0 ? '' : '='.repeat(4 - rem));
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Exports a strictly validated, canonical V1 JSON string (never containing `lang` or `region`).
 */
export function exportScenarioJson(payload: V1ScenarioPayload, pretty = true): string {
  const validated = validateV1ScenarioPayload(payload);
  if (!validated.ok) {
    throw new Error(`Cannot export invalid scenario: ${validated.issues.map((i) => i.message).join('; ')}`);
  }
  return JSON.stringify(validated.payload, null, pretty ? 2 : 0);
}

/**
 * Parses and strictly validates a raw JSON string into a V1ScenarioPayload without throwing.
 */
export function importScenarioJson(raw: string): ValidationResult {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return {
      ok: false,
      issues: [{ path: '', code: 'empty_input', message: 'JSON input is empty.' }],
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      issues: [{ path: '', code: 'invalid_json', message: 'Input is not valid JSON.' }],
    };
  }

  return validateV1ScenarioPayload(parsed);
}

/**
 * Encodes a validated V1 scenario payload as `#s=z.<base64url(deflate-raw(json))>`.
 */
export function encodeShareHash(payload: V1ScenarioPayload): string {
  const json = exportScenarioJson(payload, false);
  const compressed = deflateSync(textEncoder.encode(json), { level: 9 });
  return `#${SHARE_PARAM}=${CODEC_PREFIX}${toBase64Url(compressed)}`;
}

export type EncodeShareUrlResult =
  | {
      ok: true;
      url: string;
      hash: string;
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
 * Builds a shareable URL with `#s=z.<base64url(deflate-raw(json))>` and enforces `maxLength`.
 * If the URL exceeds the budget and `child.cp` is present, strips `cp` and retries once.
 */
export function encodeShareUrl(
  payload: V1ScenarioPayload,
  baseUrl: string,
  maxLength: number = MAX_SHARE_URL_LENGTH,
): EncodeShareUrlResult {
  const hashIndex = baseUrl.indexOf('#');
  const cleanBase = hashIndex >= 0 ? baseUrl.slice(0, hashIndex) : baseUrl;

  const fullHash = encodeShareHash(payload);
  const fullUrl = `${cleanBase}${fullHash}`;
  if (fullUrl.length <= maxLength) {
    return {
      ok: true,
      url: fullUrl,
      hash: fullHash,
      length: fullUrl.length,
      maxLength,
      compactedCp: false,
    };
  }

  if (payload.child.cp && payload.child.cp.length > 0) {
    const compactedPayload = stripCountryPeriodsForBudget(payload);
    const compactedHash = encodeShareHash(compactedPayload);
    const compactedUrl = `${cleanBase}${compactedHash}`;
    if (compactedUrl.length <= maxLength) {
      return {
        ok: true,
        url: compactedUrl,
        hash: compactedHash,
        length: compactedUrl.length,
        maxLength,
        compactedCp: true,
      };
    }
    return {
      ok: false,
      reason: 'too_long',
      length: compactedUrl.length,
      maxLength,
      fallbackToJson: true,
    };
  }

  return {
    ok: false,
    reason: 'too_long',
    length: fullUrl.length,
    maxLength,
    fallbackToJson: true,
  };
}

export type DecodeShareHashErrorCode =
  | 'missing_param'
  | 'unsupported_prefix'
  | 'invalid_base64url'
  | 'inflate_failed'
  | 'decompressed_too_large'
  | 'invalid_utf8'
  | 'invalid_payload';

export type DecodeShareHashResult =
  | { ok: true; payload: V1ScenarioPayload }
  | { ok: false; code: DecodeShareHashErrorCode; message: string; issues?: ValidationIssue[] };

function extractShareToken(hashOrUrl: string): string | null {
  if (typeof hashOrUrl !== 'string' || hashOrUrl.length === 0) return null;
  const hashIndex = hashOrUrl.indexOf('#');
  const fragment = hashIndex >= 0 ? hashOrUrl.slice(hashIndex + 1) : hashOrUrl;
  if (!fragment) return null;

  const params = new URLSearchParams(fragment);
  const value = params.get(SHARE_PARAM);
  return value && value.length > 0 ? value : null;
}

/**
 * Decodes and strictly validates `#s=z.<base64url(deflate-raw(json))>` from a hash or full URL.
 * Never throws on malformed input.
 */
export function decodeShareHash(hashOrUrl: string): DecodeShareHashResult {
  const token = extractShareToken(hashOrUrl);
  if (!token) {
    return { ok: false, code: 'missing_param', message: 'Share parameter "s" is missing.' };
  }

  if (!token.startsWith(CODEC_PREFIX)) {
    return { ok: false, code: 'unsupported_prefix', message: 'Share payload must start with "z.".' };
  }

  const encoded = token.slice(CODEC_PREFIX.length);
  if (encoded.length > MAX_SHARE_URL_LENGTH * 2) {
    return { ok: false, code: 'invalid_base64url', message: 'Share token exceeds maximum allowed size.' };
  }

  let compressed: Uint8Array;
  try {
    compressed = fromBase64Url(encoded);
  } catch {
    return { ok: false, code: 'invalid_base64url', message: 'Share token is not valid base64url.' };
  }

  let decompressed: Uint8Array;
  try {
    decompressed = inflateSync(compressed, { out: undefined });
  } catch {
    return { ok: false, code: 'inflate_failed', message: 'Share payload could not be decompressed.' };
  }

  if (decompressed.byteLength > MAX_DECOMPRESSED_BYTES) {
    return { ok: false, code: 'decompressed_too_large', message: 'Decompressed share payload exceeds size limit.' };
  }

  let jsonText: string;
  try {
    jsonText = textDecoder.decode(decompressed);
  } catch {
    return { ok: false, code: 'invalid_utf8', message: 'Decompressed share payload is not valid UTF-8.' };
  }

  const validated = importScenarioJson(jsonText);
  if (!validated.ok) {
    return {
      ok: false,
      code: 'invalid_payload',
      message: validated.issues.map((i) => i.message).join('; '),
      issues: validated.issues,
    };
  }

  return { ok: true, payload: validated.payload };
}
