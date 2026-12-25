import { isValidIsoCountry, isValidYearMonth } from './countryPeriods';
import { getRulesetAdapter, type RulesetModelId } from './rulesetAdapter';
import {
  AGE_BRACKETS,
  DEFAULT_COUNTRY,
  type AgeBracket,
  type CountryPeriod,
  type IsoCountry,
  type V1ScenarioPayload,
} from './types';
import { validateV1ScenarioPayload, type ValidationIssue } from './validation';
import type {
  ChildPayoutMode,
  ParentPartyId,
  SpousalSupportInput,
  SpousalSupportMode,
  V2ScenarioPayload,
} from './v2Types';

export type V2ValidationResult =
  | { ok: true; payload: V2ScenarioPayload; migratedFromV1?: boolean }
  | { ok: false; issues: ValidationIssue[] };

const ROOT_ALLOWED_KEYS = new Set(['v', 'modelId', 'year', 'child', 'parents', 'spousal']);
const CHILD_ALLOWED_KEYS = new Set(['id', 'ageBracket', 'careShareA', 'payoutMode', 'c', 'cp']);
const PARENTS_ALLOWED_KEYS = new Set(['a', 'b']);
const PARENT_ALLOWED_KEYS = new Set(['netAnnual', 'pct']);
const SPOUSAL_ALLOWED_KEYS = new Set(['enabled', 'mode', 'manualAnnual', 'manualPayer', 'diffPct']);
const PAYOUT_MODES = new Set<ChildPayoutMode>(['between_parents', 'direct_to_child']);
const SPOUSAL_MODES = new Set<SpousalSupportMode>(['manual', 'income_diff_pct']);
const PARENT_PARTIES = new Set<ParentPartyId>(['parent_a', 'parent_b']);
const CHILD_ID_RE = /^[a-zA-Z0-9_-]{1,32}$/;

const MIN_YEAR = 1900;
const MAX_YEAR = 2200;
const MAX_NET_ANNUAL = 1e12;
const MAX_CP_ENTRIES = 200;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function checkAllowedKeys(
  obj: Record<string, unknown>,
  allowed: ReadonlySet<string>,
  prefix: string,
  issues: ValidationIssue[],
): void {
  for (const key of Object.keys(obj)) {
    if (!allowed.has(key)) {
      const path = prefix ? `${prefix}.${key}` : key;
      issues.push({
        path,
        code: 'unexpected_key',
        message: `Unexpected property "${path}" is not allowed in V2 payload.`,
      });
    }
  }
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function normalizeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value;
}

/**
 * Produces a compact, canonical V2 payload:
 * - Omits `child.payoutMode` when undefined or `'between_parents'`.
 * - Omits `spousal` completely when disabled.
 * - Drops irrelevant spousal fields for the active mode.
 */
export function canonicalizeV2Payload(payload: V2ScenarioPayload): V2ScenarioPayload {
  const child: V2ScenarioPayload['child'] = {
    id: payload.child.id,
    careShareA: normalizeZero(payload.child.careShareA),
  };
  if (payload.child.ageBracket !== undefined) {
    child.ageBracket = payload.child.ageBracket;
  }
  if (payload.child.payoutMode === 'direct_to_child') {
    child.payoutMode = 'direct_to_child';
  }
  if (payload.child.c !== undefined) {
    child.c = payload.child.c;
  }
  if (payload.child.cp !== undefined && payload.child.cp.length > 0) {
    child.cp = payload.child.cp.map((entry) => [...entry] as CountryPeriod);
  }

  const out: V2ScenarioPayload = {
    v: 2,
    modelId: payload.modelId,
    year: payload.year,
    child,
    parents: {
      a: {
        netAnnual: normalizeZero(payload.parents.a.netAnnual),
        pct: normalizeZero(payload.parents.a.pct),
      },
      b: {
        netAnnual: normalizeZero(payload.parents.b.netAnnual),
        pct: normalizeZero(payload.parents.b.pct),
      },
    },
  };

  if (payload.spousal?.enabled) {
    if (payload.spousal.mode === 'manual') {
      out.spousal = {
        enabled: true,
        mode: 'manual',
        manualAnnual: normalizeZero(payload.spousal.manualAnnual ?? 0),
        manualPayer: payload.spousal.manualPayer ?? 'parent_a',
      };
    } else {
      out.spousal = {
        enabled: true,
        mode: 'income_diff_pct',
        diffPct: normalizeZero(payload.spousal.diffPct ?? 0),
      };
    }
  }

  return out;
}

