import { describe, expect, it } from 'vitest';
import {
  clearCountryHintDismissed,
  detectLocalCountry,
  readCountryHintDismissed,
  writeCountryHintDismissed,
} from '../detectCountry';

describe('detectLocalCountry (local-only, zero geolocation/network)', () => {
  it('prioritizes IANA timezone over browser language region subtag', () => {
    expect(
      detectLocalCountry({ timeZone: 'Europe/Berlin', navigatorLanguages: ['en-US'] }),
    ).toEqual({
      country: 'DE',
      modelId: 'de_v1',
      currency: 'EUR',
      source: 'timezone',
    });

    expect(
      detectLocalCountry({ timeZone: 'Europe/Zurich', navigatorLanguages: ['de-DE'] }),
    ).toEqual({
      country: 'CH',
      modelId: 'ch_v1',
      currency: 'CHF',
      source: 'timezone',
    });

    expect(
      detectLocalCountry({ timeZone: 'Europe/London', navigatorLanguages: ['en-US'] }),
    ).toEqual({
      country: 'GB',
      modelId: 'uk_v1',
      currency: 'GBP',
      source: 'timezone',
    });

    expect(
      detectLocalCountry({ timeZone: 'Pacific/Auckland', navigatorLanguages: ['en-US'] }),
    ).toEqual({
      country: 'NZ',
      modelId: 'nz_v1',
      currency: 'NZD',
      source: 'timezone',
    });

    expect(
      detectLocalCountry({ timeZone: 'Australia/Sydney', navigatorLanguages: ['en'] }),
    ).toEqual({
      country: 'AU',
      modelId: 'au_v1',
      currency: 'AUD',
      source: 'timezone',
    });
  });

  it('falls back to browser locale region subtag when timezone is unknown or UTC', () => {
    expect(
      detectLocalCountry({ timeZone: 'UTC', navigatorLanguages: ['de-CH'] }),
    ).toEqual({
      country: 'CH',
      modelId: 'ch_v1',
      currency: 'CHF',
      source: 'locale',
    });

    expect(
      detectLocalCountry({ timeZone: null, navigatorLanguages: ['hr-HR', 'en-US'] }),
    ).toEqual({
      country: 'HR',
      modelId: 'hr_v1',
      currency: 'EUR',
      source: 'locale',
    });

    expect(
      detectLocalCountry({ timeZone: 'UTC', navigatorLanguages: ['en-UK'] }),
    ).toEqual({
      country: 'GB',
      modelId: 'uk_v1',
      currency: 'GBP',
      source: 'locale',
    });
  });

  it('returns AT fallback when neither timezone nor locale matches a supported country', () => {
    expect(
      detectLocalCountry({ timeZone: 'Asia/Tokyo', navigatorLanguages: ['ja-JP'] }),
    ).toEqual({
      country: 'AT',
      modelId: 'at_v1',
      currency: 'EUR',
      source: 'fallback',
    });
  });

  it('handles dismiss/clear storage helpers safely even without localStorage', () => {
    expect(typeof readCountryHintDismissed()).toBe('boolean');
    expect(() => writeCountryHintDismissed(true)).not.toThrow();
    expect(() => clearCountryHintDismissed()).not.toThrow();
  });
});
