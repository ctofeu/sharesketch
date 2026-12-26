import type { RulesetWarning } from '../rulesetAdapter';
import { EU_STANDARD_GROSS_NET_TABLES } from './euStandardTables';
import { calculateStandardGrossNet } from './standardEngine';
import {
  estimateChEffectiveTaxRatePct,
  resolveAtGrossNetTable,
  resolveAuGrossNetTable,
  resolveBaGrossNetTable,
  resolveBeGrossNetTable,
  resolveCaGrossNetTable,
  resolveChGrossNetTable,
  resolveDeGrossNetTable,
  resolveDkGrossNetTable,
  resolveEsGrossNetTable,
  resolveFiGrossNetTable,
  resolveFrGrossNetTable,
  resolveHrGrossNetTable,
  resolveIeGrossNetTable,
  resolveIsGrossNetTable,
  resolveItGrossNetTable,
  resolveLiGrossNetTable,
  resolveLuGrossNetTable,
  resolveMeGrossNetTable,
  resolveMtGrossNetTable,
  resolveNlGrossNetTable,
  resolveNoGrossNetTable,
  resolveNzGrossNetTable,
  resolveRsGrossNetTable,
  resolveSeGrossNetTable,
  resolveSiGrossNetTable,
  resolveUkGrossNetTable,
  resolveUsGrossNetTable,
  type DeGrossNetTable,
} from './tables';
import {
  convertCurrencyAmount,
  currencyForCountry,
  GROSS_NET_POSITION_CURRENCIES,
  resolveAllFxRatesToEur,
  type AtGrossNetReliefs,
  type ChGrossNetReliefs,
  type DeGrossNetReliefs,
  type GrossNetCurrency,
  type GrossNetForeignCurrency,
  type GrossNetInput,
  type GrossNetPosition,
  type GrossNetPositionCurrency,
  type GrossNetPositionResult,
  type GrossNetResult,
} from './types';

