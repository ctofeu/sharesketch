import { PRIVATE_GROSS_NET_KIND } from './grossNet/types';
import { parseBirthDate } from './birthDate';
import { isValidIsoCountry, isValidYearMonth } from './countryPeriods';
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
  KNOWN_RULESET_MODEL_IDS,
  MAX_CHILDREN,
  MAX_PARENTS,
  MAX_SPOUSALS,
  type BenefitRecipient,
  type ChildPayoutMode,
  type CurrencyCode,
  type EmploymentStatus,
  type RulesetModelId,
  type SpousalSupportInput,
  type SpousalSupportMode,
  type V2ChildEntry,
  type V2ExtraParent,
  type V2ParentInput,
  type V2ScenarioPayload,
} from './v2Types';

export type V2ValidationResult =
  | { ok: true; payload: V2ScenarioPayload; migratedFromV1?: boolean }
  | { ok: false; issues: ValidationIssue[] };

const ROOT_ALLOWED_KEYS = new Set([
  'v',
  'modelId',
  'year',
  'currency',
  'childBenefitsPoolMode',
  'child',
  'children',
  'parents',
  'extraParents',
  'spousal',
  'extraSpousals',
]);
const CHILD_ALLOWED_KEYS = new Set([
  'id',
  'ageBracket',
  'birth',
  'careShareA',
  'payoutMode',
  'parentShares',
  'parentPcts',
  'ownIncomeAnnual',
  'childcareCostAnnual',
  'specialNeedsAnnual',
  'benefitRecipient',
  'taxCreditRecipient',
  'c',
  'cp',
]);
const EXTRA_CHILD_ALLOWED_KEYS = new Set([
  'id',
  'ageBracket',
  'birth',
  'careShareA',
  'payoutMode',
  'pctA',
  'pctB',
  'parentShares',
  'parentPcts',
  'ownIncomeAnnual',
  'childcareCostAnnual',
  'specialNeedsAnnual',
  'benefitRecipient',
  'taxCreditRecipient',
  'c',
  'cp',
]);
const PARENTS_ALLOWED_KEYS = new Set(['a', 'b']);
const PARENT_ALLOWED_KEYS = new Set([
  'netAnnual',
  'pct',
  'employmentStatus',
  'livingCostAnnual',
  'otherChildObligations',
]);
const EXTRA_PARENT_ALLOWED_KEYS = new Set([
  'id',
  'netAnnual',
  'pct',
  'employmentStatus',
  'livingCostAnnual',
  'otherChildObligations',
]);
const CURRENCIES = new Set<CurrencyCode>([
  'EUR',
  'CHF',
  'GBP',
  'USD',
  'CAD',
  'AUD',
  'NZD',
  'DKK',
  'SEK',
  'NOK',
  'ISK',
  'BAM',
  'RSD',
  'PLN',
  'CZK',
  'HUF',
  'RON',
]);
const EMPLOYMENT_STATUSES = new Set<EmploymentStatus>(['employed', 'not_employed']);
const SPOUSAL_ALLOWED_KEYS = new Set(['enabled', 'mode', 'parentIds', 'manualAnnual', 'manualPayer', 'diffPct']);
const PAYOUT_MODES = new Set<ChildPayoutMode>(['between_parents', 'direct_to_child']);
const SPOUSAL_MODES = new Set<SpousalSupportMode>(['manual', 'income_diff_pct']);
const ID_RE = /^[a-zA-Z0-9_-]{1,32}$/;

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

function isStandardTwoParentShares(shares: Record<string, number> | undefined): boolean {
  if (!shares) return true;
  const keys = Object.keys(shares);
  return keys.length === 2 && keys.includes('parent_a') && keys.includes('parent_b');
}

