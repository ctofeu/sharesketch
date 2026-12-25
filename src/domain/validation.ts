import { PRIVATE_GROSS_NET_KIND } from './grossNet/types';
import { isValidIsoCountry, isValidYearMonth } from './countryPeriods';
import { AGE_BRACKETS, type AgeBracket, type CountryPeriod, type V1ScenarioPayload } from './types';

export interface ValidationIssue {
  path: string;
  code: string;
  message: string;
}

export type ValidationResult =
  | { ok: true; payload: V1ScenarioPayload }
  | { ok: false; issues: ValidationIssue[] };

const ROOT_ALLOWED_KEYS = new Set(['v', 'modelId', 'year', 'child', 'parents']);
const CHILD_ALLOWED_KEYS = new Set(['id', 'ageBracket', 'careShareA', 'c', 'cp']);
const PARENTS_ALLOWED_KEYS = new Set(['a', 'b']);
const PARENT_ALLOWED_KEYS = new Set(['netAnnual', 'pct']);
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
        message: `Unexpected property "${path}" is not allowed in V1 payload.`,
      });
    }
  }
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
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
    netAnnual: Object.is(input.netAnnual, -0) ? 0 : (input.netAnnual as number),
    pct: Object.is(input.pct, -0) ? 0 : (input.pct as number),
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

/**
 * Strictly validates an unknown value against the V1ScenarioPayload schema.
 * Rejects unknown keys (including `lang` and `region`), non-finite numbers, and invalid bounds.
 */
export function validateV1ScenarioPayload(input: unknown): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isPlainObject(input)) {
    return {
      ok: false,
      issues: [{ path: '', code: 'invalid_type', message: 'Payload must be a JSON object.' }],
    };
  }

  if (input.kind === PRIVATE_GROSS_NET_KIND) {
    return {
      ok: false,
      issues: [
        {
          path: 'kind',
          code: 'private_gross_net_payload',
          message: 'Private parent Gross-to-Net export (localOnly) cannot be imported as a shared scenario.',
        },
      ],
    };
  }

  checkAllowedKeys(input, ROOT_ALLOWED_KEYS, '', issues);

  if (input.v !== 1) {
    issues.push({
      path: 'v',
      code: 'invalid_version',
      message: 'Payload version "v" must be 1.',
    });
  }

  if (input.modelId !== 'generic_v1') {
    issues.push({
      path: 'modelId',
      code: 'invalid_model',
      message: 'Payload "modelId" must be "generic_v1".',
    });
  }

  if (!isFiniteNumber(input.year) || !Number.isInteger(input.year) || input.year < MIN_YEAR || input.year > MAX_YEAR) {
    issues.push({
      path: 'year',
      code: 'invalid_year',
      message: `year must be an integer between ${MIN_YEAR} and ${MAX_YEAR}.`,
    });
  }

  let validatedChild: V1ScenarioPayload['child'] | undefined;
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

    const careShareA = input.child.careShareA;
    const careOk = isFiniteNumber(careShareA) && careShareA >= 0 && careShareA <= 1;
    if (!careOk) {
      issues.push({
        path: 'child.careShareA',
        code: 'invalid_number',
        message: 'child.careShareA must be a finite number between 0 and 1.',
      });
    }

    let c: string | undefined;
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
        careShareA: Object.is(careShareA, -0) ? 0 : (careShareA as number),
      };
      if (ageBracket !== undefined) validatedChild.ageBracket = ageBracket;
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

  if (issues.length > 0 || !validatedChild || !validatedA || !validatedB) {
    return { ok: false, issues };
  }

  return {
    ok: true,
    payload: {
      v: 1,
      modelId: 'generic_v1',
      year: input.year as number,
      child: validatedChild,
      parents: {
        a: validatedA,
        b: validatedB,
      },
    },
  };
}
