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
import {
  MAX_CHILDREN,
  type ChildPayoutMode,
  type ParentPartyId,
  type SpousalSupportInput,
  type SpousalSupportMode,
  type V2ChildEntry,
  type V2ScenarioPayload,
} from './v2Types';

export type V2ValidationResult =
  | { ok: true; payload: V2ScenarioPayload; migratedFromV1?: boolean }
  | { ok: false; issues: ValidationIssue[] };

const ROOT_ALLOWED_KEYS = new Set(['v', 'modelId', 'year', 'child', 'children', 'parents', 'spousal']);
const CHILD_ALLOWED_KEYS = new Set(['id', 'ageBracket', 'careShareA', 'payoutMode', 'c', 'cp']);
const EXTRA_CHILD_ALLOWED_KEYS = new Set([
  'id',
  'ageBracket',
  'careShareA',
  'payoutMode',
  'pctA',
  'pctB',
  'c',
  'cp',
]);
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

function canonicalizeExtraChild(entry: V2ChildEntry): V2ChildEntry {
  const out: V2ChildEntry = {
    id: entry.id,
    careShareA: normalizeZero(entry.careShareA),
  };
  if (entry.ageBracket !== undefined) out.ageBracket = entry.ageBracket;
  if (entry.payoutMode === 'direct_to_child') out.payoutMode = 'direct_to_child';
  if (entry.pctA !== undefined) out.pctA = normalizeZero(entry.pctA);
  if (entry.pctB !== undefined) out.pctB = normalizeZero(entry.pctB);
  if (entry.c !== undefined) out.c = entry.c;
  if (entry.cp !== undefined && entry.cp.length > 0) {
    out.cp = entry.cp.map((p) => [...p] as CountryPeriod);
  }
  return out;
}

/**
 * Produces a compact, canonical V2 payload:
 * - Omits `child.payoutMode` (and extra child `payoutMode`) when undefined or `'between_parents'`.
 * - Omits `children` when empty.
 * - Omits `spousal` completely when disabled.
 * - Drops irrelevant spousal fields for the active mode.
 */