function round2(value: number): number {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function round1(value: number): number {
  const rounded = Math.round(value * 10) / 10;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function clampNonNeg(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, value);
}

interface PositionWork {
  pos: GrossNetPosition;
  posCurrency: GrossNetPositionCurrency;
  unitAmountCalc: number;
  rawAnnual: number;
  isDirectNet: boolean;
  sv: number;
  szTaxable: number;
  szTax: number;
  regularTaxable: number;
  regularTax: number;
  workExpenses: number;
}

function initWork(
  pos: GrossNetPosition,
  calcCurrency: GrossNetCurrency,
  fxRates: Readonly<Record<GrossNetForeignCurrency, number>>,
): PositionWork {
  const amount = clampNonNeg(pos.amount);
  const multiplier = clampNonNeg(pos.multiplier);
  const posCurrency: GrossNetPositionCurrency = pos.currency ?? calcCurrency;
  const rawOriginalAnnual = round2(amount * multiplier);
  const rawAnnual = convertCurrencyAmount(rawOriginalAnnual, posCurrency, calcCurrency, fxRates);
  const unitAmountCalc = convertCurrencyAmount(amount, posCurrency, calcCurrency, fxRates);
  const isDirectNet = pos.basis === 'net' || pos.kind === 'other_net';
  return {
    pos,
    posCurrency,
    unitAmountCalc,
    rawAnnual,
    isDirectNet,
    sv: 0,
    szTaxable: 0,
    szTax: 0,
    regularTaxable: 0,
    regularTax: 0,
    workExpenses: 0,
  };
}

function maybeWarnMixedCurrency(
  works: PositionWork[],
  calcCurrency: GrossNetCurrency,
  fxRates: Readonly<Record<GrossNetForeignCurrency, number>>,
  warnings: RulesetWarning[],
): void {
  const mismatched = works.filter((w) => w.posCurrency !== calcCurrency && w.rawAnnual > 0);
  if (mismatched.length === 0) return;

  const foreignSet = new Set<GrossNetForeignCurrency>();
  if (calcCurrency === 'CHF') foreignSet.add('CHF');
  for (const w of mismatched) {
    if (w.posCurrency !== 'EUR') foreignSet.add(w.posCurrency);
  }
  const usedForeign = GROSS_NET_POSITION_CURRENCIES.filter(
    (c): c is GrossNetForeignCurrency => c !== 'EUR' && foreignSet.has(c),
  );
  const currenciesStr = usedForeign.join(', ');
  const onlyChf = usedForeign.length === 1 && usedForeign[0] === 'CHF';

  warnings.push({
    code: 'gross_net_fx_applied',
    severity: 'info',
    message: onlyChf
      ? `Mixed position currencies were converted into ${calcCurrency} using 1 CHF = ${fxRates.CHF} EUR.`
      : `Mixed position currencies (${currenciesStr}) were converted into ${calcCurrency}.`,
    originalTerm: 'Wechselkurs',
    params: { currency: calcCurrency, fxRate: fxRates.CHF, currencies: currenciesStr },
  });
}

function finalizePositions(
  works: PositionWork[],
): { positionResults: GrossNetPositionResult[]; sumPosNet: number } {
  const preliminary = works.map((w) => {
    const netContributionAnnual = w.isDirectNet
      ? w.rawAnnual
      : round2(Math.max(0, w.rawAnnual - w.sv - w.szTax - w.regularTax - w.workExpenses));
    return { w, netContributionAnnual };
  });

  const sumPosNet = round2(
    preliminary.reduce((acc, item) => acc + item.netContributionAnnual, 0),
  );

  const positionResults: GrossNetPositionResult[] = preliminary.map(({ w, netContributionAnnual }) => ({
    id: w.pos.id,
    kind: w.pos.kind,
    basis: w.pos.basis,
    amount: clampNonNeg(w.pos.amount),
    multiplier: clampNonNeg(w.pos.multiplier),
    currency: w.posCurrency,
    rawAnnual: w.rawAnnual,
    socialSecurityAnnual: round2(w.sv),
    taxAnnual: round2(w.szTax + w.regularTax),
    netContributionAnnual,
    netContributionMonthly: round2(netContributionAnnual / 12),
    sharePct: sumPosNet > 0 ? round1((netContributionAnnual / sumPosNet) * 100) : 0,
  }));

  return { positionResults, sumPosNet };
}

function attributeByWeight(
  items: PositionWork[],
  getWeight: (w: PositionWork) => number,
  totalAmount: number,
  apply: (w: PositionWork, share: number) => void,
): void {
  if (totalAmount <= 0) return;
  const totalWeight = items.reduce((acc, w) => acc + Math.max(0, getWeight(w)), 0);
  if (totalWeight <= 0) return;
  for (const w of items) {
    const wt = Math.max(0, getWeight(w));
    if (wt > 0) apply(w, (totalAmount * wt) / totalWeight);
  }
}

function computeAtTariffTax(
  taxableAnnual: number,
  brackets: readonly { upperBound: number; rate: number }[],
): number {
  const base = Math.max(0, taxableAnnual);
  let prevBound = 0;
  let tax = 0;
  for (const bracket of brackets) {
    if (base <= prevBound) break;
    const slice = Math.min(base, bracket.upperBound) - prevBound;
    if (slice > 0) tax += slice * bracket.rate;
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
      params: { year: input.year, tableYear: table.year },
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

  const calcCurrency = currencyForCountry('AT');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  const employedGrossWorks = works.filter((w) => !w.isDirectNet && w.pos.kind === 'employed');
  const selfGrossWorks = works.filter((w) => !w.isDirectNet && w.pos.kind === 'self_employed');
  const otherGrossWorks = works.filter(
    (w) => !w.isDirectNet && w.pos.kind !== 'employed' && w.pos.kind !== 'self_employed',
  );

  // Employed ASVG SV & ongoing vs Sonderzahlungen split
  let totalEmployedGross = 0;
  let totalAsvgSz = 0;
  for (const w of employedGrossWorks) {
    const amount = w.unitAmountCalc;
    const mult = clampNonNeg(w.pos.multiplier);
    const ongoingMonths = Math.min(mult, 12);
    const szMonths = Math.max(0, mult - 12);
    const ongoingGross = amount * ongoingMonths;
    const szGross = amount * szMonths;
    totalEmployedGross += w.rawAnnual;

    let asvgOngoing = 0;
    let asvgSz = 0;
    if (amount > table.geringfuegigkeitMonthly && mult > 0) {
      asvgOngoing = Math.min(amount, table.hbglMonthly) * ongoingMonths * table.asvgOngoingRate;
      asvgSz = Math.min(amount, table.hbglMonthly) * szMonths * table.asvgSonderzahlungRate;
    }
    w.sv = round2(asvgOngoing + asvgSz);
    w.szTaxable = Math.max(0, szGross - asvgSz);
    w.regularTaxable = Math.max(0, ongoingGross - asvgOngoing);
    totalAsvgSz += asvgSz;
  }

  // Self-employed SVS & Grundfreibetrag (§ 10 EStG)
  const totalSelfProfit = selfGrossWorks.reduce((acc, w) => acc + w.rawAnnual, 0);
  let totalGrundfreibetrag = 0;
  let totalSvs = 0;
  if (totalSelfProfit > 0) {
    if (at.grundfreibetragEnabled) {
      totalGrundfreibetrag =
        Math.min(totalSelfProfit, table.grundfreibetragCapProfit) * table.grundfreibetragRate;
    }
    const svsBase = Math.max(0, totalSelfProfit - totalGrundfreibetrag);
    totalSvs = Math.min(svsBase, table.svsHbglAnnual) * table.svsRate + table.svsUvAnnual;
    attributeByWeight(selfGrossWorks, (w) => w.rawAnnual, totalSvs, (w, share) => {
      w.sv = round2(share);
    });
    for (const w of selfGrossWorks) {
      const gfbShare = (totalGrundfreibetrag * w.rawAnnual) / totalSelfProfit;
      w.regularTaxable = Math.max(0, w.rawAnnual - w.sv - gfbShare);
    }
  }

  // Other taxable gross positions
  for (const w of otherGrossWorks) {
    w.regularTaxable = w.rawAnnual;
  }

  // Custom total SV override if specified
  const computedSvTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  let socialSecurityTotal = computedSvTotal;
  if (at.customSvAnnual !== undefined && Number.isFinite(at.customSvAnnual)) {
    socialSecurityTotal = round2(Math.max(0, at.customSvAnnual));
    const taxableGrossWorks = works.filter((w) => !w.isDirectNet && w.rawAnnual > 0);
    if (computedSvTotal > 0) {
      const scale = socialSecurityTotal / computedSvTotal;
      for (const w of works) {
        if (!w.isDirectNet) w.sv = round2(w.sv * scale);
      }
    } else if (taxableGrossWorks.length > 0) {
      attributeByWeight(taxableGrossWorks, (w) => w.rawAnnual, socialSecurityTotal, (w, share) => {
        w.sv = round2(share);
      });
    }
    // Realign regularTaxable when custom SV overrides computed SV
    for (const w of selfGrossWorks) {
      const gfbShare = totalSelfProfit > 0 ? (totalGrundfreibetrag * w.rawAnnual) / totalSelfProfit : 0;
      w.regularTaxable = Math.max(0, w.rawAnnual - w.sv - gfbShare);
    }
    for (const w of employedGrossWorks) {
      const amount = w.unitAmountCalc;
      const ongoingMonths = Math.min(clampNonNeg(w.pos.multiplier), 12);
      const ongoingGross = amount * ongoingMonths;
      const szSvApprox = totalAsvgSz > 0 ? Math.min(w.sv, (w.szTaxable / Math.max(1, w.rawAnnual)) * w.sv) : 0;
      w.regularTaxable = Math.max(0, ongoingGross - Math.max(0, w.sv - szSvApprox));
    }
  } else if (totalEmployedGross > 0 && totalSelfProfit > 0) {
    warnings.push({
      code: 'at_combined_sv_differenz',
      severity: 'info',
      message:
        'Combined ASVG+SVS income may trigger a Differenzvorschreibung capped at HBGL; adjust custom SV if needed.',
      originalTerm: 'Differenzvorschreibung',
    });
  }

  // Sonderzahlungen pooled preferential tax (6 % after 620 € Freibetrag)
  const totalSzTaxable = works.reduce((acc, w) => acc + w.szTaxable, 0);
  const szTaxTotal =
    totalSzTaxable <= table.szFreigrenze
      ? 0
      : round2(Math.max(0, totalSzTaxable - table.szFreibetrag) * table.szFlatRate);
  attributeByWeight(employedGrossWorks, (w) => w.szTaxable, szTaxTotal, (w, share) => {
    w.szTax = share;
  });

  // Regular annual taxable income base
  const rawRegularTaxableTotal = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const pendlerpauschale = clampNonNeg(at.pendlerpauschaleAnnual);
  const extraDeductible = clampNonNeg(input.extraTaxDeductibleAnnual);
  const taxableBaseAnnual = round2(
    Math.max(0, rawRegularTaxableTotal - pendlerpauschale - extraDeductible),
  );

  const regularTaxGross = computeAtTariffTax(taxableBaseAnnual, table.brackets);
  const grossTaxTotal = round2(regularTaxGross + szTaxTotal);

  // Regular (maintenance-relevant) credits
  const vab = totalEmployedGross > 0 ? table.vabAnnual : 0;
  const pendlereuro = clampNonNeg(at.pendlereuroAnnual);
  const totalChildrenForAvab = Math.max(
    0,
    Math.floor(at.childrenUnder18) + Math.floor(at.children18Plus),
  );
  const avab = at.singleParentCredit ? computeAtAvabAnnual(totalChildrenForAvab, table.avab) : 0;
  const extraCredit = clampNonNeg(input.extraTaxCreditAnnual);
  const regularCreditsRaw = vab + pendlereuro + avab + extraCredit;
  const regularCreditsApplied = Math.min(regularTaxGross, regularCreditsRaw);
  const regularTaxNet = round2(Math.max(0, regularTaxGross - regularCreditsApplied));

  // Attribute maintenance-relevant regular tax proportionally across taxable positions
  attributeByWeight(works, (w) => w.regularTaxable, regularTaxNet, (w, share) => {
    w.regularTax = share;
  });

  // Maintenance-neutral credits (OGH: Familienbonus Plus & Unterhaltsabsetzbetrag)
  const faboFactor =
    at.familienbonusMode === 'full' ? 1 : at.familienbonusMode === 'half' ? 0.5 : 0;
  const faboRaw =
    (Math.max(0, Math.floor(at.childrenUnder18)) * table.familienbonusUnder18 +
      Math.max(0, Math.floor(at.children18Plus)) * table.familienbonus18Plus) *
    faboFactor;
  const faboApplied = round2(Math.min(regularTaxNet, faboRaw));
  const taxAfterFabo = Math.max(0, regularTaxNet - faboApplied);

  const uhabRaw = computeAtUnterhaltsabsetzbetragAnnual(
    at.unterhaltsabsetzbetragChildren,
    table.unterhaltsabsetzbetragMonthly,
  );
  const uhabApplied = round2(Math.min(taxAfterFabo, uhabRaw));
  const maintenanceNeutralCredits = round2(faboApplied + uhabApplied);
  const totalCreditsApplied = round2(regularCreditsApplied + maintenanceNeutralCredits);

  if (faboApplied > 0) {
    warnings.push({
      code: 'at_fabo_maintenance_neutral',
      severity: 'info',
      message:
        'Familienbonus Plus increases take-home Kontonetto only and is excluded from maintenance-relevant net (OGH).',
      originalTerm: 'Familienbonus Plus',
    });
  }

  // Progressionsvorbehalt hint if benefit position sits alongside taxable income
  const hasNetBenefit = works.some(
    (w) =>
      w.isDirectNet &&
      w.rawAnnual > 0 &&
      (w.pos.kind === 'unemployment_benefit' || w.pos.kind === 'childcare_benefit'),
  );
  if (hasNetBenefit && taxableBaseAnnual > 0) {
    warnings.push({
      code: 'benefit_progression_hint',
      severity: 'info',
      message:
        'Wage-replacement benefits alongside taxable income may trigger progression effects (Progressionsvorbehalt) in the annual assessment.',
      originalTerm: 'Progressionsvorbehalt',
    });
  }

  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;

  const actualNetAnnual = round2(Math.max(0, sumPosNet + maintenanceNeutralCredits));
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customMaintAdj));

  return {
    country: 'AT',
    tableYear: table.year,
    currency: currencyForCountry('AT'),
    grossTotalAnnual,
    socialSecurityAnnual: socialSecurityTotal,
    taxableBaseAnnual,
    incomeTaxAnnual: grossTaxTotal,
    taxCreditsAppliedAnnual: totalCreditsApplied,
    actualNetAnnual,
    actualNetMonthly: round2(actualNetAnnual / 12),
    maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - actualNetAnnual),
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    positionResults,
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
      params: { year: input.year, tableYear: table.year },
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
      params: { taxClass: de.taxClass },
    });
  }

  const calcCurrency = currencyForCountry('DE');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  const employedGrossWorks = works.filter((w) => !w.isDirectNet && w.pos.kind === 'employed');
  const selfGrossWorks = works.filter((w) => !w.isDirectNet && w.pos.kind === 'self_employed');
  const otherGrossWorks = works.filter(
    (w) => !w.isDirectNet && w.pos.kind !== 'employed' && w.pos.kind !== 'self_employed',
  );

  // Employee SV shares (BBG scaled by monthsFactor for part-year contracts)
  const isSaxony = localRegion?.trim().toUpperCase() === 'DE-SN';
  const pvBase = isSaxony ? table.pvEmployeeSaxonyRate : table.pvEmployeeBaseRate;
  const childrenCount = Math.max(0, Math.floor(de.pvChildrenCount));
  const pvRate =
    childrenCount === 0
      ? pvBase + table.pvChildlessSurcharge
      : Math.max(0, pvBase - Math.min(4, Math.max(0, childrenCount - 1)) * table.pvExtraChildDiscount);
  const zusatzRate =
    Math.max(
      0,
      Number.isFinite(de.kvZusatzbeitragPct) ? de.kvZusatzbeitragPct : table.defaultKvZusatzbeitragPct,
    ) /
    100 /
    2;

  let totalEmployedGross = 0;
  for (const w of employedGrossWorks) {
    totalEmployedGross += w.rawAnnual;
    const monthsFactor = Math.min(12, Math.max(1, clampNonNeg(w.pos.multiplier))) / 12;
    const rvAvBase = Math.min(w.rawAnnual, table.bbgRvAvAnnual * monthsFactor);
    const kvPvBase = Math.min(w.rawAnnual, table.bbgKvPvAnnual * monthsFactor);
    w.sv = round2(
      rvAvBase * (table.rvEmployeeRate + table.avEmployeeRate) +
        kvPvBase * (table.kvEmployeeBaseRate + zusatzRate + pvRate),
    );
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }

  // Self-employed vorsorge
  const selfVorsorge = clampNonNeg(de.selfEmployedVorsorgeAnnual);
  if (selfGrossWorks.length > 0 && selfVorsorge > 0) {
    attributeByWeight(selfGrossWorks, (w) => w.rawAnnual, selfVorsorge, (w, share) => {
      w.sv = round2(share);
    });
  }
  for (const w of selfGrossWorks) {
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  for (const w of otherGrossWorks) {
    w.regularTaxable = w.rawAnnual;
  }

  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawRegularTaxableTotal = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const pauschbetrag = totalEmployedGross > 0 ? table.arbeitnehmerPauschbetrag : 0;
  const entlastungsbetrag =
    de.taxClass === 'II'
      ? table.entlastungsbetragBase +
        Math.max(0, Math.floor(de.singleParentChildren) - 1) * table.entlastungsbetragExtraChild
      : 0;
  const extraDeductible = clampNonNeg(input.extraTaxDeductibleAnnual);
  const taxableBaseAnnual = round2(
    Math.max(0, rawRegularTaxableTotal - pauschbetrag - entlastungsbetrag - extraDeductible),
  );

  const estgTax = computeDeEstgTax(taxableBaseAnnual, table);
  const soli = computeDeSoli(estgTax, table);
  const churchTax = estgTax * (de.churchTaxRate / 100);
  const incomeTaxGross = round2(estgTax + soli + churchTax);
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));

  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, share) => {
    w.regularTax = share;
  });

  // Net before maintenance work expenses (Kontonetto)
  const netBeforeWorkExpenses = round2(
    works.reduce(
      (acc, w) =>
        acc + (w.isDirectNet ? w.rawAnnual : Math.max(0, w.rawAnnual - w.sv - w.regularTax)),
      0,
    ),
  );

  // Berufsbedingte Aufwendungen (5 % clamped 600..1,800 €/yr) for maintenance-relevant net
  let workExpensesTotal = 0;
  if (de.workExpensesMode === 'pauschale_5pct' && totalEmployedGross > 0) {
    const employedNetApprox = employedGrossWorks.reduce(
      (acc, w) => acc + Math.max(0, w.rawAnnual - w.sv - w.regularTax),
      0,
    );
    workExpensesTotal = Math.min(
      table.workExpensesMaxAnnual,
      Math.max(table.workExpensesMinAnnual, employedNetApprox * table.workExpensesRate),
    );
  } else if (de.workExpensesMode === 'custom') {
    workExpensesTotal = clampNonNeg(de.customWorkExpensesAnnual);
  }
  workExpensesTotal = round2(workExpensesTotal);
  attributeByWeight(employedGrossWorks, (w) => w.rawAnnual, workExpensesTotal, (w, share) => {
    w.workExpenses = share;
  });

  const hasNetBenefit = works.some(
    (w) =>
      w.isDirectNet &&
      w.rawAnnual > 0 &&
      (w.pos.kind === 'unemployment_benefit' || w.pos.kind === 'childcare_benefit'),
  );
  if (hasNetBenefit && taxableBaseAnnual > 0) {
    warnings.push({
      code: 'benefit_progression_hint',
      severity: 'info',
      message:
        'Wage-replacement benefits alongside taxable income may trigger progression effects (Progressionsvorbehalt) in the annual assessment.',
      originalTerm: 'Progressionsvorbehalt',
    });
  }

  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customMaintAdj));

  return {
    country: 'DE',
    tableYear: table.year,
    currency: currencyForCountry('DE'),
    grossTotalAnnual,
    socialSecurityAnnual: socialSecurityTotal,
    taxableBaseAnnual,
    incomeTaxAnnual: incomeTaxGross,
    taxCreditsAppliedAnnual: creditsApplied,
    actualNetAnnual: netBeforeWorkExpenses,
    actualNetMonthly: round2(netBeforeWorkExpenses / 12),
    maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - netBeforeWorkExpenses),
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    positionResults,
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
      params: { year: input.year, tableYear: table.year },
    });
  }

  const ch: ChGrossNetReliefs = input.ch ?? {
    ageBand: '35_44',
    pillar3aAnnual: 0,
    childTaxDeductionChildren: 0,
  };

  const calcCurrency = currencyForCountry('CH');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  const employedGrossWorks = works.filter((w) => !w.isDirectNet && w.pos.kind === 'employed');
  const selfGrossWorks = works.filter((w) => !w.isDirectNet && w.pos.kind === 'self_employed');
  const otherGrossWorks = works.filter(
    (w) => !w.isDirectNet && w.pos.kind !== 'employed' && w.pos.kind !== 'self_employed',
  );

  // Employed 1st & 2nd pillar (ALV capped globally at 148,200 CHF)
  const totalEmployedGross = employedGrossWorks.reduce((acc, w) => acc + w.rawAnnual, 0);
  const alvTotal = Math.min(totalEmployedGross, table.alvMaxAnnual) * table.alvEmployeeRate;
  let bvgTotal = 0;
  const hasBvg =
    ch.customBvgAnnual !== undefined
      ? ch.customBvgAnnual > 0
      : totalEmployedGross >= table.bvgEntryThreshold;
  if (ch.customBvgAnnual !== undefined && Number.isFinite(ch.customBvgAnnual)) {
    bvgTotal = Math.max(0, ch.customBvgAnnual);
  } else if (totalEmployedGross >= table.bvgEntryThreshold) {
    const rawCoordinated =
      Math.min(totalEmployedGross, table.bvgMaxSalary) - table.bvgCoordinationDeduction;
    const coordinated = Math.min(
      table.bvgMaxCoordinated,
      Math.max(table.bvgMinCoordinated, rawCoordinated),
    );
    const ageRate = table.bvgAgeRates[ch.ageBand] ?? 0.05;
    bvgTotal = coordinated * (ageRate + table.bvgRiskRate);
  }

  if (employedGrossWorks.length > 0) {
    for (const w of employedGrossWorks) {
      w.sv = round2(w.rawAnnual * table.ahvEmployeeRate);
    }
    attributeByWeight(employedGrossWorks, (w) => w.rawAnnual, alvTotal + bvgTotal, (w, share) => {
      w.sv = round2(w.sv + share);
    });
    for (const w of employedGrossWorks) {
      w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
    }
  }

  // Self-employed AHV/IV/EO (sinkende Beitragsskala, no ALV)
  const totalSelfProfit = selfGrossWorks.reduce((acc, w) => acc + w.rawAnnual, 0);
  if (totalSelfProfit > 0) {
    const ahvSelfTotal = calculateChSelfEmployedAhv(totalSelfProfit, table);
    attributeByWeight(selfGrossWorks, (w) => w.rawAnnual, ahvSelfTotal, (w, share) => {
      w.sv = round2(share);
    });
    for (const w of selfGrossWorks) {
      w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
    }
  }
  for (const w of otherGrossWorks) {
    w.regularTaxable = w.rawAnnual;
  }

  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawRegularTaxableTotal = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const grossTaxableIncome = works.reduce((acc, w) => acc + (w.isDirectNet ? 0 : w.rawAnnual), 0);

  const pillar3aCap = hasBvg
    ? table.pillar3aCapWithBvg
    : Math.min(table.pillar3aCapWithoutBvg, grossTaxableIncome * table.pillar3aRateWithoutBvg);
  const pillar3a = Math.min(clampNonNeg(ch.pillar3aAnnual), pillar3aCap);
  const childDeduction =
    Math.max(0, Math.floor(ch.childTaxDeductionChildren)) * table.childTaxDeductionDefault;
  const extraDeductible = clampNonNeg(input.extraTaxDeductibleAnnual);
  const taxableBaseAnnual = round2(
    Math.max(0, rawRegularTaxableTotal - pillar3a - childDeduction - extraDeductible),
  );

  const hasManualRate =
    ch.effectiveTaxRatePct !== undefined && Number.isFinite(ch.effectiveTaxRatePct);
  const taxRatePct = hasManualRate
    ? Math.min(60, Math.max(0, ch.effectiveTaxRatePct as number))
    : estimateChEffectiveTaxRatePct(taxableBaseAnnual, localRegion);

  if (!hasManualRate && taxableBaseAnnual > 0) {
    warnings.push({
      code: 'ch_tax_estimate_hint',
      severity: 'info',
      message: `Using indicative effective tax rate (${taxRatePct} %). Enter your municipal rate to refine.`,
      originalTerm: 'Effektiver Steuersatz (Schätzung)',
      params: { ratePct: taxRatePct },
    });
  }

  const incomeTaxGross = round2(taxableBaseAnnual * (taxRatePct / 100));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));

  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, share) => {
    w.regularTax = share;
  });

  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customMaintAdj));

  return {
    country: 'CH',
    tableYear: table.year,
    currency: currencyForCountry('CH'),
    grossTotalAnnual,
    socialSecurityAnnual: socialSecurityTotal,
    taxableBaseAnnual,
    incomeTaxAnnual: incomeTaxGross,
    taxCreditsAppliedAnnual: creditsApplied,
    actualNetAnnual: sumPosNet,
    actualNetMonthly: round2(sumPosNet / 12),
    maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet),
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    positionResults,
    warnings,
  };
}

