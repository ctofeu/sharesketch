import type { RulesetWarning } from '../rulesetAdapter';
import type { ProgressiveTaxBracket, StandardGrossNetYearTable } from './euStandardTables';
import {
  convertCurrencyAmount,
  currencyForCountry,
  GROSS_NET_POSITION_CURRENCIES,
  resolveAllFxRatesToEur,
  type GrossNetCountry,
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

function clampNonNeg(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, value);
}

function resolveStandardYearTable(
  tables: Readonly<Record<number, StandardGrossNetYearTable>>,
  year: number,
): { table: StandardGrossNetYearTable; fallbackUsed: boolean } {
  if (year in tables) {
    return { table: tables[year], fallbackUsed: false };
  }
  const years = Object.keys(tables).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: tables[nearest], fallbackUsed: true };
}

function computeProgressiveTaxRaw(
  taxable: number,
  brackets: readonly ProgressiveTaxBracket[],
): number {
  if (taxable <= 0) return 0;
  let remaining = taxable;
  let prevCap = 0;
  let tax = 0;
  for (const b of brackets) {
    if (remaining <= 0) break;
    const width = b.upTo === null ? remaining : Math.max(0, b.upTo - prevCap);
    const slice = Math.min(remaining, width);
    tax += slice * b.rate;
    remaining -= slice;
    if (b.upTo !== null) prevCap = b.upTo;
  }
  return tax;
}

interface StdWork {
  pos: GrossNetPosition;
  posCurrency: GrossNetPositionCurrency;
  rawAnnual: number;
  isDirectNet: boolean;
  sv: number;
  regularTaxable: number;
  regularTax: number;
}

