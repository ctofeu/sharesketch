import { DEFAULT_COUNTRY, type CountryPeriod, type IsoCountry, type V1ScenarioPayload, type YearMonth } from './types';

const ISO_COUNTRY_RE = /^[A-Z]{2}$/;
const YEAR_MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const REGION_CODE_RE = /^[A-Z]{2}-[A-Z0-9]{1,3}$/;

export function isValidIsoCountry(value: unknown): value is IsoCountry {
  return typeof value === 'string' && ISO_COUNTRY_RE.test(value);
}

export function isValidYearMonth(value: unknown): value is YearMonth {
  return typeof value === 'string' && YEAR_MONTH_RE.test(value);
}

export function isValidRegionCode(value: string): boolean {
  return REGION_CODE_RE.test(value.trim().toUpperCase());
}

export function normalizeRegionCode(value: string | undefined): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().toUpperCase();
  return trimmed.length > 0 ? trimmed : undefined;
}

function yearMonthToIndex(ym: YearMonth): number {
  const [yearStr, monthStr] = ym.split('-');
  return Number(yearStr) * 12 + (Number(monthStr) - 1);
}

function comparePeriods(a: CountryPeriod, b: CountryPeriod): number {
  const fromA = a[1] ?? '';
  const fromB = b[1] ?? '';
  if (fromA !== fromB) {
    if (!fromA) return -1;
    if (!fromB) return 1;
    return fromA.localeCompare(fromB);
  }
  const toA = a[2] ?? '';
  const toB = b[2] ?? '';
  if (toA !== toB) {
    if (!toA) return 1;
    if (!toB) return -1;
    return toA.localeCompare(toB);
  }
  return a[0].localeCompare(b[0]);
}

function canMergeSameCountry(prev: CountryPeriod, next: CountryPeriod): boolean {
  if (prev[0] !== next[0]) return false;

  const prevFrom = prev[1];
  const prevTo = prev[2];
  const nextFrom = next[1];
  const nextTo = next[2];

  // Unbounded duplicate or covering period
  if (!prevFrom && !prevTo) return true;
  if (!nextFrom && !nextTo) return false;

  // Exact duplicate
  if (prevFrom === nextFrom && prevTo === nextTo) return true;

  // Open-ended previous period covers anything starting on or after it
  if (prevFrom && !prevTo && nextFrom) {
    return yearMonthToIndex(nextFrom) >= yearMonthToIndex(prevFrom);
  }

  // Bounded previous period merging with overlapping or immediately adjacent next period
  if (prevTo && nextFrom) {
    return yearMonthToIndex(nextFrom) <= yearMonthToIndex(prevTo) + 1;
  }

  return false;
}

/**
 * Normalizes a list of CountryPeriod tuples:
 * - Uppercases/trims ISO-2 codes and date strings
 * - Filters invalid entries and inverted ranges (from > to)
 * - Strips trailing undefined/empty optional bounds
 * - Sorts chronologically, deduplicates, and merges overlapping/contiguous periods with identical country
 */