/**
 * Pure forward migration from validated V1 payload to compact V2 payload.
 * Maps V1 unambiguously to `payoutMode: 'between_parents'` (omitted) and no `spousal` block.
 */
export function migrateV1ToV2(v1: V1ScenarioPayload): V2ScenarioPayload {
  const validated = validateV1ScenarioPayload(v1);
  if (!validated.ok) {
    throw new Error(`Cannot migrate invalid V1 payload: ${validated.issues.map((i) => i.message).join('; ')}`);
  }

  const src = validated.payload;
  const child: V2ScenarioPayload['child'] = {
    id: src.child.id,
    careShareA: src.child.careShareA,
  };
  if (src.child.ageBracket !== undefined) child.ageBracket = src.child.ageBracket;
  if (src.child.c !== undefined) child.c = src.child.c;
  if (src.child.cp !== undefined) child.cp = src.child.cp;

  return canonicalizeV2Payload({
    v: 2,
    modelId: src.modelId,
    year: src.year,
    child,
    parents: {
      a: { ...src.parents.a },
      b: { ...src.parents.b },
    },
  });
}

function validateParent(
  input: unknown,
  path: string,
  issues: ValidationIssue[],
): { netAnnual: number; pct: number } | undefined {
  if (!isPlainObject(input)) {
    issues.push({ path, code: 'invalid_type', message: `${path} must be an object.` });
    return undefined;
  }

  checkAllowedKeys(input, PARENT_ALLOWED_KEYS, path, issues);

  let valid = true;
  if (!isFiniteNumber(input.netAnnual) || input.netAnnual < 0 || input.netAnnual > MAX_NET_ANNUAL) {
    issues.push({
      path: `${path}.netAnnual`,
      code: 'invalid_number',
      message: `${path}.netAnnual must be a finite number between 0 and ${MAX_NET_ANNUAL}.`,
    });
    valid = false;
  }

  if (!isFiniteNumber(input.pct) || input.pct < 0 || input.pct > 100) {
    issues.push({
      path: `${path}.pct`,
      code: 'invalid_number',
      message: `${path}.pct must be a finite number between 0 and 100.`,
    });
    valid = false;
  }

  if (!valid) return undefined;
  return {
    netAnnual: normalizeZero(input.netAnnual as number),
    pct: normalizeZero(input.pct as number),
  };
}