// ---- UK (GBP) ----
function calculateUkGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveUkGrossNetTable(input.year);
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'info',
      message: `No UK gross-net table for ${input.year}; using ${table.year}.`,
      params: { year: input.year, tableYear: table.year },
    });
  }
  warnings.push({
    code: 'uk_gn_orientation_hint',
    severity: 'info',
    message: 'UK PAYE/NI orientation uses England/Wales/NI bands (Scotland income tax bands differ).',
    originalTerm: 'HMRC PAYE / NI',
  });

  const calcCurrency = currencyForCountry('UK');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);

  for (const w of works) {
    if (w.isDirectNet) continue;
    const annual = w.rawAnnual;
    if (w.pos.kind === 'employed') {
      const mainSlice = Math.max(0, Math.min(annual, table.niUpperEarningsLimit) - table.niPrimaryThreshold);
      const upperSlice = Math.max(0, annual - table.niUpperEarningsLimit);
      w.sv = round2(mainSlice * table.niClass1MainRate + upperSlice * table.niClass1UpperRate);
    } else if (w.pos.kind === 'self_employed') {
      const mainSlice = Math.max(0, Math.min(annual, table.niUpperEarningsLimit) - table.niPrimaryThreshold);
      const upperSlice = Math.max(0, annual - table.niUpperEarningsLimit);
      w.sv = round2(mainSlice * table.niClass4MainRate + upperSlice * table.niClass4UpperRate);
    }
    w.regularTaxable = annual;
  }

  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawIncomeTotal = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const adjustedNetIncome = Math.max(0, rawIncomeTotal - clampNonNeg(input.extraTaxDeductibleAnnual));

  const taperReduction =
    adjustedNetIncome > table.taperStart ? (adjustedNetIncome - table.taperStart) / 2 : 0;
  const personalAllowance = Math.max(0, table.personalAllowance - taperReduction);
  const taxableBaseAnnual = round2(Math.max(0, adjustedNetIncome - personalAllowance));

  const basicSlice = Math.min(taxableBaseAnnual, table.basicUpper - table.personalAllowance);
  const higherSlice = Math.max(0, Math.min(adjustedNetIncome, table.higherUpper) - table.basicUpper);
  const additionalSlice = Math.max(0, adjustedNetIncome - table.higherUpper);
  const incomeTaxGross = round2(
    basicSlice * table.basicRate + higherSlice * table.higherRate + additionalSlice * table.additionalRate,
  );

  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));

  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, share) => {
    w.regularTax = share;
  });

  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customMaintAdj));

  return {
    country: 'UK',
    tableYear: table.year,
    currency: calcCurrency,
    grossTotalAnnual,
    socialSecurityAnnual: socialSecurityTotal,
    taxableBaseAnnual,
    incomeTaxAnnual: incomeTaxGross,
    taxCreditsAppliedAnnual: creditsApplied,
    actualNetAnnual: sumPosNet,
    actualNetMonthly: round2(sumPosNet / 12),
    maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet),
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    positionResults,
    warnings,
  };
}

