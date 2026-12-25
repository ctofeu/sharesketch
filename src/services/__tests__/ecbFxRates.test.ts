import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearFxRateCache,
  fetchEcbLatestRate,
  fetchEcbYearAverageRate,
} from '../ecbFxRates';

function makeLocalStorageMock(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

describe('ecbFxRates (opt-in Frankfurter ECB client)', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', makeLocalStorageMock());
    clearFxRateCache();
  });

  it('fetches latest quotes for CHF, USD, and GBP with no-referrer and omit credentials', async () => {
    const responses: Record<string, unknown> = {
      CHF: { base: 'CHF', date: '2026-12-23', rates: { EUR: 1.06423 } },
      USD: { base: 'USD', date: '2026-12-23', rates: { EUR: 0.91876 } },
      GBP: { base: 'GBP', date: '2026-12-23', rates: { EUR: 1.19234 } },
    };

    const fetchMock = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      expect(init?.referrerPolicy).toBe('no-referrer');
      expect(init?.credentials).toBe('omit');
      const u = String(url);
      const match = /base=([A-Z]{3})/.exec(u);
      const code = match?.[1] ?? 'CHF';
      return {
        ok: true,
        status: 200,
        json: async () => responses[code],
      } as Response;
    });

    const chf = await fetchEcbLatestRate('CHF', 'EUR', { fetchImpl: fetchMock, now: 1000 });
    const usd = await fetchEcbLatestRate('USD', 'EUR', { fetchImpl: fetchMock, now: 1000 });
    const gbp = await fetchEcbLatestRate('GBP', 'EUR', { fetchImpl: fetchMock, now: 1000 });

    expect(chf.ok && chf.quote.rate).toBe(1.0642);
    expect(usd.ok && usd.quote.rate).toBe(0.9188);
    expect(gbp.ok && gbp.quote.rate).toBe(1.1923);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('caches latest quotes within TTL, respects bypassCache, and clears via clearFxRateCache()', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ base: 'CHF', date: '2026-12-23', rates: { EUR: 1.065 } }),
    })) as unknown as typeof fetch;

    const first = await fetchEcbLatestRate('CHF', 'EUR', { fetchImpl: fetchMock, now: 1000 });
    expect(first.ok && first.fromCache).toBe(false);

    const second = await fetchEcbLatestRate('CHF', 'EUR', { fetchImpl: fetchMock, now: 2000 });
    expect(second.ok && second.fromCache).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const bypassed = await fetchEcbLatestRate('CHF', 'EUR', {
      fetchImpl: fetchMock,
      now: 2500,
      bypassCache: true,
    });
    expect(bypassed.ok && bypassed.fromCache).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    clearFxRateCache();
    const afterClear = await fetchEcbLatestRate('CHF', 'EUR', { fetchImpl: fetchMock, now: 3000 });
    expect(afterClear.ok && afterClear.fromCache).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('computes exact 4-decimal arithmetic mean for annual average rates', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        base: 'CHF',
        start_date: '2025-01-01',
        end_date: '2025-12-31',
        rates: {
          '2025-01-02': { EUR: 1.04 },
          '2025-06-02': { EUR: 1.06 },
          '2025-12-30': { EUR: 1.0801 },
        },
      }),
    })) as unknown as typeof fetch;

    const avg = await fetchEcbYearAverageRate('CHF', 'EUR', 2025, {
      fetchImpl: fetchMock,
      now: Date.UTC(2026, 11, 25),
    });

    expect(avg.ok).toBe(true);
    if (avg.ok) {
      expect(avg.quote.kind).toBe('year_average');
      expect(avg.quote.asOf).toBe('2025');
      expect(avg.quote.rate).toBe(1.06);
    }
  });

  it('returns { ok: false } gracefully on HTTP error, network failure, or malformed JSON', async () => {
    const httpErr = await fetchEcbLatestRate('CHF', 'EUR', {
      fetchImpl: vi.fn(async () => ({ ok: false, status: 500 }) as Response),
    });
    expect(httpErr.ok).toBe(false);

    const netErr = await fetchEcbLatestRate('USD', 'EUR', {
      fetchImpl: vi.fn(async () => {
        throw new Error('offline');
      }),
    });
    expect(netErr.ok).toBe(false);

    const badJson = await fetchEcbLatestRate('GBP', 'EUR', {
      fetchImpl: vi.fn(
        async () => ({ ok: true, status: 200, json: async () => ({ date: '2026-12-23' }) }) as Response,
      ),
    });
    expect(badJson.ok).toBe(false);
  });
});