function validateCountryPeriods(
  input: unknown,
  path: string,
  issues: ValidationIssue[],
): CountryPeriod[] | undefined {
  if (!Array.isArray(input)) {
    issues.push({ path, code: 'invalid_type', message: `${path} must be an array.` });
    return undefined;
  }
  if (input.length > MAX_CP_ENTRIES) {
    issues.push({
      path,
      code: 'too_many_entries',
      message: `${path} must not exceed ${MAX_CP_ENTRIES} entries.`,
    });
    return undefined;
  }

  const out: CountryPeriod[] = [];
  for (let i = 0; i < input.length; i++) {
    const entry = input[i];
    const entryPath = `${path}[${i}]`;
    if (!Array.isArray(entry) || entry.length < 1 || entry.length > 3) {
      issues.push({
        path: entryPath,
        code: 'invalid_period',
        message: `${entryPath} must be a tuple [iso2, fromYYYYMM?, toYYYYMM?].`,
      });
      continue;
    }

    const country = entry[0];
    if (!isValidIsoCountry(country)) {
      issues.push({
        path: `${entryPath}[0]`,
        code: 'invalid_country',
        message: `${entryPath}[0] must be an uppercase ISO-3166-1 alpha-2 code.`,
      });
      continue;
    }

    const fromVal = entry[1];
    const toVal = entry[2];
    let periodValid = true;

    if (fromVal !== undefined && fromVal !== null && !isValidYearMonth(fromVal)) {
      issues.push({
        path: `${entryPath}[1]`,
        code: 'invalid_year_month',
        message: `${entryPath}[1] must match YYYY-MM.`,
      });
      periodValid = false;
    }
    if (toVal !== undefined && toVal !== null && !isValidYearMonth(toVal)) {
      issues.push({
        path: `${entryPath}[2]`,
        code: 'invalid_year_month',
        message: `${entryPath}[2] must match YYYY-MM.`,
      });
      periodValid = false;
    }
    if (
      periodValid &&
      typeof fromVal === 'string' &&
      typeof toVal === 'string' &&
      fromVal > toVal
    ) {
      issues.push({
        path: entryPath,
        code: 'invalid_period_range',
        message: `${entryPath} start month must be <= end month.`,
      });
      periodValid = false;
    }

    if (!periodValid) continue;

    if (typeof fromVal === 'string' && typeof toVal === 'string') {
      out.push([country, fromVal, toVal]);
    } else if (typeof fromVal === 'string') {
      out.push([country, fromVal]);
    } else if (typeof toVal === 'string') {
      out.push([country, undefined, toVal]);
    } else {
      out.push([country]);
    }
  }

  return out;
}

function validateSpousal(
  input: unknown,
  issues: ValidationIssue[],
): SpousalSupportInput | undefined {
  if (!isPlainObject(input)) {
    issues.push({ path: 'spousal', code: 'invalid_type', message: 'spousal must be an object.' });
    return undefined;
  }

  checkAllowedKeys(input, SPOUSAL_ALLOWED_KEYS, 'spousal', issues);

  if (typeof input.enabled !== 'boolean') {
    issues.push({
      path: 'spousal.enabled',
      code: 'invalid_type',
      message: 'spousal.enabled must be a boolean.',
    });
    return undefined;
  }

  if (typeof input.mode !== 'string' || !SPOUSAL_MODES.has(input.mode as SpousalSupportMode)) {
    issues.push({
      path: 'spousal.mode',
      code: 'invalid_spousal_mode',
      message: 'spousal.mode must be "manual" or "income_diff_pct".',
    });
    return undefined;
  }

  const mode = input.mode as SpousalSupportMode;
  if (!input.enabled) {
    return undefined;
  }

  if (mode === 'manual') {
    let ok = true;
    if (
      !isFiniteNumber(input.manualAnnual) ||
      input.manualAnnual < 0 ||
      input.manualAnnual > MAX_NET_ANNUAL
    ) {
      issues.push({
        path: 'spousal.manualAnnual',
        code: 'invalid_number',
        message: `spousal.manualAnnual must be a finite number between 0 and ${MAX_NET_ANNUAL}.`,
      });
      ok = false;
    }
    if (
      typeof input.manualPayer !== 'string' ||
      !PARENT_PARTIES.has(input.manualPayer as ParentPartyId)
    ) {
      issues.push({
        path: 'spousal.manualPayer',
        code: 'invalid_party',
        message: 'spousal.manualPayer must be "parent_a" or "parent_b".',
      });
      ok = false;
    }
    if (!ok) return undefined;
    return {
      enabled: true,
      mode: 'manual',
      manualAnnual: normalizeZero(input.manualAnnual as number),
      manualPayer: input.manualPayer as ParentPartyId,
    };
  }

  if (!isFiniteNumber(input.diffPct) || input.diffPct < 0 || input.diffPct > 100) {
    issues.push({
      path: 'spousal.diffPct',
      code: 'invalid_number',
      message: 'spousal.diffPct must be a finite number between 0 and 100.',
    });
    return undefined;
  }

  return {
    enabled: true,
    mode: 'income_diff_pct',
    diffPct: normalizeZero(input.diffPct as number),
  };
}