function canonicalizeChildBase<T extends V2ChildEntry>(entry: T): T {
  const out: V2ChildEntry = {
    id: entry.id,
    careShareA:
      entry.parentShares &&
      entry.parentShares.parent_a !== undefined &&
      Object.keys(entry.parentShares).length === 2 &&
      'parent_b' in entry.parentShares
        ? normalizeZero(entry.parentShares.parent_a)
        : normalizeZero(entry.careShareA),
  };
  if (entry.ageBracket !== undefined) out.ageBracket = entry.ageBracket;
  if (entry.birth !== undefined) out.birth = entry.birth;
  if (entry.payoutMode === 'direct_to_child') out.payoutMode = 'direct_to_child';
  if (entry.pctA !== undefined) out.pctA = normalizeZero(entry.pctA);
  if (entry.pctB !== undefined) out.pctB = normalizeZero(entry.pctB);

  if (entry.parentShares && !isStandardTwoParentShares(entry.parentShares)) {
    const cleanShares: Record<string, number> = {};
    for (const [pid, share] of Object.entries(entry.parentShares)) {
      cleanShares[pid] = normalizeZero(share);
    }
    out.parentShares = cleanShares;
  }

  if (entry.parentPcts && Object.keys(entry.parentPcts).length > 0) {
    const cleanPcts: Record<string, number> = {};
    for (const [pid, pct] of Object.entries(entry.parentPcts)) {
      cleanPcts[pid] = normalizeZero(pct);
    }
    out.parentPcts = cleanPcts;
  }

  if (entry.ownIncomeAnnual !== undefined && entry.ownIncomeAnnual > 0) {
    out.ownIncomeAnnual = normalizeZero(entry.ownIncomeAnnual);
  }
  if (entry.childcareCostAnnual !== undefined && entry.childcareCostAnnual > 0) {
    out.childcareCostAnnual = normalizeZero(entry.childcareCostAnnual);
  }
  if (entry.specialNeedsAnnual !== undefined && entry.specialNeedsAnnual > 0) {
    out.specialNeedsAnnual = normalizeZero(entry.specialNeedsAnnual);
  }
  if (entry.benefitRecipient !== undefined) {
    out.benefitRecipient = entry.benefitRecipient;
  }
  if (entry.taxCreditRecipient !== undefined && entry.taxCreditRecipient !== 'split') {
    out.taxCreditRecipient = entry.taxCreditRecipient;
  }

  if (entry.c !== undefined) out.c = entry.c;
  if (entry.cp !== undefined && entry.cp.length > 0) {
    out.cp = entry.cp.map((p) => [...p] as CountryPeriod);
  }
  return out as T;
}

/**
 * Produces a compact, canonical V2 payload:
 * - Omits `payoutMode` when `'between_parents'`.
 * - Omits `children` and `extraParents` when empty.
 * - Omits `parentShares` when it represents the standard 2-parent `{ parent_a, parent_b }` split.
 * - Omits `parentPcts` when empty.
 * - Omits `spousal` completely when disabled.
 */
function canonicalizeParentExtras(p: {
  employmentStatus?: EmploymentStatus;
  livingCostAnnual?: number;
  otherChildObligations?: number;
}): Partial<V2ParentInput> {
  const out: Partial<V2ParentInput> = {};
  if (p.employmentStatus === 'not_employed') out.employmentStatus = 'not_employed';
  if (p.livingCostAnnual !== undefined && p.livingCostAnnual > 0) {
    out.livingCostAnnual = normalizeZero(p.livingCostAnnual);
  }
  if (p.otherChildObligations !== undefined && p.otherChildObligations > 0) {
    out.otherChildObligations = Math.round(p.otherChildObligations);
  }
  return out;
}

export function canonicalizeV2Payload(payload: V2ScenarioPayload): V2ScenarioPayload {
  const child = canonicalizeChildBase(payload.child);
  const defaultCurrency: CurrencyCode =
    payload.modelId === 'ch_v1' || payload.modelId === 'li_v1'
      ? 'CHF'
      : payload.modelId === 'uk_v1'
        ? 'GBP'
        : payload.modelId === 'us_v1'
          ? 'USD'
          : payload.modelId === 'ca_v1'
            ? 'CAD'
            : payload.modelId === 'au_v1'
              ? 'AUD'
              : payload.modelId === 'nz_v1'
                ? 'NZD'
                : payload.modelId === 'dk_v1'
                  ? 'DKK'
                  : payload.modelId === 'se_v1'
                    ? 'SEK'
                    : payload.modelId === 'no_v1'
                      ? 'NOK'
                      : payload.modelId === 'is_v1'
                        ? 'ISK'
                        : payload.modelId === 'ba_v1'
                          ? 'BAM'
                          : payload.modelId === 'rs_v1'
                            ? 'RSD'
                            : payload.modelId === 'pl_v1'
                              ? 'PLN'
                              : payload.modelId === 'cz_v1'
                                ? 'CZK'
                                : payload.modelId === 'hu_v1'
                                  ? 'HUF'
                                  : payload.modelId === 'ro_v1'
                                    ? 'RON'
                                    : 'EUR';

  const out: V2ScenarioPayload = {
    v: 2,
    modelId: payload.modelId,
    year: payload.year,
    ...(payload.currency && payload.currency !== defaultCurrency
      ? { currency: payload.currency }
      : {}),
    ...(payload.childBenefitsPoolMode === true ? { childBenefitsPoolMode: true } : {}),
    child,
    parents: {
      a: {
        netAnnual: normalizeZero(payload.parents.a.netAnnual),
        pct: normalizeZero(payload.parents.a.pct),
        ...canonicalizeParentExtras(payload.parents.a),
      },
      b: {
        netAnnual: normalizeZero(payload.parents.b.netAnnual),
        pct: normalizeZero(payload.parents.b.pct),
        ...canonicalizeParentExtras(payload.parents.b),
      },
    },
  };

  if (payload.extraParents && payload.extraParents.length > 0) {
    out.extraParents = payload.extraParents.map((p) => ({
      id: p.id,
      netAnnual: normalizeZero(p.netAnnual),
      pct: normalizeZero(p.pct),
      ...canonicalizeParentExtras(p),
    }));
  }

  if (payload.children && payload.children.length > 0) {
    out.children = payload.children.map(canonicalizeChildBase);
  }

  const enabledSpousals = [payload.spousal, ...(payload.extraSpousals ?? [])]
    .filter((s): s is SpousalSupportInput => Boolean(s?.enabled))
    .map(canonicalizeSpousalEntry);
  if (enabledSpousals.length > 0) {
    out.spousal = enabledSpousals[0];
  }
  if (enabledSpousals.length > 1) {
    out.extraSpousals = enabledSpousals.slice(1);
  }

  return out;
}