export function calculateStandardGrossNet(
  input: GrossNetInput,
  country: GrossNetCountry,
  tables: Readonly<Record<number, StandardGrossNetYearTable>>,
): GrossNetResult {
  const warnings: RulesetWarning[] = [];
  const { table, fallbackUsed } = resolveStandardYearTable(tables, input.year);

  if (fallbackUsed) {
    warnings.push({
      code: 'table_year_fallback',
      severity: 'info',
      message: `No ${country} gross-net table for ${input.year}; using ${table.year}.`,
      params: { year: input.year, tableYear: table.year },
    });
  }

  const warningCode = table.warningCode ?? 'eu_gn_orientation_hint';
  warnings.push({
    code: warningCode,
    severity: 'info',
    message: warningCode === 'eu_gn_orientation_hint'
      ? `${country} orientation: ${table.summaryHint}`
      : table.summaryHint,
    originalTerm: table.originalTerm,
    ...(warningCode === 'eu_gn_orientation_hint'
      ? { params: { country, summary: table.summaryHint } }
      : {}),
  });

  const calcCurrency = currencyForCountry(country);
  const fxRates = resolveAllFxRatesToEur(input);

  const works: StdWork[] = input.positions.map((pos) => {
    const posCurrency: GrossNetPositionCurrency = pos.currency ?? calcCurrency;
    const rawOriginalAnnual = round2(clampNonNeg(pos.amount) * clampNonNeg(pos.multiplier));
    const rawAnnual = convertCurrencyAmount(rawOriginalAnnual, posCurrency, calcCurrency, fxRates);
    const isDirectNet = pos.basis === 'net' || pos.kind === 'other_net';
    return {
      pos,
      posCurrency,
      rawAnnual,
      isDirectNet,
      sv: 0,
      regularTaxable: 0,
      regularTax: 0,
    };
  });

  const mismatched = works.filter((w) => w.rawAnnual > 0 && w.posCurrency !== calcCurrency);
  if (mismatched.length > 0) {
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

  const svDeductible = table.svDeductibleFromTaxBase !== false;
  const applySsToOther = table.applySsToOtherTaxable !== false;

  for (const w of works) {
    if (w.isDirectNet) continue;
    if (w.pos.kind === 'employed' || (applySsToOther && w.pos.kind === 'other_taxable')) {
      const ssBase =
        table.ssEmployeeCapAnnual !== undefined
          ? Math.min(w.rawAnnual, table.ssEmployeeCapAnnual)
          : w.rawAnnual;
      const social = ssBase * table.ssEmployeeRate;
      const aboveThr =
        table.ssEmployeeThreshold !== undefined && table.ssEmployeeAboveThresholdRate !== undefined
          ? Math.max(0, w.rawAnnual - table.ssEmployeeThreshold) * table.ssEmployeeAboveThresholdRate
          : 0;
      const healthBaseRaw = table.healthAfterSocial ? Math.max(0, w.rawAnnual - social) : w.rawAnnual;
      const healthBase =
        table.healthCapAnnual !== undefined
          ? Math.min(healthBaseRaw, table.healthCapAnnual)
          : healthBaseRaw;
      const health = (table.healthEmployeeRate ?? 0) * healthBase;
      w.sv = round2(social + aboveThr + health);
      const deductibleSv = svDeductible
        ? (table.healthAfterSocial ? social + aboveThr : w.sv)
        : 0;
      w.regularTaxable = Math.max(0, w.rawAnnual - deductibleSv);
    } else if (w.pos.kind === 'self_employed') {
      if (table.ssSelfEmployedFlatAnnual !== undefined) {
        w.sv = w.rawAnnual > 0 ? round2(Math.min(w.rawAnnual, table.ssSelfEmployedFlatAnnual)) : 0;
      } else {
        const seBase =
          table.ssSelfEmployedCapAnnual !== undefined
            ? Math.min(w.rawAnnual, table.ssSelfEmployedCapAnnual)
            : w.rawAnnual;
        w.sv = round2(seBase * table.ssSelfEmployedRate);
      }
      w.regularTaxable = Math.max(0, w.rawAnnual - (svDeductible ? w.sv : 0));
    } else if (w.pos.kind === 'other_taxable') {
      w.regularTaxable = Math.max(0, w.rawAnnual);
    }
  }

  const socialSecurityTotal = round2(works.reduce((acc, w) => acc + w.sv, 0));
  const rawTaxable = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  const stdDeduction = rawTaxable > 0 ? (table.standardDeductionAnnual ?? 0) : 0;
  const allowanceAsCredit = table.allowanceAsTaxCredit === true;
  const taxableBaseAnnual = round2(
    Math.max(
      0,
      rawTaxable -
        stdDeduction -
        (allowanceAsCredit ? 0 : table.basicAllowanceAnnual) -
        clampNonNeg(input.extraTaxDeductibleAnnual),
    ),
  );
  const grossBracketTax = computeProgressiveTaxRaw(taxableBaseAnnual, table.brackets);
  const afterAllowanceTax = allowanceAsCredit
    ? Math.max(
        0,
        grossBracketTax -
          computeProgressiveTaxRaw(
            Math.min(taxableBaseAnnual, table.basicAllowanceAnnual),
            table.brackets,
          ),
      )
    : grossBracketTax;
  const surchargeMult = table.taxSurchargeMultiplier ?? 0;
  const incomeTaxGross = round2(afterAllowanceTax * (1 + surchargeMult));
  const totalCredits =
    (rawTaxable > 0 ? (table.basicTaxCreditAnnual ?? 0) : 0) +
    clampNonNeg(input.extraTaxCreditAnnual);
  const creditsApplied = round2(Math.min(incomeTaxGross, totalCredits));
  const effectiveTax = round2(Math.max(0, incomeTaxGross - creditsApplied));

  const weightTotal = works.reduce((acc, w) => acc + w.regularTaxable, 0);
  if (weightTotal > 0 && effectiveTax > 0) {
    let assigned = 0;
    const lastPositiveIdx = works.reduce((last, w, i) => (w.regularTaxable > 0 ? i : last), -1);
    for (let i = 0; i < works.length; i++) {
      const w = works[i];
      if (w.regularTaxable <= 0) continue;
      if (i === lastPositiveIdx) {
        w.regularTax = round2(effectiveTax - assigned);
      } else {
        const share = round2((effectiveTax * w.regularTaxable) / weightTotal);
        w.regularTax = share;
        assigned += share;
      }
    }
  }

  let sumPosNet = 0;
  const positionResults: GrossNetPositionResult[] = works.map((w) => {
    const netAnnual = w.isDirectNet
      ? round2(w.rawAnnual)
      : round2(Math.max(0, w.rawAnnual - w.sv - w.regularTax));
    sumPosNet += netAnnual;
    return {
      id: w.pos.id,
      kind: w.pos.kind,
      basis: w.isDirectNet ? 'net' : 'gross',
      amount: clampNonNeg(w.pos.amount),
      multiplier: clampNonNeg(w.pos.multiplier),
      currency: w.posCurrency,
      rawAnnual: w.rawAnnual,
      socialSecurityAnnual: w.sv,
      taxAnnual: w.regularTax,
      netContributionAnnual: netAnnual,
      netContributionMonthly: round2(netAnnual / 12),
      sharePct: 0,
    };
  });

  sumPosNet = round2(sumPosNet);
  for (const pr of positionResults) {
    pr.sharePct = sumPosNet > 0 ? Math.round((pr.netContributionAnnual / sumPosNet) * 1000) / 10 : 0;
  }

  const grossTotalAnnual = round2(works.reduce((acc, w) => acc + w.rawAnnual, 0));
  const customAdj = Number.isFinite(input.customMaintenanceAdjustmentAnnual)
    ? input.customMaintenanceAdjustmentAnnual
    : 0;
  const maintenanceNetAnnual = round2(Math.max(0, sumPosNet + customAdj));

  return {
    country,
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