/**
 * Strictly validates an unknown value against the V2ScenarioPayload schema.
 * Rejects `lang`, `region`, unknown/PII keys, invalid bounds, and malformed spousal settings.
 */
export function validateV2ScenarioPayload(input: unknown): V2ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isPlainObject(input)) {
    return {
      ok: false,
      issues: [{ path: '', code: 'invalid_type', message: 'Payload must be a JSON object.' }],
    };
  }

  checkAllowedKeys(input, ROOT_ALLOWED_KEYS, '', issues);

  if (input.v !== 2) {
    issues.push({
      path: 'v',
      code: 'invalid_version',
      message: 'Payload version "v" must be 2.',
    });
  }

  const adapter = typeof input.modelId === 'string' ? getRulesetAdapter(input.modelId) : undefined;
  if (!adapter) {
    issues.push({
      path: 'modelId',
      code: 'invalid_model',
      message: 'Payload "modelId" must match a registered RulesetAdapter.',
    });
  }

  if (
    !isFiniteNumber(input.year) ||
    !Number.isInteger(input.year) ||
    input.year < MIN_YEAR ||
    input.year > MAX_YEAR
  ) {
    issues.push({
      path: 'year',
      code: 'invalid_year',
      message: `year must be an integer between ${MIN_YEAR} and ${MAX_YEAR}.`,
    });
  }

  let validatedChild: V2ScenarioPayload['child'] | undefined;
  if (!isPlainObject(input.child)) {
    issues.push({ path: 'child', code: 'invalid_type', message: 'child must be an object.' });
  } else {
    checkAllowedKeys(input.child, CHILD_ALLOWED_KEYS, 'child', issues);

    const id = input.child.id;
    const idOk = typeof id === 'string' && CHILD_ID_RE.test(id);
    if (!idOk) {
      issues.push({
        path: 'child.id',
        code: 'invalid_id',
        message: 'child.id must be a pseudonymized identifier (1-32 chars, a-z, A-Z, 0-9, _, -).',
      });
    }

    let ageBracket: AgeBracket | undefined;
    if (input.child.ageBracket !== undefined) {
      if (
        typeof input.child.ageBracket === 'string' &&
        (AGE_BRACKETS as readonly string[]).includes(input.child.ageBracket)
      ) {
        ageBracket = input.child.ageBracket as AgeBracket;
      } else {
        issues.push({
          path: 'child.ageBracket',
          code: 'invalid_age_bracket',
          message: `child.ageBracket must be one of ${AGE_BRACKETS.join(', ')}.`,
        });
      }
    }

    let payoutMode: ChildPayoutMode | undefined;
    if (input.child.payoutMode !== undefined) {
      if (
        typeof input.child.payoutMode === 'string' &&
        PAYOUT_MODES.has(input.child.payoutMode as ChildPayoutMode)
      ) {
        payoutMode = input.child.payoutMode as ChildPayoutMode;
      } else {
        issues.push({
          path: 'child.payoutMode',
          code: 'invalid_payout_mode',
          message: 'child.payoutMode must be "between_parents" or "direct_to_child".',
        });
      }
    }

    const careShareA = input.child.careShareA;
    const careOk = isFiniteNumber(careShareA) && careShareA >= 0 && careShareA <= 1;
    if (!careOk) {
      issues.push({
        path: 'child.careShareA',
        code: 'invalid_number',
        message: 'child.careShareA must be a finite number between 0 and 1.',
      });
    }

    let c: IsoCountry | undefined;
    if (input.child.c !== undefined) {
      if (isValidIsoCountry(input.child.c)) {
        c = input.child.c;
      } else {
        issues.push({
          path: 'child.c',
          code: 'invalid_country',
          message: 'child.c must be an uppercase ISO-3166-1 alpha-2 code.',
        });
      }
    }

    let cp: CountryPeriod[] | undefined;
    if (input.child.cp !== undefined) {
      cp = validateCountryPeriods(input.child.cp, 'child.cp', issues);
    }

    if (idOk && careOk) {
      validatedChild = {
        id: id as string,
        careShareA: normalizeZero(careShareA as number),
      };
      if (ageBracket !== undefined) validatedChild.ageBracket = ageBracket;
      if (payoutMode !== undefined) validatedChild.payoutMode = payoutMode;
      if (c !== undefined) validatedChild.c = c;
      if (cp !== undefined && cp.length > 0) validatedChild.cp = cp;
    }
  }

  let validatedA: { netAnnual: number; pct: number } | undefined;
  let validatedB: { netAnnual: number; pct: number } | undefined;
  if (!isPlainObject(input.parents)) {
    issues.push({ path: 'parents', code: 'invalid_type', message: 'parents must be an object.' });
  } else {
    checkAllowedKeys(input.parents, PARENTS_ALLOWED_KEYS, 'parents', issues);
    validatedA = validateParent(input.parents.a, 'parents.a', issues);
    validatedB = validateParent(input.parents.b, 'parents.b', issues);
  }

  let validatedSpousal: SpousalSupportInput | undefined;
  if (input.spousal !== undefined) {
    validatedSpousal = validateSpousal(input.spousal, issues);
  }

  if (issues.length > 0 || !adapter || !validatedChild || !validatedA || !validatedB) {
    return { ok: false, issues };
  }

  return {
    ok: true,
    payload: canonicalizeV2Payload({
      v: 2,
      modelId: input.modelId as RulesetModelId,
      year: input.year as number,
      child: validatedChild,
      parents: {
        a: validatedA,
        b: validatedB,
      },
      ...(validatedSpousal ? { spousal: validatedSpousal } : {}),
    }),
  };
}

