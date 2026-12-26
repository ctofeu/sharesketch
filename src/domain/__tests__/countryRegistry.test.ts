import { describe, expect, it } from 'vitest';
import {
  COUNTRY_MANIFESTS,
  NEW_EU_COUNTRY_MANIFESTS,
  getManifestByCountry,
  getManifestByGrossNetCountry,
  getManifestByModelId,
} from '../countryRegistry';
import { calculateGrossNet } from '../grossNet/engine';
import {
  convertCurrencyAmount,
  currencyForCountry,
  defaultPaymentsForCountry,
  resolveFxRateToEur,
} from '../grossNet/types';

describe('countryRegistry (single source of truth)', () => {
  it('contains exactly 39 unique national models (27 EU + 12 non-EU)', () => {
    expect(COUNTRY_MANIFESTS).toHaveLength(39);
    const countries = new Set(COUNTRY_MANIFESTS.map((m) => m.country));
    const modelIds = new Set(COUNTRY_MANIFESTS.map((m) => m.modelId));
    const gnCountries = new Set(COUNTRY_MANIFESTS.map((m) => m.grossNetCountry));
    expect(countries.size).toBe(39);
    expect(modelIds.size).toBe(39);
    expect(gnCountries.size).toBe(39);

    const euCount = COUNTRY_MANIFESTS.filter((m) => m.euMember).length;
    const nonEuCount = COUNTRY_MANIFESTS.filter((m) => !m.euMember).length;
    expect(euCount).toBe(27);
    expect(nonEuCount).toBe(12);
    expect(NEW_EU_COUNTRY_MANIFESTS).toHaveLength(12);
  });

  it('maps GB <-> UK properly across country and grossNetCountry lookups', () => {
    expect(getManifestByCountry('GB')?.modelId).toBe('uk_v1');
    expect(getManifestByGrossNetCountry('UK')?.modelId).toBe('uk_v1');
    expect(getManifestByModelId('uk_v1')?.grossNetCountry).toBe('UK');
    expect(currencyForCountry('UK')).toBe('GBP');
    expect(defaultPaymentsForCountry('AT')).toBe(14);
    expect(defaultPaymentsForCountry('PT')).toBe(14);
    expect(defaultPaymentsForCountry('CH')).toBe(13);
    expect(defaultPaymentsForCountry('DE')).toBe(12);
  });

  it('accepts low-unit live FX rates (HUF, CZK, ISK, RSD)', () => {
    expect(resolveFxRateToEur('HUF', { fxRatesToEur: { HUF: 0.0024 } })).toBe(0.0024);
    expect(resolveFxRateToEur('CZK', { fxRatesToEur: { CZK: 0.039 } })).toBe(0.039);
    expect(resolveFxRateToEur('ISK', { fxRatesToEur: { ISK: 0.0068 } })).toBe(0.0068);
    expect(resolveFxRateToEur('RSD', { fxRatesToEur: { RSD: 0.0085 } })).toBe(0.0085);

    expect(convertCurrencyAmount(1000, 'HUF', 'EUR', { HUF: 0.0024 })).toBe(2.4);
    expect(convertCurrencyAmount(1000, 'CZK', 'EUR', { CZK: 0.039 })).toBe(39);
  });

  it('lists PLN, CZK, HUF, RON in mixed-currency gross-to-net warnings', () => {
    const res = calculateGrossNet({
      country: 'AT',
      year: 2026,
      positions: [
        { id: 'pos_1', kind: 'employed', basis: 'gross', amount: 3000, multiplier: 14, currency: 'EUR' },
        { id: 'pos_2', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 12, currency: 'PLN' },
        { id: 'pos_3', kind: 'other_net', basis: 'net', amount: 50000, multiplier: 1, currency: 'HUF' },
        { id: 'pos_4', kind: 'other_net', basis: 'net', amount: 500, multiplier: 12, currency: 'RON' },
      ],
      extraTaxDeductibleAnnual: 0,
      extraTaxCreditAnnual: 0,
      customMaintenanceAdjustmentAnnual: 0,
    });
    const fxWarning = res.warnings.find((w) => w.code === 'gross_net_fx_applied');
    expect(fxWarning).toBeDefined();
    expect(fxWarning?.params?.currencies).toBe('PLN, HUF, RON');
  });
});
