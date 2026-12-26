import { describe, expect, it } from 'vitest';
import { calculateGrossNet } from '../engine';
import { estimateChEffectiveTaxRatePct } from '../tables';
import { convertCurrencyAmount, type GrossNetInput } from '../types';

function makeInput(overrides: Partial<GrossNetInput>): GrossNetInput {
  return {
    country: 'AT',
    year: 2026,
    positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 0, multiplier: 14 }],
    extraTaxDeductibleAnnual: 0,
    extraTaxCreditAnnual: 0,
    customMaintenanceAdjustmentAnnual: 0,
    ...overrides,
  };
}

describe('calculateGrossNet (position-based AT/DE/CH)', () => {
  it('AT employed (4,000 × 14) with Familienbonus Plus 50 % + Unterhaltsabsetzbetrag separates Kontonetto from maintenance net', () => {
    const res = calculateGrossNet(
      makeInput({
        country: 'AT',
        year: 2026,
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 4000, multiplier: 14 }],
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
    expect(res.positionResults).toHaveLength(1);
    expect(res.positionResults[0].sharePct).toBe(100);
    expect(res.warnings.some((w) => w.code === 'at_fabo_maintenance_neutral')).toBe(true);
  });

  it('supports mixed part-year AT positions (employed + childcare benefit + self-employed) with shares summing to ~100 %', () => {
    const res = calculateGrossNet(
      makeInput({
        country: 'AT',
        year: 2026,
        positions: [
          { id: 'pos_1', kind: 'employed', basis: 'gross', amount: 3000, multiplier: 7 },
          { id: 'pos_2', kind: 'childcare_benefit', basis: 'net', amount: 1400, multiplier: 6 },
          { id: 'pos_3', kind: 'self_employed', basis: 'gross', amount: 6000, multiplier: 1 },
        ],
        at: {
          familienbonusMode: 'none',
          childrenUnder18: 1,
          children18Plus: 0,
          unterhaltsabsetzbetragChildren: 0,
          singleParentCredit: false,
          pendlerpauschaleAnnual: 0,
          pendlereuroAnnual: 0,
          grundfreibetragEnabled: true,
        },
      }),
    );

    expect(res.positionResults).toHaveLength(3);
    const kbg = res.positionResults.find((p) => p.id === 'pos_2');
    expect(kbg?.netContributionAnnual).toBe(8400);
    expect(kbg?.socialSecurityAnnual).toBe(0);
    expect(kbg?.taxAnnual).toBe(0);

    const sumNet = res.positionResults.reduce((acc, p) => acc + p.netContributionAnnual, 0);
    expect(sumNet).toBeCloseTo(res.maintenanceNetAnnual, 2);

    const sumShares = res.positionResults.reduce((acc, p) => acc + p.sharePct, 0);
    expect(Math.abs(sumShares - 100)).toBeLessThanOrEqual(0.2);

    expect(res.warnings.some((w) => w.code === 'benefit_progression_hint')).toBe(true);
    expect(res.warnings.some((w) => w.code === 'at_combined_sv_differenz')).toBe(true);
  });

  it('AT self-employed (60,000 × 1) applies SVS 26.83 % + UV fixed and 15 % Grundfreibetrag capped at 4,950 EUR', () => {
    const res = calculateGrossNet(
      makeInput({
        country: 'AT',
        year: 2026,
        positions: [{ id: 'pos_1', kind: 'self_employed', basis: 'gross', amount: 60000, multiplier: 1 }],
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

    const expectedSvs = (60000 - 4950) * 0.2683 + 155.4;
    expect(res.grossTotalAnnual).toBe(60000);
    expect(res.socialSecurityAnnual).toBeCloseTo(expectedSvs, 2);
    expect(res.taxableBaseAnnual).toBeCloseTo(60000 - res.socialSecurityAnnual - 4950, 2);
    expect(res.actualNetAnnual).toBe(res.maintenanceNetAnnual);
    expect(res.positionResults[0].sharePct).toBe(100);
  });

  it('DE employed (4,500 × 12) StKl II applies § 24b Entlastungsbetrag, 5 % work expenses, and DE-SN Saxony PV split', () => {
    const baseDe = makeInput({
      country: 'DE',
      year: 2026,
      positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 4500, multiplier: 12 }],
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
    expect(regular.maintenanceNetAnnual).toBeLessThan(regular.actualNetAnnual);
    const delta = regular.actualNetAnnual - regular.maintenanceNetAnnual;
    expect(delta).toBeGreaterThanOrEqual(600);
    expect(delta).toBeLessThanOrEqual(1800);
    expect(saxony.socialSecurityAnnual).toBeCloseTo(regular.socialSecurityAnnual + 54000 * 0.005, 1);
  });

  it('CH employed (7,384.62 × 13 ≈ 96,000) computes AHV/ALV/BVG, caps Säule 3a, uses CH-ZH estimate, and respects manual override', () => {
    const estimated = calculateGrossNet(
      makeInput({
        country: 'CH',
        year: 2026,
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 7384.62, multiplier: 13 }],
        ch: {
          ageBand: '35_44',
          pillar3aAnnual: 9000, // caps at 7,258 with BVG
          childTaxDeductionChildren: 1,
        },
      }),
      'CH-ZH',
    );

    expect(estimated.currency).toBe('CHF');
    expect(estimated.grossTotalAnnual).toBeCloseTo(96000.06, 2);
    // AHV 5.3 % + ALV 1.1 % + BVG (64,260 * 0.06 = 3,855.60) ≈ 9,999.60
    expect(estimated.socialSecurityAnnual).toBeCloseTo(9999.6, 1);
    expect(estimated.taxableBaseAnnual).toBeCloseTo(
      estimated.grossTotalAnnual - estimated.socialSecurityAnnual - 7258 - 6700,
      2,
    );
    expect(estimated.warnings.some((w) => w.code === 'ch_tax_estimate_hint')).toBe(true);

    const overridden = calculateGrossNet(
      makeInput({
        country: 'CH',
        year: 2026,
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 7384.62, multiplier: 13 }],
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

  it('passes direct-net positions through 1:1 without SV/tax deduction and emits table_year_fallback', () => {
    const res = calculateGrossNet(
      makeInput({
        country: 'AT',
        year: 2029,
        positions: [
          { id: 'pos_1', kind: 'unemployment_benefit', basis: 'net', amount: 1500, multiplier: 4.5 },
        ],
      }),
    );

    expect(res.tableYear).toBe(2026);
    expect(res.warnings.some((w) => w.code === 'table_year_fallback')).toBe(true);
    expect(res.socialSecurityAnnual).toBe(0);
    expect(res.incomeTaxAnnual).toBe(0);
    expect(res.maintenanceNetAnnual).toBe(6750);
    expect(res.positionResults[0].netContributionAnnual).toBe(6750);
    expect(res.positionResults[0].sharePct).toBe(100);
  });

  it('converts mixed EUR/CHF positions cleanly using chfToEurRate without summing mismatched currencies', () => {
    const res = calculateGrossNet(
      makeInput({
        country: 'AT',
        year: 2026,
        chfToEurRate: 1.05,
        positions: [
          { id: 'pos_1', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 6, currency: 'EUR' },
          { id: 'pos_2', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 6, currency: 'CHF' },
        ],
      }),
    );

    // 6,000 EUR + (6,000 CHF * 1.05 = 6,300 EUR) = 12,300 EUR
    expect(res.currency).toBe('EUR');
    expect(res.maintenanceNetAnnual).toBeCloseTo(12300, 2);
    expect(res.warnings.some((w) => w.code === 'gross_net_fx_applied')).toBe(true);
    expect(convertCurrencyAmount(12300, 'EUR', 'CHF', 1.05)).toBeCloseTo(11714.29, 2);
  });

  it('converts USD and GBP positions cleanly in AT (EUR) and CH (CHF via EUR pivot)', () => {
    const atRes = calculateGrossNet(
      makeInput({
        country: 'AT',
        year: 2026,
        fxRatesToEur: { USD: 0.9, GBP: 1.2 },
        positions: [
          { id: 'pos_1', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 1, currency: 'EUR' },
          { id: 'pos_2', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 1, currency: 'USD' },
          { id: 'pos_3', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 1, currency: 'GBP' },
        ],
      }),
    );
    // 1000 + 900 + 1200 = 3100 EUR
    expect(atRes.maintenanceNetAnnual).toBeCloseTo(3100, 2);
    expect(atRes.warnings.find((w) => w.code === 'gross_net_fx_applied')?.params?.currencies).toBe(
      'USD, GBP',
    );

    const chRes = calculateGrossNet(
      makeInput({
        country: 'CH',
        year: 2026,
        chfToEurRate: 1.05,
        fxRatesToEur: { USD: 0.84, GBP: 1.26 },
        positions: [
          { id: 'pos_1', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 1, currency: 'USD' }, // 840 EUR -> 800 CHF
          { id: 'pos_2', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 1, currency: 'GBP' }, // 1260 EUR -> 1200 CHF
        ],
      }),
    );
    expect(chRes.currency).toBe('CHF');
    expect(chRes.maintenanceNetAnnual).toBeCloseTo(2000, 2);
    expect(chRes.warnings.find((w) => w.code === 'gross_net_fx_applied')?.params?.currencies).toBe(
      'CHF, USD, GBP',
    );
  });

  it('orders indicative CH cantonal tax rates monotonically (ZG < LU < ZH < BE < GE)', () => {
    const zg = estimateChEffectiveTaxRatePct(100000, 'CH-ZG');
    const lu = estimateChEffectiveTaxRatePct(100000, 'CH-LU');
    const zh = estimateChEffectiveTaxRatePct(100000, 'CH-ZH');
    const be = estimateChEffectiveTaxRatePct(100000, 'CH-BE');
    const ge = estimateChEffectiveTaxRatePct(100000, 'CH-GE');
    expect(zg).toBeLessThan(lu);
    expect(lu).toBeLessThan(zh);
    expect(zh).toBeLessThan(be);
    expect(be).toBeLessThan(ge);
  });

  it('computes UK (GBP) PAYE & NI with personal allowance taper over 100k', () => {
    const mid = calculateGrossNet(
      makeInput({
        country: 'UK',
        year: 2026,
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 5000, multiplier: 12 }],
      }),
    );
    expect(mid.currency).toBe('GBP');
    expect(mid.socialSecurityAnnual).toBeGreaterThan(3000);
    expect(mid.incomeTaxAnnual).toBeGreaterThan(10000);
    expect(mid.warnings.some((w) => w.code === 'uk_gn_orientation_hint')).toBe(true);

    const high = calculateGrossNet(
      makeInput({
        country: 'UK',
        year: 2026,
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 11000, multiplier: 12 }],
      }),
    );
    // Personal allowance fully tapered above £125,140
    expect(high.taxableBaseAnnual).toBe(132000);
  });

  it('computes US (USD) Federal tax + FICA and Head of Household benefit', () => {
    const single = calculateGrossNet(
      makeInput({
        country: 'US',
        year: 2026,
        us: { headOfHousehold: false },
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 7500, multiplier: 12 }],
      }),
    );
    const hoh = calculateGrossNet(
      makeInput({
        country: 'US',
        year: 2026,
        us: { headOfHousehold: true },
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 7500, multiplier: 12 }],
      }),
    );
    expect(single.currency).toBe('USD');
    expect(single.warnings.some((w) => w.code === 'us_gn_state_tax_hint')).toBe(true);
    expect(hoh.incomeTaxAnnual).toBeLessThan(single.incomeTaxAnnual);
    expect(hoh.maintenanceNetAnnual).toBeGreaterThan(single.maintenanceNetAnnual);
  });

  it('computes FR (EUR) cotisations + quotient familial child parts', () => {
    const noKids = calculateGrossNet(
      makeInput({
        country: 'FR',
        year: 2026,
        fr: { childParts: 0 },
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 5000, multiplier: 12 }],
      }),
    );
    const withKids = calculateGrossNet(
      makeInput({
        country: 'FR',
        year: 2026,
        fr: { childParts: 1 },
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 5000, multiplier: 12 }],
      }),
    );
    expect(noKids.currency).toBe('EUR');
    expect(noKids.warnings.some((w) => w.code === 'fr_gn_quotient_hint')).toBe(true);
    expect(withKids.incomeTaxAnnual).toBeLessThan(noKids.incomeTaxAnnual);
  });

  it('computes NL (EUR) Box 1 with heffingskortingen and self-employed deductions', () => {
    const emp = calculateGrossNet(
      makeInput({
        country: 'NL',
        year: 2026,
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 5000, multiplier: 12 }],
      }),
    );
    const se = calculateGrossNet(
      makeInput({
        country: 'NL',
        year: 2026,
        positions: [{ id: 'pos_1', kind: 'self_employed', basis: 'gross', amount: 60000, multiplier: 1 }],
      }),
    );
    expect(emp.currency).toBe('EUR');
    expect(emp.taxCreditsAppliedAnnual).toBeGreaterThan(3000);
    expect(emp.warnings.some((w) => w.code === 'nl_gn_korting_hint')).toBe(true);
    expect(se.taxableBaseAnnual).toBeLessThan(emp.taxableBaseAnnual);
  });

  it('converts CAD and AUD positions cleanly in EUR calculation', () => {
    const res = calculateGrossNet(
      makeInput({
        country: 'AT',
        year: 2026,
        fxRatesToEur: { CAD: 0.7, AUD: 0.6 },
        positions: [
          { id: 'pos_1', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 1, currency: 'CAD' },
          { id: 'pos_2', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 1, currency: 'AUD' },
        ],
      }),
    );
    expect(res.maintenanceNetAnnual).toBeCloseTo(1300, 2);
    expect(res.warnings.find((w) => w.code === 'gross_net_fx_applied')?.params?.currencies).toBe(
      'CAD, AUD',
    );
  });

  it('computes CA (CAD) federal tax + CPP/EI and AU (AUD) ATO + LITO + Medicare Levy', () => {
    const caEmp = calculateGrossNet(
      makeInput({
        country: 'CA',
        year: 2026,
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 6500, multiplier: 12 }],
      }),
    );
    expect(caEmp.currency).toBe('CAD');
    expect(caEmp.socialSecurityAnnual).toBeGreaterThan(4000);
    expect(caEmp.incomeTaxAnnual).toBeGreaterThan(9000);
    expect(caEmp.warnings.some((w) => w.code === 'ca_gn_provincial_hint')).toBe(true);

    const auEmp = calculateGrossNet(
      makeInput({
        country: 'AU',
        year: 2026,
        positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 7500, multiplier: 12 }],
      }),
    );
    expect(auEmp.currency).toBe('AUD');
    expect(auEmp.incomeTaxAnnual).toBeGreaterThan(15000);
    expect(auEmp.warnings.some((w) => w.code === 'au_gn_orientation_hint')).toBe(true);
  });

  it('computes ES, DK, SE, NO, and FI native gross-to-net calculations', () => {
    const es = calculateGrossNet(makeInput({ country: 'ES', year: 2026, positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 3000, multiplier: 14 }] }));
    expect(es.currency).toBe('EUR');
    expect(es.warnings.some((w) => w.code === 'es_gn_irpf_hint')).toBe(true);
    expect(es.maintenanceNetAnnual).toBeGreaterThan(25000);

    const dk = calculateGrossNet(makeInput({ country: 'DK', year: 2026, positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 45000, multiplier: 12 }] }));
    expect(dk.currency).toBe('DKK');
    expect(dk.warnings.some((w) => w.code === 'dk_gn_municipal_hint')).toBe(true);
    expect(dk.socialSecurityAnnual).toBeCloseTo(43200, 2);

    const se = calculateGrossNet(makeInput({ country: 'SE', year: 2026, positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 45000, multiplier: 12 }] }));
    expect(se.currency).toBe('SEK');
    expect(se.taxCreditsAppliedAnnual).toBeGreaterThan(20000);
    expect(se.warnings.some((w) => w.code === 'se_gn_municipal_hint')).toBe(true);

    const no = calculateGrossNet(makeInput({ country: 'NO', year: 2026, positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 55000, multiplier: 12 }] }));
    expect(no.currency).toBe('NOK');
    expect(no.socialSecurityAnnual).toBeGreaterThan(40000);
    expect(no.warnings.some((w) => w.code === 'no_gn_orientation_hint')).toBe(true);

    const fi = calculateGrossNet(makeInput({ country: 'FI', year: 2026, positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: 4000, multiplier: 12 }] }));
    expect(fi.currency).toBe('EUR');
    expect(fi.warnings.some((w) => w.code === 'fi_gn_municipal_hint')).toBe(true);
    expect(fi.maintenanceNetAnnual).toBeGreaterThan(28000);
  });

  it('computes BE, IT, LU, LI, IE, and NZ native gross-to-net calculations with progressive monotonicity', () => {
    const cases = [
      { country: 'BE' as const, currency: 'EUR', code: 'be_gn_municipal_hint', low: 2500, high: 5500, mult: 13 },
      { country: 'IT' as const, currency: 'EUR', code: 'it_gn_irpef_hint', low: 2200, high: 5000, mult: 13 },
      { country: 'LU' as const, currency: 'EUR', code: 'lu_gn_class1_hint', low: 3500, high: 7500, mult: 12 },
      { country: 'LI' as const, currency: 'CHF', code: 'li_gn_orientation_hint', low: 4500, high: 9000, mult: 13 },
      { country: 'IE' as const, currency: 'EUR', code: 'ie_gn_paye_usc_hint', low: 3000, high: 6500, mult: 12 },
      { country: 'NZ' as const, currency: 'NZD', code: 'nz_gn_paye_acc_hint', low: 4000, high: 9000, mult: 12 },
    ];
    for (const c of cases) {
      const lowRes = calculateGrossNet(
        makeInput({
          country: c.country,
          year: 2026,
          positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: c.low, multiplier: c.mult }],
        }),
      );
      const highRes = calculateGrossNet(
        makeInput({
          country: c.country,
          year: 2026,
          positions: [{ id: 'pos_1', kind: 'employed', basis: 'gross', amount: c.high, multiplier: c.mult }],
        }),
      );
      expect(lowRes.currency).toBe(c.currency);
      expect(lowRes.warnings.some((w) => w.code === c.code)).toBe(true);
      expect(lowRes.maintenanceNetAnnual).toBeGreaterThan(0);
      expect(lowRes.maintenanceNetAnnual).toBeLessThan(lowRes.grossTotalAnnual);
      expect(highRes.maintenanceNetAnnual).toBeGreaterThan(lowRes.maintenanceNetAnnual);
      expect(highRes.incomeTaxAnnual / highRes.grossTotalAnnual).toBeGreaterThan(
        lowRes.incomeTaxAnnual / lowRes.grossTotalAnnual,
      );
    }
  });
});
