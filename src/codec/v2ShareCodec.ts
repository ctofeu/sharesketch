import { deflateSync, inflateSync } from 'fflate';
import type { ValidationIssue } from '../domain/validation';
import {
  stripV2CountryPeriodsForBudget,
  validateAndUpgradeScenarioPayload,
  validateV2ScenarioPayload,
  type V2ValidationResult,
} from '../domain/v2Migration';
import type { V2ScenarioPayload } from '../domain/v2Types';
import {
  CODEC_PREFIX,
  fromBase64Url,
  MAX_DECOMPRESSED_BYTES,
  MAX_SHARE_URL_LENGTH,
  SHARE_PARAM,
  toBase64Url,
  type DecodeShareHashErrorCode,
  type EncodeShareUrlResult,
} from './shareCodec';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

/**
 * Exports a strictly validated, canonical V2 JSON string
 * (default `payoutMode` and disabled `spousal` omitted; no `lang` or `region`).
 */
export function exportScenarioV2Json(payload: V2ScenarioPayload, pretty = true): string {
  const validated = validateV2ScenarioPayload(payload);
  if (!validated.ok) {
    throw new Error(`Cannot export invalid V2 scenario: ${validated.issues.map((i) => i.message).join('; ')}`);
  }
  return JSON.stringify(validated.payload, null, pretty ? 2 : 0);
}

/**
 * Parses and validates raw JSON as V2, transparently migrating valid V1 payloads to V2.
 * Never throws on malformed input.
 */
export function importScenarioV2Json(raw: string): V2ValidationResult {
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

  return validateAndUpgradeScenarioPayload(parsed);
}

/**
 * Encodes a validated V2 scenario payload as `#s=z.<base64url(deflate-raw(json))>`.
 */
export function encodeShareV2Hash(payload: V2ScenarioPayload): string {
  const json = exportScenarioV2Json(payload, false);
  const compressed = deflateSync(textEncoder.encode(json), { level: 9 });
  return `#${SHARE_PARAM}=${CODEC_PREFIX}${toBase64Url(compressed)}`;
}

/**
 * Builds a shareable V2 URL enforcing `maxLength` (default 2500).
 * Trims `cp` first if over budget; returns JSON fallback if still too long.
 */
export function encodeShareV2Url(
  payload: V2ScenarioPayload,
  baseUrl: string,
  maxLength: number = MAX_SHARE_URL_LENGTH,
): EncodeShareUrlResult {
  const hashIndex = baseUrl.indexOf('#');
  const cleanBase = hashIndex >= 0 ? baseUrl.slice(0, hashIndex) : baseUrl;

  const fullHash = encodeShareV2Hash(payload);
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
    const compactedPayload = stripV2CountryPeriodsForBudget(payload);
    const compactedHash = encodeShareV2Hash(compactedPayload);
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

export type DecodeShareV2HashResult =
  | { ok: true; payload: V2ScenarioPayload; migratedFromV1?: boolean }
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
 * Decodes `#s=z.<base64url(deflate-raw(json))>` as V2, transparently upgrading valid V1 hashes.
 * Never throws on malformed input.
 */
export function decodeShareV2Hash(hashOrUrl: string): DecodeShareV2HashResult {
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

  const validated = importScenarioV2Json(jsonText);
  if (!validated.ok) {
    return {
      ok: false,
      code: 'invalid_payload',
      message: validated.issues.map((i) => i.message).join('; '),
      issues: validated.issues,
    };
  }

  return {
    ok: true,
    payload: validated.payload,
    ...(validated.migratedFromV1 ? { migratedFromV1: true } : {}),
  };
}