export function normalizeCountryPeriods(periods: readonly CountryPeriod[]): CountryPeriod[] {
  const cleaned: CountryPeriod[] = [];

  for (const entry of periods) {
    if (!Array.isArray(entry) || entry.length < 1 || entry.length > 3) continue;

    const rawCountry = typeof entry[0] === 'string' ? entry[0].trim().toUpperCase() : '';
    if (!isValidIsoCountry(rawCountry)) continue;

    const rawFrom = typeof entry[1] === 'string' ? entry[1].trim() : '';
    const rawTo = typeof entry[2] === 'string' ? entry[2].trim() : '';

    const hasFrom = rawFrom.length > 0;
    const hasTo = rawTo.length > 0;

    if (hasFrom && !isValidYearMonth(rawFrom)) continue;
    if (hasTo && !isValidYearMonth(rawTo)) continue;
    if (hasFrom && hasTo && rawFrom > rawTo) continue;

    if (hasFrom && hasTo) {
      cleaned.push([rawCountry, rawFrom, rawTo]);
    } else if (hasFrom) {
      cleaned.push([rawCountry, rawFrom]);
    } else if (hasTo) {
      cleaned.push([rawCountry, undefined, rawTo]);
    } else {
      cleaned.push([rawCountry]);
    }
  }

  cleaned.sort(comparePeriods);

  const merged: CountryPeriod[] = [];
  for (const current of cleaned) {
    const prev = merged[merged.length - 1];
    if (!prev || !canMergeSameCountry(prev, current)) {
      merged.push(current);
      continue;
    }

    const prevFrom = prev[1];
    const prevTo = prev[2];
    const currFrom = current[1];
    const currTo = current[2];

    // If either has no bounds at all, keep unbounded
    if ((!prevFrom && !prevTo) || (!currFrom && !currTo)) {
      merged[merged.length - 1] = [prev[0]];
      continue;
    }

    const mergedFrom = prevFrom && currFrom ? (prevFrom < currFrom ? prevFrom : currFrom) : undefined;
    const mergedTo = !prevTo || !currTo ? undefined : prevTo > currTo ? prevTo : currTo;

    if (mergedFrom && mergedTo) {
      merged[merged.length - 1] = [prev[0], mergedFrom, mergedTo];
    } else if (mergedFrom) {
      merged[merged.length - 1] = [prev[0], mergedFrom];
    } else if (mergedTo) {
      merged[merged.length - 1] = [prev[0], undefined, mergedTo];
    } else {
      merged[merged.length - 1] = [prev[0]];
    }
  }

  return merged;
}

/**
 * Compacts normalized CountryPeriod entries for URL/QR/JSON share payload:
 * - Empty -> {}
 * - Single distinct country (no mid-year switch) -> omit `cp`; omit `c` if defaultCountry, else `{ c }`
 * - Multiple distinct countries -> `{ cp }` (omit `c`)
 * - Never includes `region`
 */
export function compactCountryForPayload(
  periods: readonly CountryPeriod[],
  defaultCountry: IsoCountry = DEFAULT_COUNTRY,
): { c?: IsoCountry; cp?: CountryPeriod[] } {
  const normalized = normalizeCountryPeriods(periods);
  if (normalized.length === 0) return {};

  const distinctCountries = new Set(normalized.map((p) => p[0]));
  if (distinctCountries.size === 1) {
    const soleCountry = normalized[0][0];
    return soleCountry === defaultCountry.toUpperCase() ? {} : { c: soleCountry };
  }

  return { cp: normalized };
}

/**
 * Expands country information from a share payload into normalized local CountryPeriod[].
 */
export function expandCountryFromPayload(
  payload: V1ScenarioPayload,
  defaultCountry: IsoCountry = DEFAULT_COUNTRY,
): CountryPeriod[] {
  if (payload.child.cp && payload.child.cp.length > 0) {
    const normalized = normalizeCountryPeriods(payload.child.cp);
    if (normalized.length > 0) return normalized;
  }
  if (payload.child.c && isValidIsoCountry(payload.child.c)) {
    return [[payload.child.c]];
  }
  return [[defaultCountry.toUpperCase()]];
}

/**
 * Removes `cp` when shrinking a payload to fit URL/QR length budgets,
 * keeping `c` only when the first period's country differs from defaultCountry.
 */
export function stripCountryPeriodsForBudget(
  payload: V1ScenarioPayload,
  defaultCountry: IsoCountry = DEFAULT_COUNTRY,
): V1ScenarioPayload {
  const firstCountry = payload.child.cp?.[0]?.[0] ?? payload.child.c;
  const child: V1ScenarioPayload['child'] = {
    id: payload.child.id,
    careShareA: payload.child.careShareA,
  };
  if (payload.child.ageBracket !== undefined) {
    child.ageBracket = payload.child.ageBracket;
  }
  if (firstCountry && isValidIsoCountry(firstCountry) && firstCountry !== defaultCountry.toUpperCase()) {
    child.c = firstCountry;
  }
  return {
    v: payload.v,
    modelId: payload.modelId,
    year: payload.year,
    child,
    parents: {
      a: { netAnnual: payload.parents.a.netAnnual, pct: payload.parents.a.pct },
      b: { netAnnual: payload.parents.b.netAnnual, pct: payload.parents.b.pct },
    },
  };
}