function canonicalizeSpousalEntry(entry: SpousalSupportInput): SpousalSupportInput {
  let normalizedPair: [string, string] | undefined;
  if (entry.parentIds && entry.parentIds.length === 2) {
    const sorted = [...entry.parentIds].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }),
    );
    if (!(sorted[0] === 'parent_a' && sorted[1] === 'parent_b')) {
      normalizedPair = [sorted[0], sorted[1]];
    }
  }
  if (entry.mode === 'manual') {
    return {
      enabled: true,
      mode: 'manual',
      ...(normalizedPair ? { parentIds: normalizedPair } : {}),
      manualAnnual: normalizeZero(entry.manualAnnual ?? 0),
      manualPayer: entry.manualPayer ?? normalizedPair?.[0] ?? 'parent_a',
    };
  }
  return {
    enabled: true,
    mode: 'income_diff_pct',
    ...(normalizedPair ? { parentIds: normalizedPair } : {}),
    diffPct: normalizeZero(entry.diffPct ?? 0),
  };
}

/**
 * Pure forward migration from validated V1 payload to compact V2 payload.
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

function validateParentExtras(
  input: Record<string, unknown>,
  path: string,
  issues: ValidationIssue[],
): Partial<V2ParentInput> {
  const extras: Partial<V2ParentInput> = {};
  if (input.employmentStatus !== undefined) {
    if (
      typeof input.employmentStatus === 'string' &&
      EMPLOYMENT_STATUSES.has(input.employmentStatus as EmploymentStatus)
    ) {
      extras.employmentStatus = input.employmentStatus as EmploymentStatus;
    } else {
      issues.push({
        path: `${path}.employmentStatus`,
        code: 'invalid_employment_status',
        message: `${path}.employmentStatus must be "employed" or "not_employed".`,
      });
    }
  }
  if (input.livingCostAnnual !== undefined) {
    if (
      !isFiniteNumber(input.livingCostAnnual) ||
      input.livingCostAnnual < 0 ||
      input.livingCostAnnual > MAX_NET_ANNUAL
    ) {
      issues.push({
        path: `${path}.livingCostAnnual`,
        code: 'invalid_number',
        message: `${path}.livingCostAnnual must be a finite number >= 0.`,
      });
    } else {
      extras.livingCostAnnual = normalizeZero(input.livingCostAnnual);
    }
  }
  if (input.otherChildObligations !== undefined) {
    if (
      !isFiniteNumber(input.otherChildObligations) ||
      !Number.isInteger(input.otherChildObligations) ||
      input.otherChildObligations < 0 ||
      input.otherChildObligations > 20
    ) {
      issues.push({
        path: `${path}.otherChildObligations`,
        code: 'invalid_number',
        message: `${path}.otherChildObligations must be an integer between 0 and 20.`,
      });
    } else {
      extras.otherChildObligations = normalizeZero(input.otherChildObligations);
    }
  }
  return extras;
}

function validateParent(
  input: unknown,
  path: string,
  issues: ValidationIssue[],
): V2ParentInput | undefined {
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

  const extras = validateParentExtras(input, path, issues);
  if (!valid) return undefined;
  return {
    netAnnual: normalizeZero(input.netAnnual as number),
    pct: normalizeZero(input.pct as number),
    ...extras,
  };
}

function validateExtraParents(
  input: unknown,
  issues: ValidationIssue[],
): { extraParents: V2ExtraParent[]; knownParentIds: Set<string> } {
  const knownParentIds = new Set(['parent_a', 'parent_b']);
  const extraParents: V2ExtraParent[] = [];

  if (input === undefined) return { extraParents, knownParentIds };

  if (!Array.isArray(input)) {
    issues.push({ path: 'extraParents', code: 'invalid_type', message: 'extraParents must be an array.' });
    return { extraParents, knownParentIds };
  }

  if (input.length > MAX_PARENTS - 2) {
    issues.push({
      path: 'extraParents',
      code: 'too_many_parents',
      message: `Total parents must not exceed ${MAX_PARENTS}.`,
    });
    return { extraParents, knownParentIds };
  }

  for (let i = 0; i < input.length; i++) {
    const entry = input[i];
    const path = `extraParents[${i}]`;
    if (!isPlainObject(entry)) {
      issues.push({ path, code: 'invalid_type', message: `${path} must be an object.` });
      continue;
    }

    checkAllowedKeys(entry, EXTRA_PARENT_ALLOWED_KEYS, path, issues);

    const id = entry.id;
    const idOk = typeof id === 'string' && ID_RE.test(id);
    if (!idOk) {
      issues.push({
        path: `${path}.id`,
        code: 'invalid_id',
        message: `${path}.id must be a pseudonymized identifier.`,
      });
    } else if (knownParentIds.has(id)) {
      issues.push({
        path: `${path}.id`,
        code: 'duplicate_parent_id',
        message: `Duplicate parent id "${id}".`,
      });
    }

    let numbersOk = true;
    if (!isFiniteNumber(entry.netAnnual) || entry.netAnnual < 0 || entry.netAnnual > MAX_NET_ANNUAL) {
      issues.push({
        path: `${path}.netAnnual`,
        code: 'invalid_number',
        message: `${path}.netAnnual must be a finite number between 0 and ${MAX_NET_ANNUAL}.`,
      });
      numbersOk = false;
    }
    if (!isFiniteNumber(entry.pct) || entry.pct < 0 || entry.pct > 100) {
      issues.push({
        path: `${path}.pct`,
        code: 'invalid_number',
        message: `${path}.pct must be a finite number between 0 and 100.`,
      });
      numbersOk = false;
    }

    const extras = validateParentExtras(entry, path, issues);

    if (idOk && !knownParentIds.has(id as string) && numbersOk) {
      knownParentIds.add(id as string);
      extraParents.push({
        id: id as string,
        netAnnual: normalizeZero(entry.netAnnual as number),
        pct: normalizeZero(entry.pct as number),
        ...extras,
      });
    }
  }

  return { extraParents, knownParentIds };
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

function validateParentShares(
  input: unknown,
  path: string,
  knownParentIds: ReadonlySet<string>,
  issues: ValidationIssue[],
): Record<string, number> | undefined {
  if (!isPlainObject(input)) {
    issues.push({ path, code: 'invalid_type', message: `${path} must be an object.` });
    return undefined;
  }

  const keys = Object.keys(input);
  if (keys.length < 2) {
    issues.push({
      path,
      code: 'too_few_parents',
      message: `${path} must specify at least 2 participating parents.`,
    });
    return undefined;
  }

  let sum = 0;
  let valid = true;
  const out: Record<string, number> = {};

  for (const key of keys) {
    if (!knownParentIds.has(key)) {
      issues.push({
        path: `${path}.${key}`,
        code: 'unknown_parent',
        message: `Parent id "${key}" is not defined.`,
      });
      valid = false;
      continue;
    }
    const share = input[key];
    if (!isFiniteNumber(share) || share < 0 || share > 1) {
      issues.push({
        path: `${path}.${key}`,
        code: 'invalid_number',
        message: `${path}.${key} must be a finite number between 0 and 1.`,
      });
      valid = false;
      continue;
    }
    sum += share;
    out[key] = normalizeZero(share);
  }

  if (valid && (sum < 0.999 || sum > 1.001)) {
    issues.push({
      path,
      code: 'invalid_share_sum',
      message: `${path} values must sum to 1 (received ${sum.toFixed(4)}).`,
    });
    valid = false;
  }

  return valid ? out : undefined;
}

function validateParentPcts(
  input: unknown,
  path: string,
  knownParentIds: ReadonlySet<string>,
  issues: ValidationIssue[],
): Record<string, number> | undefined {
  if (!isPlainObject(input)) {
    issues.push({ path, code: 'invalid_type', message: `${path} must be an object.` });
    return undefined;
  }

  let valid = true;
  const out: Record<string, number> = {};
  for (const [key, val] of Object.entries(input)) {
    if (!knownParentIds.has(key)) {
      issues.push({
        path: `${path}.${key}`,
        code: 'unknown_parent',
        message: `Parent id "${key}" is not defined.`,
      });
      valid = false;
      continue;
    }
    if (!isFiniteNumber(val) || val < 0 || val > 100) {
      issues.push({
        path: `${path}.${key}`,
        code: 'invalid_number',
        message: `${path}.${key} must be a finite number between 0 and 100.`,
      });
      valid = false;
      continue;
    }
    out[key] = normalizeZero(val);
  }

  return valid ? out : undefined;
}

function validateChildEntry(
  input: unknown,
  path: string,
  allowedKeys: ReadonlySet<string>,
  allowPctOverrides: boolean,
  knownParentIds: ReadonlySet<string>,
  issues: ValidationIssue[],
): V2ChildEntry | undefined {
  if (!isPlainObject(input)) {
    issues.push({ path, code: 'invalid_type', message: `${path} must be an object.` });
    return undefined;
  }

  checkAllowedKeys(input, allowedKeys, path, issues);

  const id = input.id;
  const idOk = typeof id === 'string' && ID_RE.test(id);
  if (!idOk) {
    issues.push({
      path: `${path}.id`,
      code: 'invalid_id',
      message: `${path}.id must be a pseudonymized identifier (1-32 chars, a-z, A-Z, 0-9, _, -).`,
    });
  } else if (knownParentIds.has(id)) {
    issues.push({
      path: `${path}.id`,
      code: 'id_collision',
      message: `${path}.id "${id}" collides with a parent id.`,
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

  let birth: string | undefined;
  if (input.birth !== undefined) {
    if (typeof input.birth === 'string' && parseBirthDate(input.birth) !== null) {
      birth = input.birth.trim();
    } else {
      issues.push({
        path: `${path}.birth`,
        code: 'invalid_birth_date',
        message: `${path}.birth must be a valid YYYY, YYYY-MM, or YYYY-MM-DD date.`,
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

  let parentShares: Record<string, number> | undefined;
  if (input.parentShares !== undefined) {
    parentShares = validateParentShares(input.parentShares, `${path}.parentShares`, knownParentIds, issues);
  }

  let parentPcts: Record<string, number> | undefined;
  if (input.parentPcts !== undefined) {
    parentPcts = validateParentPcts(input.parentPcts, `${path}.parentPcts`, knownParentIds, issues);
  }

  let ownIncomeAnnual: number | undefined;
  if (input.ownIncomeAnnual !== undefined) {
    if (!isFiniteNumber(input.ownIncomeAnnual) || input.ownIncomeAnnual < 0 || input.ownIncomeAnnual > MAX_NET_ANNUAL) {
      issues.push({
        path: `${path}.ownIncomeAnnual`,
        code: 'invalid_number',
        message: `${path}.ownIncomeAnnual must be a finite number >= 0.`,
      });
    } else {
      ownIncomeAnnual = normalizeZero(input.ownIncomeAnnual);
    }
  }

  let childcareCostAnnual: number | undefined;
  if (input.childcareCostAnnual !== undefined) {
    if (!isFiniteNumber(input.childcareCostAnnual) || input.childcareCostAnnual < 0 || input.childcareCostAnnual > MAX_NET_ANNUAL) {
      issues.push({
        path: `${path}.childcareCostAnnual`,
        code: 'invalid_number',
        message: `${path}.childcareCostAnnual must be a finite number >= 0.`,
      });
    } else {
      childcareCostAnnual = normalizeZero(input.childcareCostAnnual);
    }
  }

  let specialNeedsAnnual: number | undefined;
  if (input.specialNeedsAnnual !== undefined) {
    if (!isFiniteNumber(input.specialNeedsAnnual) || input.specialNeedsAnnual < 0 || input.specialNeedsAnnual > MAX_NET_ANNUAL) {
      issues.push({
        path: `${path}.specialNeedsAnnual`,
        code: 'invalid_number',
        message: `${path}.specialNeedsAnnual must be a finite number >= 0.`,
      });
    } else {
      specialNeedsAnnual = normalizeZero(input.specialNeedsAnnual);
    }
  }

  let benefitRecipient: BenefitRecipient | undefined;
  if (input.benefitRecipient !== undefined) {
    if (
      typeof input.benefitRecipient === 'string' &&
      (input.benefitRecipient === 'split' ||
        input.benefitRecipient === 'child' ||
        knownParentIds.has(input.benefitRecipient))
    ) {
      benefitRecipient = input.benefitRecipient;
    } else {
      issues.push({
        path: `${path}.benefitRecipient`,
        code: 'invalid_benefit_recipient',
        message: `${path}.benefitRecipient must be a defined parent ID, "split", or "child".`,
      });
    }
  }

  let taxCreditRecipient: BenefitRecipient | undefined;
  if (input.taxCreditRecipient !== undefined) {
    if (
      typeof input.taxCreditRecipient === 'string' &&
      (input.taxCreditRecipient === 'split' ||
        input.taxCreditRecipient === 'child' ||
        knownParentIds.has(input.taxCreditRecipient))
    ) {
      taxCreditRecipient = input.taxCreditRecipient;
    } else {
      issues.push({
        path: `${path}.taxCreditRecipient`,
        code: 'invalid_tax_credit_recipient',
        message: `${path}.taxCreditRecipient must be a defined parent ID, "split", or "child".`,
      });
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

  if (!idOk || knownParentIds.has(id as string) || !careOk) return undefined;

  const validated: V2ChildEntry = {
    id: id as string,
    careShareA: normalizeZero(careShareA as number),
  };
  if (ageBracket !== undefined) validated.ageBracket = ageBracket;
  if (birth !== undefined) validated.birth = birth;
  if (payoutMode !== undefined) validated.payoutMode = payoutMode;
  if (pctA !== undefined) validated.pctA = pctA;
  if (pctB !== undefined) validated.pctB = pctB;
  if (parentShares !== undefined) validated.parentShares = parentShares;
  if (parentPcts !== undefined && Object.keys(parentPcts).length > 0) validated.parentPcts = parentPcts;
  if (ownIncomeAnnual !== undefined && ownIncomeAnnual > 0) validated.ownIncomeAnnual = ownIncomeAnnual;
  if (childcareCostAnnual !== undefined && childcareCostAnnual > 0) validated.childcareCostAnnual = childcareCostAnnual;
  if (specialNeedsAnnual !== undefined && specialNeedsAnnual > 0) validated.specialNeedsAnnual = specialNeedsAnnual;
  if (benefitRecipient !== undefined) validated.benefitRecipient = benefitRecipient;
  if (taxCreditRecipient !== undefined) validated.taxCreditRecipient = taxCreditRecipient;
  if (c !== undefined) validated.c = c;
  if (cp !== undefined && cp.length > 0) validated.cp = cp;
  return validated;
}

function validateSpousal(
  input: unknown,
  knownParentIds: ReadonlySet<string>,
  issues: ValidationIssue[],
  pathPrefix = 'spousal',
): SpousalSupportInput | undefined {
  if (!isPlainObject(input)) {
    issues.push({ path: pathPrefix, code: 'invalid_type', message: `${pathPrefix} must be an object.` });
    return undefined;
  }

  checkAllowedKeys(input, SPOUSAL_ALLOWED_KEYS, pathPrefix, issues);

  if (typeof input.enabled !== 'boolean') {
    issues.push({
      path: `${pathPrefix}.enabled`,
      code: 'invalid_type',
      message: `${pathPrefix}.enabled must be a boolean.`,
    });
    return undefined;
  }

  if (typeof input.mode !== 'string' || !SPOUSAL_MODES.has(input.mode as SpousalSupportMode)) {
    issues.push({
      path: `${pathPrefix}.mode`,
      code: 'invalid_spousal_mode',
      message: `${pathPrefix}.mode must be "manual" or "income_diff_pct".`,
    });
    return undefined;
  }

  const mode = input.mode as SpousalSupportMode;
  if (!input.enabled) {
    return undefined;
  }

  let parentIds: [string, string] | undefined;
  if (input.parentIds !== undefined) {
    if (
      !Array.isArray(input.parentIds) ||
      input.parentIds.length !== 2 ||
      typeof input.parentIds[0] !== 'string' ||
      typeof input.parentIds[1] !== 'string' ||
      input.parentIds[0] === input.parentIds[1] ||
      !knownParentIds.has(input.parentIds[0]) ||
      !knownParentIds.has(input.parentIds[1])
    ) {
      issues.push({
        path: `${pathPrefix}.parentIds`,
        code: 'invalid_party_pair',
        message: `${pathPrefix}.parentIds must be an array of 2 distinct defined parent IDs.`,
      });
    } else {
      const sorted = [...input.parentIds].sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }),
      );
      if (!(sorted[0] === 'parent_a' && sorted[1] === 'parent_b')) {
        parentIds = [sorted[0], sorted[1]];
      }
    }
  }
  const allowedPayers = new Set<string>(parentIds ?? ['parent_a', 'parent_b']);

  if (mode === 'manual') {
    let ok = true;
    if (
      !isFiniteNumber(input.manualAnnual) ||
      input.manualAnnual < 0 ||
      input.manualAnnual > MAX_NET_ANNUAL
    ) {
      issues.push({
        path: `${pathPrefix}.manualAnnual`,
        code: 'invalid_number',
        message: `${pathPrefix}.manualAnnual must be a finite number between 0 and ${MAX_NET_ANNUAL}.`,
      });
      ok = false;
    }
    if (typeof input.manualPayer !== 'string' || !allowedPayers.has(input.manualPayer)) {
      issues.push({
        path: `${pathPrefix}.manualPayer`,
        code: 'invalid_party',
        message: `${pathPrefix}.manualPayer must be one of ${[...allowedPayers].join(', ')}.`,
      });
      ok = false;
    }
    if (!ok) return undefined;
    return {
      enabled: true,
      mode: 'manual',
      ...(parentIds ? { parentIds } : {}),
      manualAnnual: normalizeZero(input.manualAnnual as number),
      manualPayer: input.manualPayer as string,
    };
  }

  if (!isFiniteNumber(input.diffPct) || input.diffPct < 0 || input.diffPct > 100) {
    issues.push({
      path: `${pathPrefix}.diffPct`,
      code: 'invalid_number',
      message: `${pathPrefix}.diffPct must be a finite number between 0 and 100.`,
    });
    return undefined;
  }

  return {
    enabled: true,
    mode: 'income_diff_pct',
    ...(parentIds ? { parentIds } : {}),
    diffPct: normalizeZero(input.diffPct as number),
  };
}

/**
 * Strictly validates an unknown value against the V2ScenarioPayload schema.
 * Rejects `lang`, `region`, unknown/PII keys, duplicate IDs, invalid share sums, and bad spousal settings.
 */