// ---- US (USD) ----
function calculateUsGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveUsGrossNetTable(input.year);
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'info',
      message: `No US gross-net table for ${input.year}; using ${table.year}.`,
      params: { year: input.year, tableYear: table.year },
    });
  }
  warnings.push({
    code: 'us_gn_state_tax_hint',
    severity: 'info',
    message: 'Federal tax + FICA only — state/local income taxes are not modeled.',
    originalTerm: 'Federal IRS + FICA',
  });

  const calcCurrency = currencyForCountry('US');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);

  let halfSeDeduction = 0;
  for (const w of works) {
    if (w.isDirectNet) continue;
    const annual = w.rawAnnual;
    if (w.pos.kind === 'employed') {
      const ss = Math.min(annual, table.ssWageBase) * table.ssEmployeeRate;
      const med =
        annual * table.medicareEmployeeRate +
        Math.max(0, annual - table.additionalMedicareThreshold) * table.additionalMedicareRate;
      w.sv = round2(ss + med);
    } else if (w.pos.kind === 'self_employed') {
      const seTax = annual * table.seEffectiveRate;
      w.sv = round2(seTax);
      halfSeDeduction += seTax * table.seDeductionFactor;
    }
    w.regularTaxable = annual;
  }

  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawIncomeTotal = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const isHoh = Boolean(input.us?.headOfHousehold);
  const stdDeduction = isHoh ? table.stdDeductionHoh : table.stdDeductionSingle;
  const brackets = isHoh ? table.hohBrackets : table.singleBrackets;

  const taxableBaseAnnual = round2(
    Math.max(
      0,
      rawIncomeTotal - halfSeDeduction - stdDeduction - clampNonNeg(input.extraTaxDeductibleAnnual),
    ),
  );
  const incomeTaxGross = round2(computeAtTariffTax(taxableBaseAnnual, brackets));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));

  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, share) => {
    w.regularTax = share;
  });

  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customMaintAdj));

  return {
    country: 'US',
    tableYear: table.year,
    currency: calcCurrency,
    grossTotalAnnual,
    socialSecurityAnnual: socialSecurityTotal,
    taxableBaseAnnual,
    incomeTaxAnnual: incomeTaxGross,
    taxCreditsAppliedAnnual: creditsApplied,
    actualNetAnnual: sumPosNet,
    actualNetMonthly: round2(sumPosNet / 12),
    maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet),
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    positionResults,
    warnings,
  };
}