/**
 * Accepts either a valid V1 payload (upgrading it via `migrateV1ToV2`) or a valid V2 payload.
 * Strictly rejects any other version or invalid schema without throwing.
 */
export function validateAndUpgradeScenarioPayload(input: unknown): V2ValidationResult {
  if (!isPlainObject(input)) {
    return {
      ok: false,
      issues: [{ path: '', code: 'invalid_type', message: 'Payload must be a JSON object.' }],
    };
  }

  if (input.v === 1) {
    const v1 = validateV1ScenarioPayload(input);
    if (!v1.ok) return v1;
    return { ok: true, payload: migrateV1ToV2(v1.payload), migratedFromV1: true };
  }

  if (input.v === 2) {
    return validateV2ScenarioPayload(input);
  }

  return {
    ok: false,
    issues: [{ path: 'v', code: 'invalid_version', message: 'Payload version "v" must be 1 or 2.' }],
  };
}

/**
 * Strips `cp` when shrinking a V2 payload to fit URL/QR budgets,
 * keeping `c` only when the first period's country differs from defaultCountry.
 */
export function stripV2CountryPeriodsForBudget(
  payload: V2ScenarioPayload,
  defaultCountry: IsoCountry = DEFAULT_COUNTRY,
): V2ScenarioPayload {
  const firstCountry = payload.child.cp?.[0]?.[0] ?? payload.child.c;
  const child: V2ScenarioPayload['child'] = {
    id: payload.child.id,
    careShareA: payload.child.careShareA,
  };
  if (payload.child.ageBracket !== undefined) child.ageBracket = payload.child.ageBracket;
  if (payload.child.payoutMode === 'direct_to_child') child.payoutMode = 'direct_to_child';
  if (firstCountry && isValidIsoCountry(firstCountry) && firstCountry !== defaultCountry.toUpperCase()) {
    child.c = firstCountry;
  }

  return canonicalizeV2Payload({
    v: 2,
    modelId: payload.modelId,
    year: payload.year,
    child,
    parents: {
      a: { ...payload.parents.a },
      b: { ...payload.parents.b },
    },
    ...(payload.spousal ? { spousal: { ...payload.spousal } } : {}),
  });
}
