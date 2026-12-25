export const FX_CACHE_STORAGE_KEY = 'sharesketch.fxCache';
export const FX_API_BASE_URL = 'https://api.frankfurter.dev/v1';
export const FX_LATEST_TTL_MS = 12 * 60 * 60 * 1000;
export const FX_TIMEOUT_MS = 8000;

export type FxCurrencyCode = 'EUR' | 'CHF' | 'USD' | 'GBP' | (string & {});

export interface EcbFxQuote {
  base: string;
  target: string;
  rate: number;
  asOf: string;
  kind: 'latest' | 'year_average';
  source: 'ECB (api.frankfurter.dev)';
  fetchedAt: number;
}

export type FetchFxResult =
  | { ok: true; quote: EcbFxQuote; fromCache: boolean }
  | { ok: false; error: string };

export interface FetchFxOptions {
  fetchImpl?: typeof fetch;
  bypassCache?: boolean;
  now?: number;
}

type FxCacheMap = Record<string, EcbFxQuote>;

const ISO_CURRENCY_RE = /^[A-Z]{3}$/;

function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function normalizeIsoCurrency(code: string): string | null {
  if (typeof code !== 'string') return null;
  const upper = code.trim().toUpperCase();
  return ISO_CURRENCY_RE.test(upper) ? upper : null;
}

function readCache(): FxCacheMap {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(FX_CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as FxCacheMap;
  } catch {
    return {};
  }
}

function writeCache(cache: FxCacheMap): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(FX_CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota or restriction errors
  }
}

function isValidCachedQuote(quote: unknown): quote is EcbFxQuote {
  if (!quote || typeof quote !== 'object') return false;
  const q = quote as Partial<EcbFxQuote>;
  return (
    typeof q.base === 'string' &&
    typeof q.target === 'string' &&
    typeof q.rate === 'number' &&
    Number.isFinite(q.rate) &&
    q.rate > 0 &&
    typeof q.asOf === 'string' &&
    (q.kind === 'latest' || q.kind === 'year_average') &&
    typeof q.fetchedAt === 'number'
  );
}

async function fetchJsonWithTimeout(url: string, fetchImpl: typeof fetch): Promise<unknown> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), FX_TIMEOUT_MS);
  try {
    const response = await fetchImpl(url, {
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    globalThis.clearTimeout(timer);
  }
}

/**
 * Fetches the latest ECB reference exchange rate (1 base = rate target)
 * via the open, CORS-enabled Frankfurter API. Strictly opt-in — never called automatically.
 */
export async function fetchEcbLatestRate(
  baseInput: FxCurrencyCode,
  targetInput: FxCurrencyCode,
  options: FetchFxOptions = {},
): Promise<FetchFxResult> {
  const base = normalizeIsoCurrency(baseInput);
  const target = normalizeIsoCurrency(targetInput);
  if (!base || !target) {
    return { ok: false, error: 'Invalid ISO-4217 currency code.' };
  }

  const now = options.now ?? Date.now();
  if (base === target) {
    return {
      ok: true,
      fromCache: true,
      quote: {
        base,
        target,
        rate: 1,
        asOf: new Date(now).toISOString().slice(0, 10),
        kind: 'latest',
        source: 'ECB (api.frankfurter.dev)',
        fetchedAt: now,
      },
    };
  }

  const cacheKey = `latest:${base}:${target}`;
  const cache = readCache();
  if (!options.bypassCache) {
    const cached = cache[cacheKey];
    if (isValidCachedQuote(cached) && now - cached.fetchedAt < FX_LATEST_TTL_MS) {
      return { ok: true, quote: cached, fromCache: true };
    }
  }

  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    return { ok: false, error: 'Fetch API unavailable.' };
  }

  const url = `${FX_API_BASE_URL}/latest?base=${encodeURIComponent(base)}&symbols=${encodeURIComponent(target)}`;
  try {
    const data = await fetchJsonWithTimeout(url, fetchImpl);
    if (!data || typeof data !== 'object') {
      return { ok: false, error: 'Invalid API response.' };
    }
    const rec = data as { date?: unknown; rates?: Record<string, unknown> };
    const rawRate = rec.rates?.[target];
    if (typeof rawRate !== 'number' || !Number.isFinite(rawRate) || rawRate <= 0) {
      return { ok: false, error: `Missing valid rate for ${base}/${target}.` };
    }
    if (typeof rec.date !== 'string' || rec.date.trim().length === 0) {
      return { ok: false, error: 'Missing reference date.' };
    }

    const quote: EcbFxQuote = {
      base,
      target,
      rate: round4(rawRate),
      asOf: rec.date,
      kind: 'latest',
      source: 'ECB (api.frankfurter.dev)',
      fetchedAt: now,
    };
    cache[cacheKey] = quote;
    writeCache(cache);
    return { ok: true, quote, fromCache: false };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network request failed.',
    };
  }
}

