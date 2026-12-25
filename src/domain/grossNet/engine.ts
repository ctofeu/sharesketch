import type { RulesetWarning } from '../rulesetAdapter';
import {
  estimateChEffectiveTaxRatePct,
  resolveAtGrossNetTable,
  resolveChGrossNetTable,
  resolveDeGrossNetTable,
  type DeGrossNetTable,
} from './tables';
import {
  currencyForCountry,
  type AtGrossNetReliefs,
  type ChGrossNetReliefs,
  type DeGrossNetReliefs,
  type GrossNetInput,
  type GrossNetResult,
  type GrossNetStep,
} from './types';

function round2(value: number): number {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function clampNonNeg(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, value);
}

function resolveSelfEmployedProfit(
  input: GrossNetInput,
  warnings: RulesetWarning[],
): number {
  if (input.mode === 'employed') return 0;
  if (input.selfEmployedProfitMode === 'revenue_minus_expenses') {
    const rev = clampNonNeg(input.selfEmployedRevenueAnnual);
    const exp = clampNonNeg(input.selfEmployedExpensesAnnual);
    return Math.max(0, rev - exp);
  }
  if (input.selfEmployedProfitMode === 'three_year_avg') {
    const years = input.selfEmployedProfitYears;
    if (years && years.length === 3) {
      const avg =
        (clampNonNeg(years[0]) + clampNonNeg(years[1]) + clampNonNeg(years[2])) / 3;
      warnings.push({
        code: 'self_employed_three_year_avg',
        severity: 'info',
        message: 'Self-employed income uses the 3-year arithmetic average.',
        originalTerm: '3-Jahres-Durchschnitt',
      });
      return round2(avg);
    }
  }
  return clampNonNeg(input.selfEmployedProfitAnnual);
}

function computeAtTariffTax(taxableAnnual: number, brackets: readonly { upperBound: number; rate: number }[]): number {
  const base = Math.max(0, taxableAnnual);
  let prevBound = 0;
  let tax = 0;
  for (const bracket of brackets) {
    if (base <= prevBound) break;
    const slice = Math.min(base, bracket.upperBound) - prevBound;
    if (slice > 0) {
      tax += slice * bracket.rate;
    }
    prevBound = bracket.upperBound;
  }
  return tax;
}

function computeAtUnterhaltsabsetzbetragAnnual(
  childrenCount: number,
  monthlyRates: readonly [number, number, number],
): number {
  const count = Math.max(0, Math.floor(childrenCount));
  let monthly = 0;
  for (let i = 0; i < count; i++) {
    monthly += i === 0 ? monthlyRates[0] : i === 1 ? monthlyRates[1] : monthlyRates[2];
  }
  return monthly * 12;
}

function computeAtAvabAnnual(
  childrenCount: number,
  avab: { readonly oneChild: number; readonly twoChildren: number; readonly extraChild: number },
): number {
  const count = Math.max(0, Math.floor(childrenCount));
  if (count <= 0) return 0;
  if (count === 1) return avab.oneChild;
  if (count === 2) return avab.twoChildren;
  return avab.twoChildren + (count - 2) * avab.extraChild;
}

function calculateAtGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveAtGrossNetTable(input.year);
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'info',
      message: `No gross-net table for ${input.year}; using nearest available year ${table.year}.`,
    });
  }

  const at: AtGrossNetReliefs = input.at ?? {
    familienbonusMode: 'none',
    childrenUnder18: 0,
    children18Plus: 0,
    unterhaltsabsetzbetragChildren: 0,
    singleParentCredit: false,
    pendlerpauschaleAnnual: 0,
    pendlereuroAnnual: 0,
    grundfreibetragEnabled: true,
  };

  const employedGross = input.mode === 'self_employed' ? 0 : clampNonNeg(input.employedGrossAnnual);
  const selfProfit = resolveSelfEmployedProfit(input, warnings);
  const grossTotal = round2(employedGross + selfProfit);

  const steps: GrossNetStep[] = [
    { id: 'gross_total', labelKey: 'grossTotal', amountAnnual: grossTotal },
  ];

  // Employed ASVG SV & ongoing vs Sonderzahlungen split
  const payments = input.salaryPaymentsPerYear;
  const sonderMonths = Math.max(0, payments - 12);
  const ongoingGross = payments > 12 ? (employedGross * 12) / payments : employedGross;
  const sonderGross = payments > 12 ? employedGross - ongoingGross : 0;

  let asvgSvOngoing = 0;
  let asvgSvSonder = 0;
  if (employedGross > 0) {
    const ongoingMonthly = ongoingGross / 12;
    if (ongoingMonthly > table.geringfuegigkeitMonthly) {
      const cappedOngoingAnnual = Math.min(ongoingGross, table.hbglMonthly * 12);
      asvgSvOngoing = cappedOngoingAnnual * table.asvgOngoingRate;
      const cappedSonderAnnual = Math.min(sonderGross, table.hbglMonthly * sonderMonths);
      asvgSvSonder = cappedSonderAnnual * table.asvgSonderzahlungRate;
    }
  }

  // Self-employed SVS
  let svsSv = 0;
  let grundfreibetrag = 0;
  if (selfProfit > 0) {
    if (at.grundfreibetragEnabled) {
      grundfreibetrag = Math.min(selfProfit, table.grundfreibetragCapProfit) * table.grundfreibetragRate;
    }
    const svsBase = Math.max(0, selfProfit - grundfreibetrag);
    const cappedSvsBase = Math.min(svsBase, table.svsHbglAnnual);
    svsSv = cappedSvsBase * table.svsRate + table.svsUvAnnual;
  }

  let socialSecurity = asvgSvOngoing + asvgSvSonder + svsSv;
  if (at.customSvAnnual !== undefined && Number.isFinite(at.customSvAnnual)) {
    socialSecurity = Math.max(0, at.customSvAnnual);
  } else if (input.mode === 'combined' && employedGross > 0 && selfProfit > 0) {
    warnings.push({
      code: 'at_combined_sv_differenz',
      severity: 'info',
      message: 'Combined ASVG+SVS income may trigger a Differenzvorschreibung capped at HBGL; adjust custom SV if needed.',
      originalTerm: 'Differenzvorschreibung',
    });
  }
  socialSecurity = round2(socialSecurity);
  steps.push({ id: 'social_security', labelKey: 'socialSecurity', amountAnnual: -socialSecurity });

  // Sonderzahlungen preferential tax (6 % after 620 EUR Freibetrag, within Jahressechstel)
  const sonderNetBeforeTax = Math.max(0, sonderGross - asvgSvSonder);
  const szTax =
    sonderNetBeforeTax <= table.szFreigrenze
      ? 0
      : Math.max(0, sonderNetBeforeTax - table.szFreibetrag) * table.szFlatRate;

  // Regular taxable income base (uses rounded SV so displayed waterfall reconciles to the cent)
  const ongoingSvForTax =
    at.customSvAnnual !== undefined
      ? Math.max(0, socialSecurity - asvgSvSonder)
      : round2(asvgSvOngoing + svsSv);
  const pendlerpauschale = clampNonNeg(at.pendlerpauschaleAnnual);
  const extraDeductible = clampNonNeg(input.extraTaxDeductibleAnnual);
  const taxableBase = round2(
    Math.max(
      0,
      ongoingGross + selfProfit - ongoingSvForTax - grundfreibetrag - pendlerpauschale - extraDeductible,
    ),
  );

  if (grundfreibetrag > 0) {
    steps.push({
      id: 'at_grundfreibetrag',
      labelKey: 'grundfreibetrag',
      amountAnnual: -round2(grundfreibetrag),
      note: '§ 10 EStG (15 %)',
    });
  }
  if (pendlerpauschale > 0) {
    steps.push({
      id: 'at_pendlerpauschale',
      labelKey: 'pendlerpauschale',
      amountAnnual: -round2(pendlerpauschale),
    });
  }
  if (extraDeductible > 0) {
    steps.push({
      id: 'extra_deductible',
      labelKey: 'extraDeductible',
      amountAnnual: -round2(extraDeductible),
    });
  }
  steps.push({ id: 'taxable_base', labelKey: 'taxableBase', amountAnnual: taxableBase });

  const regularTax = computeAtTariffTax(taxableBase, table.brackets);
  const grossTaxTotal = round2(regularTax + szTax);

  // Regular (maintenance-relevant) tax credits
  const vab = employedGross > 0 ? table.vabAnnual : 0;
  const pendlereuro = clampNonNeg(at.pendlereuroAnnual);
  const totalChildrenForAvab = Math.max(0, Math.floor(at.childrenUnder18) + Math.floor(at.children18Plus));
  const avab = at.singleParentCredit ? computeAtAvabAnnual(totalChildrenForAvab, table.avab) : 0;
  const extraCredit = clampNonNeg(input.extraTaxCreditAnnual);

  const regularCreditsRaw = vab + pendlereuro + avab + extraCredit;
  const taxAfterRegularCredits = Math.max(0, regularTax - (vab + pendlereuro + avab + extraCredit));

  // Maintenance-neutral credits (OGH: Familienbonus Plus & Unterhaltsabsetzbetrag)
  const faboFactor =
    at.familienbonusMode === 'full' ? 1 : at.familienbonusMode === 'half' ? 0.5 : 0;
  const faboRaw =
    (Math.max(0, Math.floor(at.childrenUnder18)) * table.familienbonusUnder18 +
      Math.max(0, Math.floor(at.children18Plus)) * table.familienbonus18Plus) *
    faboFactor;
  const faboApplied = round2(Math.min(taxAfterRegularCredits, faboRaw));
  const taxAfterFabo = Math.max(0, taxAfterRegularCredits - faboApplied);

  const uhabRaw = computeAtUnterhaltsabsetzbetragAnnual(
    at.unterhaltsabsetzbetragChildren,
    table.unterhaltsabsetzbetragMonthly,
  );
  const uhabApplied = round2(Math.min(taxAfterFabo, uhabRaw));

  const maintenanceNeutralCredits = round2(faboApplied + uhabApplied);
  const totalCreditsApplied = round2(
    Math.min(regularTax, regularCreditsRaw) + maintenanceNeutralCredits,
  );
  const effectiveTaxForActual = round2(Math.max(0, grossTaxTotal - totalCreditsApplied));

  steps.push({ id: 'income_tax', labelKey: 'incomeTax', amountAnnual: -grossTaxTotal });
  if (totalCreditsApplied > 0) {
    steps.push({ id: 'tax_credits', labelKey: 'taxCredits', amountAnnual: totalCreditsApplied });
  }
  if (faboApplied > 0) {
    steps.push({
      id: 'at_familienbonus',
      labelKey: 'familienbonusPlus',
      amountAnnual: faboApplied,
      note: 'OGH: unterhaltsneutral',
    });
    warnings.push({
      code: 'at_fabo_maintenance_neutral',
      severity: 'info',
      message: 'Familienbonus Plus reduces Kontonetto only and is excluded from maintenance-relevant net (OGH).',
      originalTerm: 'Familienbonus Plus',
    });
  }
  if (uhabApplied > 0) {
    steps.push({
      id: 'at_uhab',
      labelKey: 'unterhaltsabsetzbetrag',
      amountAnnual: uhabApplied,
      note: 'OGH: unterhaltsneutral',
    });
  }

  const actualNetAnnual = round2(Math.max(0, grossTotal - socialSecurity - effectiveTaxForActual));
  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  const maintenanceNetAnnual = round2(
    Math.max(0, actualNetAnnual - maintenanceNeutralCredits + customMaintAdj),
  );
  const maintenanceAdjustmentDeltaAnnual = round2(maintenanceNetAnnual - actualNetAnnual);

  if (customMaintAdj !== 0) {
    steps.push({
      id: 'custom_maint_adj',
      labelKey: 'customMaintenanceAdjustment',
      amountAnnual: round2(customMaintAdj),
    });
  }

  return {
    country: 'AT',
    tableYear: table.year,
    currency: currencyForCountry('AT'),
    grossTotalAnnual: grossTotal,
    socialSecurityAnnual: socialSecurity,
    taxableBaseAnnual: taxableBase,
    incomeTaxAnnual: grossTaxTotal,
    taxCreditsAppliedAnnual: totalCreditsApplied,
    actualNetAnnual,
    actualNetMonthly: round2(actualNetAnnual / 12),
    maintenanceAdjustmentDeltaAnnual,
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    steps,
    warnings,
  };
}