export function canonicalizeV2Payload(payload: V2ScenarioPayload): V2ScenarioPayload {
  const child: V2ScenarioPayload['child'] = {
    id: payload.child.id,
    careShareA: normalizeZero(payload.child.careShareA),
  };
  if (payload.child.ageBracket !== undefined) child.ageBracket = payload.child.ageBracket;
  if (payload.child.payoutMode === 'direct_to_child') child.payoutMode = 'direct_to_child';
  if (payload.child.c !== undefined) child.c = payload.child.c;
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

  if (payload.children && payload.children.length > 0) {
    out.children = payload.children.map(canonicalizeExtraChild);
  }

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

function validateChildEntry(
  input: unknown,
  path: string,
  allowedKeys: ReadonlySet<string>,
  allowPctOverrides: boolean,
  issues: ValidationIssue[],
): V2ChildEntry | undefined {
  if (!isPlainObject(input)) {
    issues.push({ path, code: 'invalid_type', message: `${path} must be an object.` });
    return undefined;
  }

  checkAllowedKeys(input, allowedKeys, path, issues);

  const id = input.id;
  const idOk = typeof id === 'string' && CHILD_ID_RE.test(id);
  if (!idOk) {
    issues.push({
      path: `${path}.id`,
      code: 'invalid_id',
      message: `${path}.id must be a pseudonymized identifier (1-32 chars, a-z, A-Z, 0-9, _, -).`,
    });
  }

  let ageBracket: AgeBracket | undefined;
  if (input.ageBracket !== undefined) {
    if (
      typeof input.ageBracket === 'string' &&
      (AGE_BRACKETS as readonly string[]).includes(input.ageBracket)
    ) {
      ageBracket = input.ageBracket as AgeBracket;
    } else {
      issues.push({
        path: `${path}.ageBracket`,
        code: 'invalid_age_bracket',
        message: `${path}.ageBracket must be one of ${AGE_BRACKETS.join(', ')}.`,
      });
    }
  }

  let payoutMode: ChildPayoutMode | undefined;
  if (input.payoutMode !== undefined) {
    if (
      typeof input.payoutMode === 'string' &&
      PAYOUT_MODES.has(input.payoutMode as ChildPayoutMode)
    ) {
      payoutMode = input.payoutMode as ChildPayoutMode;
    } else {
      issues.push({
        path: `${path}.payoutMode`,
        code: 'invalid_payout_mode',
        message: `${path}.payoutMode must be "between_parents" or "direct_to_child".`,
      });
    }
  }

  const careShareA = input.careShareA;
  const careOk = isFiniteNumber(careShareA) && careShareA >= 0 && careShareA <= 1;
  if (!careOk) {
    issues.push({
      path: `${path}.careShareA`,
      code: 'invalid_number',
      message: `${path}.careShareA must be a finite number between 0 and 1.`,
    });
  }

  let pctA: number | undefined;
  let pctB: number | undefined;
  if (allowPctOverrides) {
    if (input.pctA !== undefined) {
      if (isFiniteNumber(input.pctA) && input.pctA >= 0 && input.pctA <= 100) {
        pctA = normalizeZero(input.pctA);
      } else {
        issues.push({
          path: `${path}.pctA`,
          code: 'invalid_number',
          message: `${path}.pctA must be a finite number between 0 and 100.`,
        });
      }
    }
    if (input.pctB !== undefined) {
      if (isFiniteNumber(input.pctB) && input.pctB >= 0 && input.pctB <= 100) {
        pctB = normalizeZero(input.pctB);
      } else {
        issues.push({
          path: `${path}.pctB`,
          code: 'invalid_number',
          message: `${path}.pctB must be a finite number between 0 and 100.`,
        });
      }
    }
  }

  let c: IsoCountry | undefined;
  if (input.c !== undefined) {
    if (isValidIsoCountry(input.c)) {
      c = input.c;
    } else {
      issues.push({
        path: `${path}.c`,
        code: 'invalid_country',
        message: `${path}.c must be an uppercase ISO-3166-1 alpha-2 code.`,
      });
    }
  }

  let cp: CountryPeriod[] | undefined;
  if (input.cp !== undefined) {
    cp = validateCountryPeriods(input.cp, `${path}.cp`, issues);
  }

  if (!idOk || !careOk) return undefined;

  const validated: V2ChildEntry = {
    id: id as string,
    careShareA: normalizeZero(careShareA as number),
  };
  if (ageBracket !== undefined) validated.ageBracket = ageBracket;
  if (payoutMode !== undefined) validated.payoutMode = payoutMode;
  if (pctA !== undefined) validated.pctA = pctA;
  if (pctB !== undefined) validated.pctB = pctB;
  if (c !== undefined) validated.c = c;
  if (cp !== undefined && cp.length > 0) validated.cp = cp;
  return validated;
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
 * Rejects `lang`, `region`, unknown/PII keys, duplicate child IDs, invalid bounds, and bad spousal settings.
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

  const validatedChild = validateChildEntry(
    input.child,
    'child',
    CHILD_ALLOWED_KEYS,
    false,
    issues,
  );

  const seenIds = new Set<string>();
  if (validatedChild) seenIds.add(validatedChild.id);

  let validatedExtras: V2ChildEntry[] | undefined;
  if (input.children !== undefined) {
    if (!Array.isArray(input.children)) {
      issues.push({ path: 'children', code: 'invalid_type', message: 'children must be an array.' });
    } else if (input.children.length > MAX_CHILDREN - 1) {
      issues.push({
        path: 'children',
        code: 'too_many_children',
        message: `Total children must not exceed ${MAX_CHILDREN}.`,
      });
    } else {
      validatedExtras = [];
      for (let i = 0; i < input.children.length; i++) {
        const entry = validateChildEntry(
          input.children[i],
          `children[${i}]`,
          EXTRA_CHILD_ALLOWED_KEYS,
          true,
          issues,
        );
        if (entry) {
          if (seenIds.has(entry.id)) {
            issues.push({
              path: `children[${i}].id`,
              code: 'duplicate_child_id',
              message: `Duplicate child id "${entry.id}".`,
            });
          } else {
            seenIds.add(entry.id);
            validatedExtras.push(entry);
          }
        }
      }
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
      ...(validatedExtras && validatedExtras.length > 0 ? { children: validatedExtras } : {}),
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
 * Strips `cp` from `child` (and optional `children`) when shrinking a V2 payload to fit URL/QR budgets,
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

  const children = payload.children?.map((entry) => {
    const entryFirst = entry.cp?.[0]?.[0] ?? entry.c;
    const stripped: V2ChildEntry = {
      id: entry.id,
      careShareA: entry.careShareA,
    };
    if (entry.ageBracket !== undefined) stripped.ageBracket = entry.ageBracket;
    if (entry.payoutMode === 'direct_to_child') stripped.payoutMode = 'direct_to_child';
    if (entry.pctA !== undefined) stripped.pctA = entry.pctA;
    if (entry.pctB !== undefined) stripped.pctB = entry.pctB;
    if (entryFirst && isValidIsoCountry(entryFirst) && entryFirst !== defaultCountry.toUpperCase()) {
      stripped.c = entryFirst;
    }
    return stripped;
  });

  return canonicalizeV2Payload({
    v: 2,
    modelId: payload.modelId,
    year: payload.year,
    child,
    ...(children && children.length > 0 ? { children } : {}),
    parents: {
      a: { ...payload.parents.a },
      b: { ...payload.parents.b },
    },
    ...(payload.spousal ? { spousal: { ...payload.spousal } } : {}),
  });
}