// ---- FR (EUR) ----
function calculateFrGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveFrGrossNetTable(input.year);
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'info',
      message: `No FR gross-net table for ${input.year}; using ${table.year}.`,
      params: { year: input.year, tableYear: table.year },
    });
  }
  const childParts = Math.max(0, input.fr?.childParts ?? 0);
  const totalParts = 1 + childParts;
  warnings.push({
    code: 'fr_gn_quotient_hint',
    severity: 'info',
    message: `France orientation uses quotient familial (${totalParts} parts) and flat cotisations (~22% salarié / ~30% indépendant).`,
    originalTerm: 'Quotient familial / IR (FR)',
    params: { parts: totalParts },
  });

  const calcCurrency = currencyForCountry('FR');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);

  for (const w of works) {
    if (w.isDirectNet) continue;
    const annual = w.rawAnnual;
    if (w.pos.kind === 'employed') {
      w.sv = round2(annual * table.cotisationsSalarieRate);
      const netBeforeAbat = Math.max(0, annual - w.sv);
      const abat = Math.min(netBeforeAbat * table.abattementSalarieRate, table.abattementSalarieCap);
      w.regularTaxable = Math.max(0, netBeforeAbat - abat);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(annual * table.cotisationsIndependantRate);
      w.regularTaxable = Math.max(0, annual - w.sv);
    } else {
      w.regularTaxable = annual;
    }
  }

  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxableTotal = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(
    Math.max(0, rawTaxableTotal - clampNonNeg(input.extraTaxDeductibleAnnual)),
  );

  const singlePartTax = computeAtTariffTax(taxableBaseAnnual, table.brackets);
  const splitTax =
    totalParts > 1
      ? computeAtTariffTax(taxableBaseAnnual / totalParts, table.brackets) * totalParts
      : singlePartTax;
  const maxAdvantage = (childParts / 0.5) * table.maxAdvantagePerHalfPart;
  const incomeTaxGross = round2(Math.max(splitTax, singlePartTax - maxAdvantage));

  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));

  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, share) => {
    w.regularTax = share;
  });

  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customMaintAdj));

  return {
    country: 'FR',
    tableYear: table.year,
    currency: calcCurrency,
    grossTotalAnnual,
    socialSecurityAnnual: socialSecurityTotal,
    taxableBaseAnnual,
    incomeTaxAnnual: incomeTaxGross,
    taxCreditsAppliedAnnual: creditsApplied,
    actualNetAnnual: sumPosNet,
    actualNetMonthly: round2(sumPosNet / 12),
    maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet),
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    positionResults,
    warnings,
  };
}

// ---- NL (EUR) ----
function calculateNlGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveNlGrossNetTable(input.year);
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'info',
      message: `No NL gross-net table for ${input.year}; using ${table.year}.`,
      params: { year: input.year, tableYear: table.year },
    });
  }
  warnings.push({
    code: 'nl_gn_korting_hint',
    severity: 'info',
    message:
      'NL Box 1 orientation includes algemene heffingskorting, arbeidskorting, and self-employed zelfstandigenaftrek/MKB-winstvrijstelling.',
    originalTerm: 'Box 1 / Heffingskortingen (NL)',
  });

  const calcCurrency = currencyForCountry('NL');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);

  let hasWorkIncome = false;
  let seProfitTotal = 0;
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed' && w.rawAnnual > 0) hasWorkIncome = true;
    if (w.pos.kind === 'self_employed' && w.rawAnnual > 0) {
      hasWorkIncome = true;
      seProfitTotal += w.rawAnnual;
    }
    w.regularTaxable = w.rawAnnual;
  }

  let seDeduction = 0;
  if (seProfitTotal > 0) {
    const afterZelf = Math.max(0, seProfitTotal - table.zelfstandigenaftrek);
    const mkb = afterZelf * table.mkbWinstvrijstellingRate;
    seDeduction = Math.min(seProfitTotal, table.zelfstandigenaftrek + mkb);
  }

  const rawTaxableTotal = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(
    Math.max(0, rawTaxableTotal - seDeduction - clampNonNeg(input.extraTaxDeductibleAnnual)),
  );

  const incomeTaxGross = round2(computeAtTariffTax(taxableBaseAnnual, table.brackets));
  const ahk = Math.max(
    0,
    table.ahkMax - Math.max(0, taxableBaseAnnual - table.ahkPhaseOutStart) * table.ahkPhaseOutRate,
  );
  const ak = hasWorkIncome
    ? Math.max(
        0,
        Math.min(
          table.akMax,
          taxableBaseAnnual <= table.akPhaseOutStart
            ? (taxableBaseAnnual / Math.max(1, table.akPhaseOutStart)) * table.akMax
            : table.akMax - (taxableBaseAnnual - table.akPhaseOutStart) * table.akPhaseOutRate,
        ),
      )
    : 0;
  const creditsApplied = round2(
    Math.min(incomeTaxGross, ahk + ak + clampNonNeg(input.extraTaxCreditAnnual)),
  );
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));

  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, share) => {
    w.regularTax = share;
  });

  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customMaintAdj));

  return {
    country: 'NL',
    tableYear: table.year,
    currency: calcCurrency,
    grossTotalAnnual,
    socialSecurityAnnual: 0,
    taxableBaseAnnual,
    incomeTaxAnnual: incomeTaxGross,
    taxCreditsAppliedAnnual: creditsApplied,
    actualNetAnnual: sumPosNet,
    actualNetMonthly: round2(sumPosNet / 12),
    maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet),
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    positionResults,
    warnings,
  };
}