export function validateV2ScenarioPayload(input: unknown): V2ValidationResult {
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

  if (input.v !== 2) {
    issues.push({
      path: 'v',
      code: 'invalid_version',
      message: 'Payload version "v" must be 2.',
    });
  }

  const modelValid =
    typeof input.modelId === 'string' &&
    KNOWN_RULESET_MODEL_IDS.has(input.modelId as RulesetModelId);
  if (!modelValid) {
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

  let currency: CurrencyCode | undefined;
  if (input.currency !== undefined) {
    if (typeof input.currency === 'string' && CURRENCIES.has(input.currency as CurrencyCode)) {
      currency = input.currency as CurrencyCode;
    } else {
      issues.push({
        path: 'currency',
        code: 'invalid_currency',
        message: 'currency must be one of EUR, CHF, GBP, USD, CAD, AUD.',
      });
    }
  }

  let childBenefitsPoolMode: boolean | undefined;
  if (input.childBenefitsPoolMode !== undefined) {
    if (typeof input.childBenefitsPoolMode === 'boolean') {
      childBenefitsPoolMode = input.childBenefitsPoolMode;
    } else {
      issues.push({
        path: 'childBenefitsPoolMode',
        code: 'invalid_type',
        message: 'childBenefitsPoolMode must be a boolean.',
      });
    }
  }

  const { extraParents, knownParentIds } = validateExtraParents(input.extraParents, issues);

  const validatedChild = validateChildEntry(
    input.child,
    'child',
    CHILD_ALLOWED_KEYS,
    false,
    knownParentIds,
    issues,
  );

  const seenChildIds = new Set<string>();
  if (validatedChild) seenChildIds.add(validatedChild.id);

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
          knownParentIds,
          issues,
        );
        if (entry) {
          if (seenChildIds.has(entry.id)) {
            issues.push({
              path: `children[${i}].id`,
              code: 'duplicate_child_id',
              message: `Duplicate child id "${entry.id}".`,
            });
          } else {
            seenChildIds.add(entry.id);
            validatedExtras.push(entry);
          }
        }
      }
    }
  }

  let validatedA: V2ParentInput | undefined;
  let validatedB: V2ParentInput | undefined;
  if (!isPlainObject(input.parents)) {
    issues.push({ path: 'parents', code: 'invalid_type', message: 'parents must be an object.' });
  } else {
    checkAllowedKeys(input.parents, PARENTS_ALLOWED_KEYS, 'parents', issues);
    validatedA = validateParent(input.parents.a, 'parents.a', issues);
    validatedB = validateParent(input.parents.b, 'parents.b', issues);
  }

  let validatedSpousal: SpousalSupportInput | undefined;
  if (input.spousal !== undefined) {
    validatedSpousal = validateSpousal(input.spousal, knownParentIds, issues, 'spousal');
  }

  let validatedExtraSpousals: SpousalSupportInput[] | undefined;
  if (input.extraSpousals !== undefined) {
    if (!Array.isArray(input.extraSpousals)) {
      issues.push({
        path: 'extraSpousals',
        code: 'invalid_type',
        message: 'extraSpousals must be an array.',
      });
    } else if (input.extraSpousals.length > MAX_SPOUSALS - 1) {
      issues.push({
        path: 'extraSpousals',
        code: 'too_many_spousals',
        message: `Total spousal claims must not exceed ${MAX_SPOUSALS}.`,
      });
    } else {
      validatedExtraSpousals = [];
      for (let i = 0; i < input.extraSpousals.length; i++) {
        const entry = validateSpousal(
          input.extraSpousals[i],
          knownParentIds,
          issues,
          `extraSpousals[${i}]`,
        );
        if (entry) validatedExtraSpousals.push(entry);
      }
    }
  }

  if (issues.length > 0 || !modelValid || !validatedChild || !validatedA || !validatedB) {
    return { ok: false, issues };
  }

  return {
    ok: true,
    payload: canonicalizeV2Payload({
      v: 2,
      modelId: input.modelId as RulesetModelId,
      year: input.year as number,
      ...(currency ? { currency } : {}),
      ...(childBenefitsPoolMode === true ? { childBenefitsPoolMode: true } : {}),
      child: validatedChild,
      ...(validatedExtras && validatedExtras.length > 0 ? { children: validatedExtras } : {}),
      parents: {
        a: validatedA,
        b: validatedB,
      },
      ...(extraParents.length > 0 ? { extraParents } : {}),
      ...(validatedSpousal ? { spousal: validatedSpousal } : {}),
      ...(validatedExtraSpousals && validatedExtraSpousals.length > 0
        ? { extraSpousals: validatedExtraSpousals }
        : {}),
    }),
  };
}

