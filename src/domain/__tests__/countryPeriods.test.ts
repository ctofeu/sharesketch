import { describe, expect, it } from 'vitest';
import {
  compactCountryForPayload,
  expandCountryFromPayload,
  isValidIsoCountry,
  isValidRegionCode,
  isValidYearMonth,
  normalizeCountryPeriods,
} from '../countryPeriods';
import { stripV2CountryPeriodsForBudget } from '../v2Migration';
import { createDefaultV2Scenario } from '../v2Types';

describe('countryPeriods normalization & compaction', () => {
  it('validates ISO-2, YYYY-MM, and local region codes', () => {
    expect(isValidIsoCountry('AT')).toBe(true);
    expect(isValidIsoCountry('at')).toBe(false);
    expect(isValidIsoCountry('AUT')).toBe(false);

    expect(isValidYearMonth('2026-01')).toBe(true);
    expect(isValidYearMonth('2026-12')).toBe(true);
    expect(isValidYearMonth('2026-00')).toBe(false);
    expect(isValidYearMonth('2026-13')).toBe(false);

    expect(isValidRegionCode('AT-9')).toBe(true);
    expect(isValidRegionCode('de-by')).toBe(true);
    expect(isValidRegionCode('INVALID')).toBe(false);
  });

  it('normalizes casing, sorts chronologically, deduplicates, and merges contiguous periods', () => {
    const normalized = normalizeCountryPeriods([
      ['de', '2026-07', '2026-12'],
      [' at ', '2026-04', '2026-06'],
      ['AT', '2026-01', '2026-03'],
      ['AT', '2026-01', '2026-03'], // duplicate
      ['XX', '2026-10', '2026-02'], // invalid inverted range
      ['INVALID'],
    ]);

    expect(normalized).toEqual([
      ['AT', '2026-01', '2026-06'],
      ['DE', '2026-07', '2026-12'],
    ]);
  });

  it('omits default country and cp when there is no mid-year switch', () => {
    expect(compactCountryForPayload([['AT']], 'AT')).toEqual({});
    expect(compactCountryForPayload([['AT', '2026-01', '2026-06'], ['AT', '2026-07', '2026-12']], 'AT')).toEqual({});
    expect(compactCountryForPayload([['DE']], 'AT')).toEqual({ c: 'DE' });
    expect(compactCountryForPayload([['CH', '2026-01', '2026-12']], 'AT')).toEqual({ c: 'CH' });
  });

  it('emits cp only when multiple distinct countries are present', () => {
    const compacted = compactCountryForPayload(
      [
        ['AT', '2026-01', '2026-06'],
        ['DE', '2026-07', '2026-12'],
      ],
      'AT',
    );
    expect(compacted).toEqual({
      cp: [
        ['AT', '2026-01', '2026-06'],
        ['DE', '2026-07', '2026-12'],
      ],
    });
    expect('c' in compacted).toBe(false);
    expect('region' in compacted).toBe(false);
  });

  it('roundtrips expandCountryFromPayload and strips cp for budget', () => {
    const base = createDefaultV2Scenario();
    expect(expandCountryFromPayload(base, 'AT')).toEqual([['AT']]);

    const withDe = { ...base, child: { ...base.child, c: 'DE' } };
    expect(expandCountryFromPayload(withDe, 'AT')).toEqual([['DE']]);

    const withSwitch = {
      ...base,
      child: {
        ...base.child,
        cp: [
          ['DE', '2026-01', '2026-05'],
          ['AT', '2026-06', '2026-12'],
        ] as [string, string, string][],
      },
    };
    expect(expandCountryFromPayload(withSwitch, 'AT')).toEqual([
      ['DE', '2026-01', '2026-05'],
      ['AT', '2026-06', '2026-12'],
    ]);

    const stripped = stripV2CountryPeriodsForBudget(withSwitch, 'AT');
    expect(stripped.child.cp).toBeUndefined();
    expect(stripped.child.c).toBe('DE');
  });
});