// ---- CA (CAD) ----
function calculateCaGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveCaGrossNetTable(input.year);
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'info',
      message: `No CA gross-net table for ${input.year}; using ${table.year}.`,
      params: { year: input.year, tableYear: table.year },
    });
  }
  warnings.push({
    code: 'ca_gn_provincial_hint',
    severity: 'info',
    message: 'Federal tax + CPP/EI only — provincial/territorial income taxes (incl. Quebec QPP) are not modeled.',
    originalTerm: 'CRA Federal + CPP/EI',
  });

  const calcCurrency = currencyForCountry('CA');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);

  let halfSeCpp = 0;
  for (const w of works) {
    if (w.isDirectNet) continue;
    const annual = w.rawAnnual;
    if (w.pos.kind === 'employed') {
      const cppBase = Math.max(0, Math.min(annual, table.cppYmpe) - table.cppBasicExemption);
      const cpp = cppBase * table.cppEmployeeRate;
      const ei = Math.min(annual, table.eiMaxInsurable) * table.eiEmployeeRate;
      w.sv = round2(cpp + ei);
    } else if (w.pos.kind === 'self_employed') {
      const cppBase = Math.max(0, Math.min(annual, table.cppYmpe) - table.cppBasicExemption);
      const cppTotal = cppBase * table.cppEmployeeRate * 2;
      w.sv = round2(cppTotal);
      halfSeCpp += cppTotal * 0.5;
    }
    w.regularTaxable = annual;
  }

  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawIncomeTotal = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(
    Math.max(0, rawIncomeTotal - halfSeCpp - clampNonNeg(input.extraTaxDeductibleAnnual)),
  );
  const fedTaxRaw = computeAtTariffTax(taxableBaseAnnual, table.federalBrackets);
  const bpaCredit = table.basicPersonalAmount * 0.15;
  const incomeTaxGross = round2(Math.max(0, fedTaxRaw - bpaCredit));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));

  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, share) => {
    w.regularTax = share;
  });

  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customMaintAdj));

  return {
    country: 'CA',
    tableYear: table.year,
    currency: calcCurrency,
    grossTotalAnnual,
    socialSecurityAnnual: socialSecurityTotal,
    taxableBaseAnnual,
    incomeTaxAnnual: incomeTaxGross,
    taxCreditsAppliedAnnual: creditsApplied,
    actualNetAnnual: sumPosNet,
    actualNetMonthly: round2(sumPosNet / 12),
    maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet),
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    positionResults,
    warnings,
  };
}

// ---- AU (AUD) ----
function calculateAuGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveAuGrossNetTable(input.year);
  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'info',
      message: `No AU gross-net table for ${input.year}; using ${table.year}.`,
      params: { year: input.year, tableYear: table.year },
    });
  }
  warnings.push({
    code: 'au_gn_orientation_hint',
    severity: 'info',
    message: 'ATO income tax + LITO + 2% Medicare Levy orientation (superannuation and HELP repayments excluded).',
    originalTerm: 'ATO / Medicare Levy',
  });

  const calcCurrency = currencyForCountry('AU');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);

  for (const w of works) {
    if (w.isDirectNet) continue;
    w.regularTaxable = w.rawAnnual;
  }

  const rawIncomeTotal = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(
    Math.max(0, rawIncomeTotal - clampNonNeg(input.extraTaxDeductibleAnnual)),
  );
  const baseTax = computeAtTariffTax(taxableBaseAnnual, table.brackets);
  let lito = table.litoMax;
  if (taxableBaseAnnual > table.litoPhase2Start) {
    lito = Math.max(
      0,
      table.litoMax -
        (table.litoPhase2Start - table.litoPhase1Start) * table.litoPhase1Rate -
        (taxableBaseAnnual - table.litoPhase2Start) * table.litoPhase2Rate,
    );
  } else if (taxableBaseAnnual > table.litoPhase1Start) {
    lito = Math.max(
      0,
      table.litoMax - (taxableBaseAnnual - table.litoPhase1Start) * table.litoPhase1Rate,
    );
  }
  const medicareLevy =
    taxableBaseAnnual > table.medicareThreshold ? taxableBaseAnnual * table.medicareRate : 0;
  const incomeTaxGross = round2(Math.max(0, baseTax - lito) + medicareLevy);
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));

  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, share) => {
    w.regularTax = share;
  });

  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customMaintAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customMaintAdj));

  return {
    country: 'AU',
    tableYear: table.year,
    currency: calcCurrency,
    grossTotalAnnual,
    socialSecurityAnnual: 0,
    taxableBaseAnnual,
    incomeTaxAnnual: incomeTaxGross,
    taxCreditsAppliedAnnual: creditsApplied,
    actualNetAnnual: sumPosNet,
    actualNetMonthly: round2(sumPosNet / 12),
    maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet),
    maintenanceNetAnnual,
    maintenanceNetMonthly: round2(maintenanceNetAnnual / 12),
    positionResults,
    warnings,
  };
}

// ---- ES (EUR) ----
function calculateEsGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveEsGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No ES gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'es_gn_irpf_hint', severity: 'info', message: 'ES orientation combines national + indicative regional IRPF brackets and employee SS / autónomo flat rate.', originalTerm: 'IRPF / Seguridad Social (ES)' });
  const calcCurrency = currencyForCountry('ES');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      w.sv = round2(Math.min(w.rawAnnual, table.ssCapAnnual) * table.employeeSsRate);
    } else if (w.pos.kind === 'self_employed' && w.rawAnnual > 0) {
      w.sv = round2(Math.min(w.rawAnnual, table.autonomoFlatAnnual));
    }
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const grossIrpf = computeAtTariffTax(taxableBaseAnnual, table.brackets);
  const minPersonalCredit = computeAtTariffTax(table.minimoPersonal, table.brackets);
  const incomeTaxGross = round2(Math.max(0, grossIrpf - minPersonalCredit));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'ES', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- DK (DKK) ----
function calculateDkGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveDkGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No DK gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'dk_gn_municipal_hint', severity: 'info', message: 'DK orientation uses 8% AM-bidrag, average municipal+base tax (~37.2%), and topskat (15%).', originalTerm: 'AM-bidrag / Kommuneskat (DK)' });
  const calcCurrency = currencyForCountry('DK');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    w.sv = round2(w.rawAnnual * table.amBidragRate);
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const afterAm = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, afterAm - table.personfradrag - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const topskat = Math.max(0, afterAm - table.topskatThreshold) * table.topskatRate;
  const incomeTaxGross = round2(taxableBaseAnnual * table.baseAndMunicipalRate + topskat);
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'DK', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- SE (SEK) ----
function calculateSeGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveSeGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No SE gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'se_gn_municipal_hint', severity: 'info', message: 'SE orientation uses average municipal tax (~32.4%), state tax (20%), and indicative jobbskatteavdrag.', originalTerm: 'Kommunalskatt / Jobbskatteavdrag (SE)' });
  const calcCurrency = currencyForCountry('SE');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  let hasWork = false;
  for (const w of works) {
    if (w.isDirectNet) continue;
    if ((w.pos.kind === 'employed' || w.pos.kind === 'self_employed') && w.rawAnnual > 0) hasWork = true;
    w.regularTaxable = w.rawAnnual;
  }
  const rawIncome = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawIncome - table.grundavdrag - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const municipalTax = taxableBaseAnnual * table.municipalRate;
  const stateTax = Math.max(0, rawIncome - table.stateThreshold) * table.stateRate;
  const incomeTaxGross = round2(municipalTax + stateTax);
  const jobCredit = hasWork ? Math.min(table.jobbskatteavdragMax, rawIncome * 0.08) : 0;
  const creditsApplied = round2(Math.min(incomeTaxGross, jobCredit + clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'SE', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: 0, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- NO (NOK) ----
function calculateNoGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveNoGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No NO gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'no_gn_orientation_hint', severity: 'info', message: 'NO orientation uses trygdeavgift, minstefradrag, 22% base tax, and 5-step trinnskatt.', originalTerm: 'Trinnskatt / Trygdeavgift (NO)' });
  const calcCurrency = currencyForCountry('NO');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  let employedGross = 0;
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      employedGross += w.rawAnnual;
      w.sv = round2(w.rawAnnual * table.trygdeavgiftEmployedRate);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(w.rawAnnual * table.trygdeavgiftSeRate);
    }
    w.regularTaxable = w.rawAnnual;
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawIncome = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const minstefradrag = Math.min(table.minstefradragCap, employedGross * table.minstefradragRate);
  const taxableBaseAnnual = round2(Math.max(0, rawIncome - minstefradrag - table.personfradrag - clampNonNeg(input.extraTaxDeductibleAnnual)));
  let trinn = 0;
  for (let i = 0; i < table.trinnskatt.length; i++) {
    const start = table.trinnskatt[i].threshold;
    const end = table.trinnskatt[i + 1]?.threshold ?? Number.POSITIVE_INFINITY;
    if (rawIncome > start) trinn += (Math.min(rawIncome, end) - start) * table.trinnskatt[i].rate;
  }
  const incomeTaxGross = round2(taxableBaseAnnual * table.baseTaxRate + trinn);
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'NO', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- FI (EUR) ----
function calculateFiGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveFiGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No FI gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'fi_gn_municipal_hint', severity: 'info', message: 'FI orientation uses employee pension+UI (~7.95%), average municipal tax (~7.5%), progressive state tax, and työtulovähennys.', originalTerm: 'Kunnallisvero / Valtionvero (FI)' });
  const calcCurrency = currencyForCountry('FI');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  let hasWork = false;
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      hasWork = true;
      w.sv = round2(w.rawAnnual * table.employeePensionUiRate);
    } else if (w.pos.kind === 'self_employed') {
      hasWork = true;
    }
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const stateTax = computeAtTariffTax(taxableBaseAnnual, table.stateBrackets);
  const municipalTax = taxableBaseAnnual * table.municipalRate;
  const incomeTaxGross = round2(stateTax + municipalTax);
  const workCredit = hasWork ? Math.min(table.workIncomeCreditMax, rawTaxable * 0.08) : 0;
  const creditsApplied = round2(Math.min(incomeTaxGross, workCredit + clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'FI', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- BE (EUR) ----
function calculateBeGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveBeGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No BE gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'be_gn_municipal_hint', severity: 'info', message: 'BE orientation uses RSZ/ONSS (13.07%) or self-employed rate (~20.5%), tax-free allowance, progressive brackets, and ~7% municipal surtax.', originalTerm: 'RSZ/ONSS & Personenbelasting (BE)' });
  const calcCurrency = currencyForCountry('BE');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      w.sv = round2(w.rawAnnual * table.rszEmployedRate);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(Math.min(w.rawAnnual, table.seCap) * table.seRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const grossBracketTax = computeAtTariffTax(taxableBaseAnnual, table.brackets);
  const allowanceCredit = computeAtTariffTax(Math.min(taxableBaseAnnual, table.taxFreeAllowance), table.brackets);
  const federalTax = Math.max(0, grossBracketTax - allowanceCredit);
  const incomeTaxGross = round2(federalTax * (1 + table.municipalSurtaxRate));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'BE', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- IT (EUR) ----
function calculateItGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveItGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No IT gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'it_gn_irpef_hint', severity: 'info', message: 'IT orientation uses INPS (9.19% employed / ~24% self-employed), 3-tier IRPEF (23/35/43%), employment tax credit, and ~2% regional/municipal addizionali.', originalTerm: 'INPS & IRPEF (IT)' });
  const calcCurrency = currencyForCountry('IT');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  let hasEmployed = false;
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      hasEmployed = true;
      w.sv = round2(Math.min(w.rawAnnual, table.inpsEmployedCap) * table.inpsEmployedRate);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(Math.min(w.rawAnnual, table.inpsSeCap) * table.inpsSeRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const irpef = computeAtTariffTax(taxableBaseAnnual, table.brackets);
  const addizionali = taxableBaseAnnual * table.addizionaliRate;
  const incomeTaxGross = round2(irpef + addizionali);
  const workCredit = hasEmployed
    ? taxableBaseAnnual <= 15000
      ? table.workCreditMax
      : taxableBaseAnnual >= 50000
        ? 0
        : table.workCreditMax * (1 - (taxableBaseAnnual - 15000) / 35000)
    : 0;
  const creditsApplied = round2(Math.min(incomeTaxGross, round2(workCredit) + clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'IT', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- LU (EUR) ----
function calculateLuGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveLuGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No LU gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'lu_gn_class1_hint', severity: 'info', message: 'LU orientation uses Class 1 progressive tax brackets (0%–42%), 7% solidarity surcharge, and employee/self-employed social contributions up to cap.', originalTerm: 'Impôt Classe 1 (LU)' });
  const calcCurrency = currencyForCountry('LU');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      w.sv = round2(Math.min(w.rawAnnual, table.ssCapAnnual) * table.ssEmployedRate);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(Math.min(w.rawAnnual, table.ssCapAnnual) * table.ssSeRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const baseTax = computeAtTariffTax(taxableBaseAnnual, table.brackets);
  const incomeTaxGross = round2(baseTax * (1 + table.solidaritySurchargeRate));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'LU', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- LI (CHF) ----
function calculateLiGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveLiGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No LI gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'li_gn_orientation_hint', severity: 'info', message: 'LI orientation uses AHV/IV/FAK/ALV (~5.35%) + indicative BVG (~5% above threshold) and state + 150% municipal surcharge.', originalTerm: 'Erwerbssteuer & Gemeindezuschlag (LI)' });
  const calcCurrency = currencyForCountry('LI');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      const ahv = w.rawAnnual * table.ahvIvFakAlvRate;
      const bvg = Math.max(0, w.rawAnnual - table.bvgCoordinationThreshold) * table.bvgRate;
      w.sv = round2(ahv + bvg);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(w.rawAnnual * table.seAhvRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const stateTax = computeAtTariffTax(taxableBaseAnnual, table.brackets);
  const incomeTaxGross = round2(stateTax * (1 + table.municipalMultiplier));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'LI', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- IE (EUR) ----
function calculateIeGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveIeGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No IE gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'ie_gn_paye_usc_hint', severity: 'info', message: 'IE orientation uses PAYE (20%/40%), Personal + Employee credits (€4,000), PRSI, and USC bands.', originalTerm: 'PAYE / PRSI / USC (IE)' });
  const calcCurrency = currencyForCountry('IE');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed' || w.pos.kind === 'self_employed') {
      w.sv = round2(w.rawAnnual * table.prsiRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const payeGross =
    Math.min(taxableBaseAnnual, table.standardRateBand) * table.baseRate +
    Math.max(0, taxableBaseAnnual - table.standardRateBand) * table.higherRate;
  const usc =
    taxableBaseAnnual > table.uscExemptThreshold
      ? computeAtTariffTax(taxableBaseAnnual, table.uscBrackets)
      : 0;
  const incomeTaxGross = round2(payeGross + usc);
  const totalCredits = table.personalAndEmployeeCredits + clampNonNeg(input.extraTaxCreditAnnual);
  const creditsApplied = round2(Math.min(payeGross, totalCredits));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'IE', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- NZ (NZD) ----
function calculateNzGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveNzGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No NZ gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'nz_gn_paye_acc_hint', severity: 'info', message: 'NZ orientation uses progressive PAYE brackets (10.5%–39%) and ACC Earners’ Levy up to the annual cap.', originalTerm: 'PAYE & ACC Levy (NZ)' });
  const calcCurrency = currencyForCountry('NZ');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed' || w.pos.kind === 'self_employed') {
      w.sv = round2(Math.min(w.rawAnnual, table.accCap) * table.accLevyRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const incomeTaxGross = round2(computeAtTariffTax(taxableBaseAnnual, table.brackets));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'NZ', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- MT (EUR) ----
function calculateMtGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveMtGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No MT gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'mt_gn_orientation_hint', severity: 'info', message: 'MT orientation uses single progressive tax bands (0%–35%) and capped Class 1/2 social security.', originalTerm: 'CFR Income Tax & SSC (MT)' });
  const calcCurrency = currencyForCountry('MT');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      w.sv = round2(Math.min(w.rawAnnual, table.ssCapAnnual) * table.ssEmployedRate);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(Math.min(w.rawAnnual, table.ssCapAnnual) * table.ssSeRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const incomeTaxGross = round2(computeAtTariffTax(taxableBaseAnnual, table.brackets));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'MT', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- IS (ISK) ----
function calculateIsGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveIsGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No IS gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'is_gn_orientation_hint', severity: 'info', message: 'IS orientation uses pension contribution (4% / 12%), 3-tier combined state + municipal tax, and personal tax credit.', originalTerm: 'Tekjuskattur & Útsvar (IS)' });
  const calcCurrency = currencyForCountry('IS');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      w.sv = round2(w.rawAnnual * table.pensionEmployedRate);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(w.rawAnnual * table.pensionSeRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const incomeTaxGross = round2(computeAtTariffTax(taxableBaseAnnual, table.brackets));
  const creditsApplied = round2(Math.min(incomeTaxGross, table.personalCredit + clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'IS', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- HR (EUR) ----
function calculateHrGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveHrGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No HR gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'hr_gn_orientation_hint', severity: 'info', message: 'HR orientation uses 20% MIO pension up to cap, €7,200 personal allowance, and 20%/30% income tax.', originalTerm: 'MIO & Porez na dohodak (HR)' });
  const calcCurrency = currencyForCountry('HR');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed' || w.pos.kind === 'self_employed') {
      w.sv = round2(Math.min(w.rawAnnual, table.mioCapAnnual) * table.mioRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - table.personalAllowance - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const incomeTaxGross = round2(computeAtTariffTax(taxableBaseAnnual, table.brackets));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'HR', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- BA (BAM) ----
function calculateBaGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveBaGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No BA gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'ba_gn_orientation_hint', severity: 'info', message: 'BA orientation uses FBiH employee contributions (31% / 22% SE), BAM 3,600 allowance, and 10% flat income tax.', originalTerm: 'Doprinosi & Porez na dohodak (BA)' });
  const calcCurrency = currencyForCountry('BA');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      w.sv = round2(w.rawAnnual * table.ssEmployedRate);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(w.rawAnnual * table.ssSeRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - table.personalAllowance - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const incomeTaxGross = round2(taxableBaseAnnual * table.flatTaxRate);
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'BA', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- RS (RSD) ----
function calculateRsGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveRsGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No RS gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'rs_gn_orientation_hint', severity: 'info', message: 'RS orientation uses capped employee contributions (19.9%), non-taxable allowance, 10% payroll tax, and annual income surtax.', originalTerm: 'Doprinosi & Porez na zaradu (RS)' });
  const calcCurrency = currencyForCountry('RS');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      w.sv = round2(Math.min(w.rawAnnual, table.ssCapAnnual) * table.ssEmployedRate);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(Math.min(w.rawAnnual, table.ssCapAnnual) * table.ssSeRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - table.nonTaxableAnnual - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const payrollTax = taxableBaseAnnual * table.payrollTaxRate;
  const annualSurtax =
    Math.max(0, rawTaxable - socialSecurityTotal - table.annualSurtaxLowThreshold) * 0.1 +
    Math.max(0, rawTaxable - socialSecurityTotal - table.annualSurtaxHighThreshold) * 0.05;
  const incomeTaxGross = round2(payrollTax + annualSurtax);
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'RS', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- ME (EUR) ----
function calculateMeGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveMeGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No ME gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'me_gn_orientation_hint', severity: 'info', message: 'ME orientation reflects Europe Now 2.0: 10% employee PIO pension and progressive 0%/9%/15% income tax.', originalTerm: 'Evropa sad 2.0 (ME)' });
  const calcCurrency = currencyForCountry('ME');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      w.sv = round2(w.rawAnnual * table.pioEmployedRate);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(w.rawAnnual * table.pioSeRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const incomeTaxGross = round2(computeAtTariffTax(taxableBaseAnnual, table.brackets));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'ME', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

// ---- SI (EUR) ----
function calculateSiGrossNet(input: GrossNetInput): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveSiGrossNetTable(input.year);
  if (fallbackUsed) warnings.push({ code: 'table_year_fallback', severity: 'info', message: `No SI gross-net table for ${input.year}; using ${table.year}.`, params: { year: input.year, tableYear: table.year } });
  warnings.push({ code: 'si_gn_orientation_hint', severity: 'info', message: 'SI orientation uses 22.1% employee social contributions, general allowance, and 5-tier dohodnina (16%–50%).', originalTerm: 'Dohodnina & Prispevki (SI)' });
  const calcCurrency = currencyForCountry('SI');
  const fxRates = resolveAllFxRatesToEur(input);
  const works = input.positions.map((p) => initWork(p, calcCurrency, fxRates));
  maybeWarnMixedCurrency(works, calcCurrency, fxRates, warnings);
  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed') {
      w.sv = round2(w.rawAnnual * table.ssEmployedRate);
    } else if (w.pos.kind === 'self_employed') {
      w.sv = round2(w.rawAnnual * table.ssSeRate);
    }
    w.regularTaxable = Math.max(0, w.rawAnnual - w.sv);
  }
  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const taxableBaseAnnual = round2(Math.max(0, rawTaxable - table.generalAllowance - clampNonNeg(input.extraTaxDeductibleAnnual)));
  const incomeTaxGross = round2(computeAtTariffTax(taxableBaseAnnual, table.brackets));
  const creditsApplied = round2(Math.min(incomeTaxGross, clampNonNeg(input.extraTaxCreditAnnual)));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));
  attributeByWeight(works, (w) => w.regularTaxable, effectiveTax, (w, s) => { w.regularTax = s; });
  const { positionResults, sumPosNet } = finalizePositions(works);
  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual) ? input.customMaintenanceAdjustmentAnnual : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));
  return { country: 'SI', tableYear: table.year, currency: calcCurrency, grossTotalAnnual, socialSecurityAnnual: socialSecurityTotal, taxableBaseAnnual, incomeTaxAnnual: incomeTaxGross, taxCreditsAppliedAnnual: creditsApplied, actualNetAnnual: sumPosNet, actualNetMonthly: round2(sumPosNet / 12), maintenanceAdjustmentDeltaAnnual: round2(maintenanceNetAnnual - sumPosNet), maintenanceNetAnnual, maintenanceNetMonthly: round2(maintenanceNetAnnual / 12), positionResults, warnings };
}