function computeDeEstgTax(zveAnnual: number, table: DeGrossNetTable): number {
  const x = Math.floor(Math.max(0, zveAnnual));
  const e = table.estg;
  if (x <= e.gfb) return 0;
  if (x <= e.z1Max) {
    const y = (x - e.gfb) / 10000;
    return Math.floor((e.z1A * y + e.z1B) * y);
  }
  if (x <= e.z2Max) {
    const z = (x - e.z1Max) / 10000;
    return Math.floor((e.z2A * z + e.z2B) * z + e.z2C);
  }
  if (x <= e.z3Max) {
    return Math.floor(0.42 * x - e.z3Sub);
  }
  return Math.floor(0.45 * x - e.z4Sub);
}

function computeDeSoli(incomeTax: number, table: DeGrossNetTable): number {
  if (incomeTax <= table.soliFreigrenze) return 0;
  const full = incomeTax * table.soliRate;
  const gleitzone = (incomeTax - table.soliFreigrenze) * table.soliGleitzoneRate;
  return Math.min(full, gleitzone);
}

function calculateDeGrossNet(input: GrossNetInput, localRegion?: string): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveDeGrossNetTable(input.year);
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'info',
      message: `No gross-net table for ${input.year}; using nearest available year ${table.year}.`,
    });
  }

  const de: DeGrossNetReliefs = input.de ?? {
    taxClass: 'I',
    singleParentChildren: 1,
    churchTaxRate: 0,
    kvZusatzbeitragPct: table.defaultKvZusatzbeitragPct,
    pvChildrenCount: 0,
    workExpensesMode: 'pauschale_5pct',
    selfEmployedVorsorgeAnnual: 0,
  };

  if (de.taxClass === 'III' || de.taxClass === 'V') {
    warnings.push({
      code: 'de_tax_class_orientation',
      severity: 'info',
      message: `Tax class ${de.taxClass} is shown as orientation; final tax depends on annual joint assessment.`,
      originalTerm: `Steuerklasse ${de.taxClass}`,
    });
  }

  const employedGross = input.mode === 'self_employed' ? 0 : clampNonNeg(input.employedGrossAnnual);
  const selfProfit = resolveSelfEmployedProfit(input, warnings);
  const grossTotal = round2(employedGross + selfProfit);

  const steps: GrossNetStep[] = [
    { id: 'gross_total', labelKey: 'grossTotal', amountAnnual: grossTotal },
  ];

  // Employee SV shares
  let employeeSv = 0;
  if (employedGross > 0) {
    const rvAvBase = Math.min(employedGross, table.bbgRvAvAnnual);
    const kvPvBase = Math.min(employedGross, table.bbgKvPvAnnual);
    const zusatzRate = Math.max(0, Number.isFinite(de.kvZusatzbeitragPct) ? de.kvZusatzbeitragPct : table.defaultKvZusatzbeitragPct) / 100 / 2;
    const isSaxony = localRegion?.trim().toUpperCase() === 'DE-SN';
    const pvBase = isSaxony ? table.pvEmployeeSaxonyRate : table.pvEmployeeBaseRate;
    const childrenCount = Math.max(0, Math.floor(de.pvChildrenCount));
    const pvRate =
      childrenCount === 0
        ? pvBase + table.pvChildlessSurcharge
        : Math.max(0, pvBase - Math.min(4, Math.max(0, childrenCount - 1)) * table.pvExtraChildDiscount);

    employeeSv =
      rvAvBase * (table.rvEmployeeRate + table.avEmployeeRate) +
      kvPvBase * (table.kvEmployeeBaseRate + zusatzRate + pvRate);
  }

  const selfVorsorge = input.mode === 'employed' ? 0 : clampNonNeg(de.selfEmployedVorsorgeAnnual);
  const socialSecurity = round2(employeeSv + selfVorsorge);
  steps.push({ id: 'social_security', labelKey: 'socialSecurity', amountAnnual: -socialSecurity });

  const pauschbetrag = employedGross > 0 ? table.arbeitnehmerPauschbetrag : 0;
  const entlastungsbetrag =
    de.taxClass === 'II'
      ? table.entlastungsbetragBase +
        Math.max(0, Math.floor(de.singleParentChildren) - 1) * table.entlastungsbetragExtraChild
      : 0;
  const extraDeductible = clampNonNeg(input.extraTaxDeductibleAnnual);

  const taxableBase = round2(
    Math.max(0, grossTotal - socialSecurity - pauschbetrag - entlastungsbetrag - extraDeductible),
  );
  if (entlastungsbetrag > 0) {
    steps.push({
      id: 'de_entlastungsbetrag',
      labelKey: 'entlastungsbetrag',
      amountAnnual: -entlastungsbetrag,
      note: '§ 24b EStG (StKl II)',
    });
  }
  if (extraDeductible > 0) {
    steps.push({
      id: 'extra_deductible',
      labelKey: 'extraDeductible',
      amountAnnual: -round2(extraDeductible),
    });
  }
  steps.push({ id: 'taxable_base', labelKey: 'taxableBase', amountAnnual: taxableBase });

  const estgTax = computeDeEstgTax(taxableBase, table);
  const soli = computeDeSoli(estgTax, table);
  const churchTax = estgTax * (de.churchTaxRate / 100);
  const incomeTaxGross = round2(estgTax + soli + churchTax);
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));

  steps.push({ id: 'income_tax', labelKey: 'incomeTax', amountAnnual: -incomeTaxGross });
  if (creditsApplied > 0) {
    steps.push({ id: 'tax_credits', labelKey: 'taxCredits', amountAnnual: creditsApplied });
  }

  const actualNetAnnual = round2(Math.max(0, grossTotal - socialSecurity - effectiveTax));

  // Berufsbedingte Aufwendungen (5 % clamped 600..1,800 €/yr) for maintenance-relevant net
  let workExpenses = 0;
  if (de.workExpensesMode === 'pauschale_5pct' && employedGross > 0) {
    const raw5 = actualNetAnnual * table.workExpensesRate;
    workExpenses = Math.min(
      table.workExpensesMaxAnnual,
      Math.max(table.workExpensesMinAnnual, raw5),
    );
  } else if (de.workExpensesMode === 'custom') {
    workExpenses = clampNonNeg(de.customWorkExpensesAnnual);
  }
  workExpenses = round2(workExpenses);

  if (workExpenses > 0) {
    steps.push({
      id: 'de_work_expenses',
      labelKey: 'workExpenses',
      amountAnnual: -workExpenses,
      note: de.workExpensesMode === 'pauschale_5pct' ? '5 % (50–150 €/Mo)' : undefined,
    });
  }

  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  if (customMaintAdj !== 0) {
    steps.push({
      id: 'custom_maint_adj',
      labelKey: 'customMaintenanceAdjustment',
      amountAnnual: round2(customMaintAdj),
    });
  }

  const maintenanceNetAnnual = round2(Math.max(0, actualNetAnnual - workExpenses + customMaintAdj));
  const maintenanceAdjustmentDeltaAnnual = round2(maintenanceNetAnnual - actualNetAnnual);

  return {
    country: 'DE',
    tableYear: table.year,
    currency: currencyForCountry('DE'),
    grossTotalAnnual: grossTotal,
    socialSecurityAnnual: socialSecurity,
    taxableBaseAnnual: taxableBase,
    incomeTaxAnnual: incomeTaxGross,
    taxCreditsAppliedAnnual: creditsApplied,
    actualNetAnnual,
    actualNetMonthly: round2(actualNetAnnual / 12),
    maintenanceAdjustmentDeltaAnnual,
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    steps,
    warnings,
  };
}