/**
 * Accepts either a valid V1 payload (upgrading it via `migrateV1ToV2`) or a valid V2 payload.
 */
export function validateAndUpgradeScenarioPayload(input: unknown): V2ValidationResult {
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
  if (payload.child.birth !== undefined) child.birth = payload.child.birth;
  if (payload.child.payoutMode === 'direct_to_child') child.payoutMode = 'direct_to_child';
  if (payload.child.parentShares) child.parentShares = { ...payload.child.parentShares };
  if (payload.child.parentPcts) child.parentPcts = { ...payload.child.parentPcts };
  if (payload.child.ownIncomeAnnual !== undefined) child.ownIncomeAnnual = payload.child.ownIncomeAnnual;
  if (payload.child.childcareCostAnnual !== undefined) child.childcareCostAnnual = payload.child.childcareCostAnnual;
  if (payload.child.specialNeedsAnnual !== undefined) child.specialNeedsAnnual = payload.child.specialNeedsAnnual;
  if (payload.child.benefitRecipient !== undefined) child.benefitRecipient = payload.child.benefitRecipient;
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
    if (entry.birth !== undefined) stripped.birth = entry.birth;
    if (entry.payoutMode === 'direct_to_child') stripped.payoutMode = 'direct_to_child';
    if (entry.pctA !== undefined) stripped.pctA = entry.pctA;
    if (entry.pctB !== undefined) stripped.pctB = entry.pctB;
    if (entry.parentShares) stripped.parentShares = { ...entry.parentShares };
    if (entry.parentPcts) stripped.parentPcts = { ...entry.parentPcts };
    if (entry.ownIncomeAnnual !== undefined) stripped.ownIncomeAnnual = entry.ownIncomeAnnual;
    if (entry.childcareCostAnnual !== undefined) stripped.childcareCostAnnual = entry.childcareCostAnnual;
    if (entry.specialNeedsAnnual !== undefined) stripped.specialNeedsAnnual = entry.specialNeedsAnnual;
    if (entry.benefitRecipient !== undefined) stripped.benefitRecipient = entry.benefitRecipient;
    if (entryFirst && isValidIsoCountry(entryFirst) && entryFirst !== defaultCountry.toUpperCase()) {
      stripped.c = entryFirst;
    }
    return stripped;
  });

  return canonicalizeV2Payload({
    v: 2,
    modelId: payload.modelId,
    year: payload.year,
    ...(payload.currency ? { currency: payload.currency } : {}),
    child,
    ...(children && children.length > 0 ? { children } : {}),
    parents: {
      a: { ...payload.parents.a },
      b: { ...payload.parents.b },
    },
    ...(payload.extraParents && payload.extraParents.length > 0
      ? { extraParents: payload.extraParents.map((p) => ({ ...p })) }
      : {}),
    ...(payload.spousal ? { spousal: { ...payload.spousal } } : {}),
    ...(payload.extraSpousals && payload.extraSpousals.length > 0
      ? { extraSpousals: payload.extraSpousals.map((s) => ({ ...s })) }
      : {}),
  });
}