/**
 * Pure, deterministic position-based gross-to-net calculator for all 27 national models:
 * AT, DE, CH, UK, US, FR, NL, CA, AU, ES, DK, SE, NO, FI, BE, IT, LU, LI, IE, NZ,
 * MT, IS, HR, BA, RS, ME, and SI.
 */
export function calculateGrossNet(
  input: GrossNetInput,
  localRegion?: string,
): GrossNetResult {
  const stdTables = EU_STANDARD_GROSS_NET_TABLES[input.country];
  if (stdTables) return calculateStandardGrossNet(input, input.country, stdTables);
  if (input.country === 'DE') return calculateDeGrossNet(input, localRegion);
  if (input.country === 'CH') return calculateChGrossNet(input, localRegion);
  if (input.country === 'UK') return calculateUkGrossNet(input);
  if (input.country === 'US') return calculateUsGrossNet(input);
  if (input.country === 'FR') return calculateFrGrossNet(input);
  if (input.country === 'NL') return calculateNlGrossNet(input);
  if (input.country === 'CA') return calculateCaGrossNet(input);
  if (input.country === 'AU') return calculateAuGrossNet(input);
  if (input.country === 'ES') return calculateEsGrossNet(input);
  if (input.country === 'DK') return calculateDkGrossNet(input);
  if (input.country === 'SE') return calculateSeGrossNet(input);
  if (input.country === 'NO') return calculateNoGrossNet(input);
  if (input.country === 'FI') return calculateFiGrossNet(input);
  if (input.country === 'BE') return calculateBeGrossNet(input);
  if (input.country === 'IT') return calculateItGrossNet(input);
  if (input.country === 'LU') return calculateLuGrossNet(input);
  if (input.country === 'LI') return calculateLiGrossNet(input);
  if (input.country === 'IE') return calculateIeGrossNet(input);
  if (input.country === 'NZ') return calculateNzGrossNet(input);
  if (input.country === 'MT') return calculateMtGrossNet(input);
  if (input.country === 'IS') return calculateIsGrossNet(input);
  if (input.country === 'HR') return calculateHrGrossNet(input);
  if (input.country === 'BA') return calculateBaGrossNet(input);
  if (input.country === 'RS') return calculateRsGrossNet(input);
  if (input.country === 'ME') return calculateMeGrossNet(input);
  if (input.country === 'SI') return calculateSiGrossNet(input);
  return calculateAtGrossNet(input);
}
