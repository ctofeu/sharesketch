import { describe, expect, it } from 'vitest';
import { calculateGrossNet } from '../engine';
import type { GrossNetInput } from '../types';

function makeBaseInput(overrides: Partial<GrossNetInput>): GrossNetInput {
  return {
    country: 'AT',
    year: 2026,
    mode: 'employed',
    salaryPaymentsPerYear: 14,
    employedGrossAnnual: 0,
    selfEmployedProfitMode: 'direct',
    selfEmployedProfitAnnual: 0,
    extraTaxDeductibleAnnual: 0,
    extraTaxCreditAnnual: 0,
    customMaintenanceAdjustmentAnnual: 0,
    ...overrides,
  };
}

describe('calculateGrossNet (AT/DE/CH)', () => {
  it('AT employed (14x) with Familienbonus Plus 50 % + Unterhaltsabsetzbetrag separates Kontonetto from maintenance net', () => {
    const res = calculateGrossNet(
      makeBaseInput({
        country: 'AT',
        year: 2026,
        mode: 'employed',
        salaryPaymentsPerYear: 14,
        employedGrossAnnual: 56000,
        at: {
          familienbonusMode: 'half',
          childrenUnder18: 1,
          children18Plus: 0,
          unterhaltsabsetzbetragChildren: 1,
          singleParentCredit: false,
          pendlerpauschaleAnnual: 0,
          pendlereuroAnnual: 0,
          grundfreibetragEnabled: true,
        },
      }),
    );

    expect(res.currency).toBe('EUR');
    expect(res.tableYear).toBe(2026);
    expect(res.grossTotalAnnual).toBe(56000);
    // Expected ASVG: 48,000 * 0.1807 + 8,000 * 0.1707 = 8,673.60 + 1,365.60 = 10,039.20
    expect(res.socialSecurityAnnual).toBeCloseTo(10039.2, 2);
    // Expected maintenance-neutral delta: 1,000.08 (FaBo 50 %) + 456.00 (UAB 38*12) = 1,456.08
    expect(res.actualNetAnnual).toBeGreaterThan(res.maintenanceNetAnnual);
    expect(res.actualNetAnnual - res.maintenanceNetAnnual).toBeCloseTo(1456.08, 2);
    expect(res.warnings.some((w) => w.code === 'at_fabo_maintenance_neutral')).toBe(true);
  });

  it('AT self-employed applies SVS 26.83 % + UV fixed and 15 % Grundfreibetrag capped at 4,950 EUR', () => {
    const res = calculateGrossNet(
      makeBaseInput({
        country: 'AT',
        year: 2026,
        mode: 'self_employed',
        selfEmployedProfitAnnual: 60000,
        at: {
          familienbonusMode: 'none',
          childrenUnder18: 0,
          children18Plus: 0,
          unterhaltsabsetzbetragChildren: 0,
          singleParentCredit: false,
          pendlerpauschaleAnnual: 0,
          pendlereuroAnnual: 0,
          grundfreibetragEnabled: true,
        },
      }),
    );

    // Grundfreibetrag = min(60,000, 33,000) * 0.15 = 4,950
    const expectedSvs = (60000 - 4950) * 0.2683 + 155.4;
    expect(res.grossTotalAnnual).toBe(60000);
    expect(res.socialSecurityAnnual).toBeCloseTo(expectedSvs, 2);
    expect(res.taxableBaseAnnual).toBeCloseTo(60000 - res.socialSecurityAnnual - 4950, 2);
    expect(res.actualNetAnnual).toBe(res.maintenanceNetAnnual);
  });

  it('DE employed StKl II applies § 24b Entlastungsbetrag, 5 % work expenses, and DE-SN Saxony PV split', () => {
    const baseDe = makeBaseInput({
      country: 'DE',
      year: 2026,
      mode: 'employed',
      salaryPaymentsPerYear: 12,
      employedGrossAnnual: 54000,
      de: {
        taxClass: 'II',
        singleParentChildren: 1,
        churchTaxRate: 0,
        kvZusatzbeitragPct: 2.7,
        pvChildrenCount: 1,
        workExpensesMode: 'pauschale_5pct',
        selfEmployedVorsorgeAnnual: 0,
      },
    });

    const regular = calculateGrossNet(baseDe, 'DE-BY');
    const saxony = calculateGrossNet(baseDe, 'DE-SN');

    expect(regular.currency).toBe('EUR');
    expect(regular.steps.some((s) => s.id === 'de_entlastungsbetrag' && s.amountAnnual === -4260)).toBe(true);
    expect(regular.maintenanceNetAnnual).toBeLessThan(regular.actualNetAnnual);
    // 5 % of ~34k net is ~1,700 €, within [600, 1,800]
    const delta = regular.actualNetAnnual - regular.maintenanceNetAnnual;
    expect(delta).toBeGreaterThanOrEqual(600);
    expect(delta).toBeLessThanOrEqual(1800);
    // Saxony employee PV base is +0.5 % higher -> higher social security
    expect(saxony.socialSecurityAnnual).toBeCloseTo(regular.socialSecurityAnnual + 54000 * 0.005, 1);
  });

  it('DE self-employed 3-year profit average resolves mean profit and emits warning', () => {
    const res = calculateGrossNet(
      makeBaseInput({
        country: 'DE',
        year: 2026,
        mode: 'self_employed',
        selfEmployedProfitMode: 'three_year_avg',
        selfEmployedProfitYears: [48000, 60000, 72000],
        de: {
          taxClass: 'I',
          singleParentChildren: 1,
          churchTaxRate: 0,
          kvZusatzbeitragPct: 2.7,
          pvChildrenCount: 0,
          workExpensesMode: 'none',
          selfEmployedVorsorgeAnnual: 9000,
        },
      }),
    );

    expect(res.grossTotalAnnual).toBe(60000);
    expect(res.socialSecurityAnnual).toBe(9000);
    expect(res.taxableBaseAnnual).toBe(51000);
    expect(res.warnings.some((w) => w.code === 'self_employed_three_year_avg')).toBe(true);
  });

  it('CH employed computes AHV/ALV/BVG, caps Säule 3a, uses CH-ZH estimate, and respects manual override', () => {
    const estimated = calculateGrossNet(
      makeBaseInput({
        country: 'CH',
        year: 2026,
        mode: 'employed',
        salaryPaymentsPerYear: 13,
        employedGrossAnnual: 96000,
        ch: {
          ageBand: '35_44',
          pillar3aAnnual: 9000, // should cap at 7,258 with BVG
          childTaxDeductionChildren: 1,
        },
      }),
      'CH-ZH',
    );

    // AHV 5.3 % (5,088) + ALV 1.1 % (1,056) + BVG (64,260 * 0.06 = 3,855.60) = 9,999.60
    expect(estimated.currency).toBe('CHF');
    expect(estimated.socialSecurityAnnual).toBeCloseTo(9999.6, 2);
    expect(estimated.steps.find((s) => s.id === 'ch_pillar_3a')?.amountAnnual).toBe(-7258);
    expect(estimated.warnings.some((w) => w.code === 'ch_tax_estimate_hint')).toBe(true);

    const overridden = calculateGrossNet(
      makeBaseInput({
        country: 'CH',
        year: 2026,
        mode: 'employed',
        salaryPaymentsPerYear: 13,
        employedGrossAnnual: 96000,
        ch: {
          ageBand: '35_44',
          pillar3aAnnual: 7258,
          childTaxDeductionChildren: 1,
          effectiveTaxRatePct: 12,
        },
      }),
      'CH-ZH',
    );
    expect(overridden.warnings.some((w) => w.code === 'ch_tax_estimate_hint')).toBe(false);
    expect(overridden.incomeTaxAnnual).toBeCloseTo(overridden.taxableBaseAnnual * 0.12, 2);
  });

  it('supports combined mode and emits table_year_fallback for unsupported years', () => {
    const res = calculateGrossNet(
      makeBaseInput({
        country: 'AT',
        year: 2029,
        mode: 'combined',
        salaryPaymentsPerYear: 14,
        employedGrossAnnual: 42000,
        selfEmployedProfitAnnual: 15000,
      }),
    );

    expect(res.tableYear).toBe(2026);
    expect(res.grossTotalAnnual).toBe(57000);
    expect(res.warnings.some((w) => w.code === 'table_year_fallback')).toBe(true);
    expect(res.warnings.some((w) => w.code === 'at_combined_sv_differenz')).toBe(true);
    expect(res.actualNetAnnual).toBeGreaterThan(0);
  });
});