/**
 * Fetches and averages ECB daily reference rates for a calendar year.
 * Completed past years are cached permanently until cleared by the user.
 */
export async function fetchEcbYearAverageRate(
  baseInput: FxCurrencyCode,
  targetInput: FxCurrencyCode,
  year: number,
  options: FetchFxOptions = {},
): Promise<FetchFxResult> {
  const base = normalizeIsoCurrency(baseInput);
  const target = normalizeIsoCurrency(targetInput);
  if (!base || !target) {
    return { ok: false, error: 'Invalid ISO-4217 currency code.' };
  }

  const now = options.now ?? Date.now();
  const currentYear = new Date(now).getUTCFullYear();
  if (!Number.isInteger(year) || year < 1999 || year > currentYear) {
    return { ok: false, error: `Year must be between 1999 and ${currentYear}.` };
  }

  if (base === target) {
    return {
      ok: true,
      fromCache: true,
      quote: {
        base,
        target,
        rate: 1,
        asOf: String(year),
        kind: 'year_average',
        source: 'ECB (api.frankfurter.dev)',
        fetchedAt: now,
      },
    };
  }

  const cacheKey = `avg:${base}:${target}:${year}`;
  const cache = readCache();
  if (!options.bypassCache) {
    const cached = cache[cacheKey];
    const isPastCompletedYear = year < currentYear;
    if (
      isValidCachedQuote(cached) &&
      (isPastCompletedYear || now - cached.fetchedAt < FX_LATEST_TTL_MS)
    ) {
      return { ok: true, quote: cached, fromCache: true };
    }
  }

  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    return { ok: false, error: 'Fetch API unavailable.' };
  }

  const url = `${FX_API_BASE_URL}/${year}-01-01..${year}-12-31?base=${encodeURIComponent(base)}&symbols=${encodeURIComponent(target)}`;
  try {
    const data = await fetchJsonWithTimeout(url, fetchImpl);
    if (!data || typeof data !== 'object') {
      return { ok: false, error: 'Invalid API response.' };
    }
    const rec = data as { rates?: Record<string, Record<string, unknown>> };
    const dailyMap = rec.rates;
    if (!dailyMap || typeof dailyMap !== 'object') {
      return { ok: false, error: 'Missing daily rate series.' };
    }

    let sum = 0;
    let count = 0;
    for (const dayEntry of Object.values(dailyMap)) {
      const value = dayEntry?.[target];
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        sum += value;
        count += 1;
      }
    }
    if (count === 0) {
      return { ok: false, error: `No rates found for ${base}/${target} in ${year}.` };
    }

    const quote: EcbFxQuote = {
      base,
      target,
      rate: round4(sum / count),
      asOf: String(year),
      kind: 'year_average',
      source: 'ECB (api.frankfurter.dev)',
      fetchedAt: now,
    };
    cache[cacheKey] = quote;
    writeCache(cache);
    return { ok: true, quote, fromCache: false };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network request failed.',
    };
  }
}

export function clearFxRateCache(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(FX_CACHE_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
}