/**
 * Returns a strict V1 payload when a V2 payload uses only V1-compatible features,
 * or `null` when V2 encoding is required (for URL sharing, QR codes, JSON export, or local storage).
 */
export function toV1IfCompatible(payload: V2ScenarioPayload): V1ScenarioPayload | null {
  if (
    payload.modelId !== 'generic_v1' ||
    payload.currency !== undefined ||
    payload.childBenefitsPoolMode === true ||
    payload.child.birth !== undefined ||
    payload.child.payoutMode === 'direct_to_child' ||
    payload.child.parentShares !== undefined ||
    payload.child.ownIncomeAnnual !== undefined ||
    payload.child.childcareCostAnnual !== undefined ||
    payload.child.specialNeedsAnnual !== undefined ||
    payload.child.benefitRecipient !== undefined ||
    payload.child.taxCreditRecipient !== undefined ||
    payload.parents.a.employmentStatus !== undefined ||
    payload.parents.a.livingCostAnnual !== undefined ||
    payload.parents.a.otherChildObligations !== undefined ||
    payload.parents.b.employmentStatus !== undefined ||
    payload.parents.b.livingCostAnnual !== undefined ||
    payload.parents.b.otherChildObligations !== undefined ||
    (payload.children?.length ?? 0) > 0 ||
    (payload.extraParents?.length ?? 0) > 0 ||
    payload.spousal?.enabled ||
    (payload.extraSpousals?.length ?? 0) > 0
  ) {
    return null;
  }
  const child: V1ScenarioPayload['child'] = {
    id: payload.child.id,
    careShareA: payload.child.careShareA,
  };
  if (payload.child.ageBracket !== undefined) child.ageBracket = payload.child.ageBracket;
  if (payload.child.c !== undefined) child.c = payload.child.c;
  if (payload.child.cp !== undefined) child.cp = payload.child.cp;
  return {
    v: 1,
    modelId: 'generic_v1',
    year: payload.year,
    child,
    parents: {
      a: { ...payload.parents.a },
      b: { ...payload.parents.b },
    },
  };
}