function calculateChSelfEmployedAhv(
  profit: number,
  table: {
    readonly selfEmployedMinThreshold: number;
    readonly selfEmployedMinContribution: number;
    readonly selfEmployedMaxThreshold: number;
    readonly selfEmployedFullRate: number;
    readonly selfEmployedScaleStartRate: number;
    readonly selfEmployedScaleEndRate: number;
  },
): number {
  if (profit <= 0) return 0;
  if (profit < table.selfEmployedMinThreshold) return table.selfEmployedMinContribution;
  if (profit >= table.selfEmployedMaxThreshold) return profit * table.selfEmployedFullRate;
  const ratio =
    (profit - table.selfEmployedMinThreshold) /
    (table.selfEmployedMaxThreshold - table.selfEmployedMinThreshold);
  const rate =
    table.selfEmployedScaleStartRate +
    ratio * (table.selfEmployedScaleEndRate - table.selfEmployedScaleStartRate);
  return profit * rate;
}

function calculateChGrossNet(input: GrossNetInput, localRegion?: string): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveChGrossNetTable(input.year);
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'info',
      message: `No gross-net table for ${input.year}; using nearest available year ${table.year}.`,
    });
  }

  const ch: ChGrossNetReliefs = input.ch ?? {
    ageBand: '35_44',
    pillar3aAnnual: 0,
    childTaxDeductionChildren: 0,
  };

  const employedGross = input.mode === 'self_employed' ? 0 : clampNonNeg(input.employedGrossAnnual);
  const selfProfit = resolveSelfEmployedProfit(input, warnings);
  const grossTotal = round2(employedGross + selfProfit);

  const steps: GrossNetStep[] = [
    { id: 'gross_total', labelKey: 'grossTotal', amountAnnual: grossTotal },
  ];

  // Employed 1st & 2nd pillar
  const ahvEmployee = employedGross * table.ahvEmployeeRate;
  const alvEmployee = Math.min(employedGross, table.alvMaxAnnual) * table.alvEmployeeRate;
  let bvgEmployee = 0;
  const hasBvg =
    ch.customBvgAnnual !== undefined
      ? ch.customBvgAnnual > 0
      : employedGross >= table.bvgEntryThreshold;
  if (ch.customBvgAnnual !== undefined && Number.isFinite(ch.customBvgAnnual)) {
    bvgEmployee = Math.max(0, ch.customBvgAnnual);
  } else if (employedGross >= table.bvgEntryThreshold) {
    const rawCoordinated = Math.min(employedGross, table.bvgMaxSalary) - table.bvgCoordinationDeduction;
    const coordinated = Math.min(
      table.bvgMaxCoordinated,
      Math.max(table.bvgMinCoordinated, rawCoordinated),
    );
    const ageRate = table.bvgAgeRates[ch.ageBand] ?? 0.05;
    bvgEmployee = coordinated * (ageRate + table.bvgRiskRate);
  }

  // Self-employed AHV/IV/EO (sinkende Beitragsskala, no ALV)
  const ahvSelf = calculateChSelfEmployedAhv(selfProfit, table);

  const socialSecurity = round2(ahvEmployee + alvEmployee + bvgEmployee + ahvSelf);
  steps.push({ id: 'social_security', labelKey: 'socialSecurity', amountAnnual: -socialSecurity });

  // Pillar 3a cap & child deduction
  const pillar3aCap = hasBvg
    ? table.pillar3aCapWithBvg
    : Math.min(table.pillar3aCapWithoutBvg, grossTotal * table.pillar3aRateWithoutBvg);
  const pillar3a = Math.min(clampNonNeg(ch.pillar3aAnnual), pillar3aCap);
  const childDeduction =
    Math.max(0, Math.floor(ch.childTaxDeductionChildren)) * table.childTaxDeductionDefault;
  const extraDeductible = clampNonNeg(input.extraTaxDeductibleAnnual);

  const taxableBase = round2(
    Math.max(0, grossTotal - socialSecurity - pillar3a - childDeduction - extraDeductible),
  );
  if (pillar3a > 0) {
    steps.push({
      id: 'ch_pillar_3a',
      labelKey: 'pillar3a',
      amountAnnual: -round2(pillar3a),
    });
  }
  if (childDeduction > 0) {
    steps.push({
      id: 'ch_child_deduction',
      labelKey: 'childDeduction',
      amountAnnual: -round2(childDeduction),
    });
  }
  if (extraDeductible > 0) {
    steps.push({
      id: 'extra_deductible',
      labelKey: 'extraDeductible',
      amountAnnual: -round2(extraDeductible),
    });
  }
  steps.push({ id: 'taxable_base', labelKey: 'taxableBase', amountAnnual: taxableBase });

  const hasManualRate =
    ch.effectiveTaxRatePct !== undefined && Number.isFinite(ch.effectiveTaxRatePct);
  const taxRatePct = hasManualRate
    ? Math.min(60, Math.max(0, ch.effectiveTaxRatePct as number))
    : estimateChEffectiveTaxRatePct(taxableBase, localRegion);

  if (!hasManualRate) {
    warnings.push({
      code: 'ch_tax_estimate_hint',
      severity: 'info',
      message: `Using indicative effective tax rate (${taxRatePct} %). Enter your municipal rate to refine.`,
      originalTerm: 'Effektiver Steuersatz (Schätzung)',
    });
  }

  const incomeTaxGross = round2(taxableBase * (taxRatePct / 100));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));

  steps.push({
    id: 'income_tax',
    labelKey: 'incomeTax',
    amountAnnual: -incomeTaxGross,
    note: `${taxRatePct.toFixed(1)} %`,
  });
  if (creditsApplied > 0) {
    steps.push({ id: 'tax_credits', labelKey: 'taxCredits', amountAnnual: creditsApplied });
  }

  const actualNetAnnual = round2(Math.max(0, grossTotal - socialSecurity - effectiveTax));
  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  if (customMaintAdj !== 0) {
    steps.push({
      id: 'custom_maint_adj',
      labelKey: 'customMaintenanceAdjustment',
      amountAnnual: round2(customMaintAdj),
    });
  }
  const maintenanceNetAnnual = round2(Math.max(0, actualNetAnnual + customMaintAdj));
  const maintenanceAdjustmentDeltaAnnual = round2(maintenanceNetAnnual - actualNetAnnual);

  return {
    country: 'CH',
    tableYear: table.year,
    currency: currencyForCountry('CH'),
    grossTotalAnnual: grossTotal,
    socialSecurityAnnual: socialSecurity,
    taxableBaseAnnual: taxableBase,
    incomeTaxAnnual: incomeTaxGross,
    taxCreditsAppliedAnnual: creditsApplied,
    actualNetAnnual,
    actualNetMonthly: round2(actualNetAnnual / 12),
    maintenanceAdjustmentDeltaAnnual,
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    steps,
    warnings,
  };
}

/**
 * Pure, deterministic gross-to-net calculator for AT, DE, and CH.
 * Separates take-home Kontonetto from maintenance-relevant net income.
 */
export function calculateGrossNet(
  input: GrossNetInput,
  localRegion?: string,
): GrossNetResult {
  if (input.country === 'DE') return calculateDeGrossNet(input, localRegion);
  if (input.country === 'CH') return calculateChGrossNet(input, localRegion);
  return calculateAtGrossNet(input);
}
