import type { RulesetWarning } from '../rulesetAdapter';

export const PRIVATE_GROSS_NET_KIND = 'sharesketch_gross_net_private' as const;
export const MAX_GROSS_NET_POSITIONS = 12;
export const DEFAULT_CHF_TO_EUR_RATE = 1.06;

export type GrossNetCurrency = 'EUR' | 'CHF';
export type GrossNetCountry = 'AT' | 'DE' | 'CH';
export type GrossNetPositionKind =
  | 'employed'
  | 'self_employed'
  | 'childcare_benefit'
  | 'unemployment_benefit'
  | 'other_net'
  | 'other_taxable';
export type GrossNetAmountBasis = 'gross' | 'net';

export type AtFamilienbonusMode = 'none' | 'half' | 'full';
export type DeTaxClass = 'I' | 'II' | 'III' | 'IV' | 'V';
export type DeWorkExpensesMode = 'pauschale_5pct' | 'custom' | 'none';
export type ChAgeBand = 'under_25' | '25_34' | '35_44' | '45_54' | '55_65';

export interface GrossNetPosition {
  id: string;
  kind: GrossNetPositionKind;
  basis: GrossNetAmountBasis;
  amount: number;
  multiplier: number;
  currency?: GrossNetCurrency;
}

export interface AtGrossNetReliefs {
  familienbonusMode: AtFamilienbonusMode;
  childrenUnder18: number;
  children18Plus: number;
  unterhaltsabsetzbetragChildren: number;
  singleParentCredit: boolean;
  pendlerpauschaleAnnual: number;
  pendlereuroAnnual: number;
  grundfreibetragEnabled: boolean;
  customSvAnnual?: number;
}

export interface DeGrossNetReliefs {
  taxClass: DeTaxClass;
  singleParentChildren: number;
  churchTaxRate: 0 | 8 | 9;
  kvZusatzbeitragPct: number;
  pvChildrenCount: number;
  workExpensesMode: DeWorkExpensesMode;
  customWorkExpensesAnnual?: number;
  selfEmployedVorsorgeAnnual: number;
}

export interface ChGrossNetReliefs {
  ageBand: ChAgeBand;
  effectiveTaxRatePct?: number;
  pillar3aAnnual: number;
  childTaxDeductionChildren: number;
  customBvgAnnual?: number;
}

export interface GrossNetInput {
  country: GrossNetCountry;
  year: number;
  chfToEurRate?: number;
  positions: GrossNetPosition[];
  at?: AtGrossNetReliefs;
  de?: DeGrossNetReliefs;
  ch?: ChGrossNetReliefs;
  extraTaxDeductibleAnnual: number;
  extraTaxCreditAnnual: number;
  customMaintenanceAdjustmentAnnual: number;
}

export interface GrossNetScenarioContext {
  slotId: string;
  parentId: string;
  country: GrossNetCountry;
  year: number;
  currency: GrossNetCurrency;
  localRegion?: string;
  childrenUnder18Count: number;
  children18PlusCount: number;
  isPrimaryCarerAnyChild: boolean;
  isCashPayerAnyChild: boolean;
}

export interface GrossNetPositionResult {
  id: string;
  kind: GrossNetPositionKind;
  basis: GrossNetAmountBasis;
  amount: number;
  multiplier: number;
  currency: GrossNetCurrency;
  rawAnnual: number;
  socialSecurityAnnual: number;
  taxAnnual: number;
  netContributionAnnual: number;
  netContributionMonthly: number;
  sharePct: number;
}

export interface GrossNetResult {
  country: GrossNetCountry;
  tableYear: number;
  currency: 'EUR' | 'CHF';
  grossTotalAnnual: number;
  socialSecurityAnnual: number;
  taxableBaseAnnual: number;
  incomeTaxAnnual: number;
  taxCreditsAppliedAnnual: number;
  actualNetAnnual: number;
  actualNetMonthly: number;
  maintenanceAdjustmentDeltaAnnual: number;
  maintenanceNetAnnual: number;
  maintenanceNetMonthly: number;
  positionResults: readonly GrossNetPositionResult[];
  warnings: readonly RulesetWarning[];
}

export interface PrivateGrossNetEnvelope {
  kind: typeof PRIVATE_GROSS_NET_KIND;
  v: 1;
  localOnly: true;
  input: GrossNetInput;
}

export function defaultPaymentsForCountry(country: GrossNetCountry): 12 | 13 | 14 {
  if (country === 'AT') return 14;
  if (country === 'CH') return 13;
  return 12;
}

export function currencyForCountry(country: GrossNetCountry): GrossNetCurrency {
  return country === 'CH' ? 'CHF' : 'EUR';
}

export function resolveChfToEurRate(rate: number | undefined): number {
  if (typeof rate === 'number' && Number.isFinite(rate) && rate >= 0.1 && rate <= 10) {
    return rate;
  }
  return DEFAULT_CHF_TO_EUR_RATE;
}

/**
 * Converts a monetary amount between EUR and CHF using `1 CHF = chfToEurRate EUR`.
 */
export function convertCurrencyAmount(
  amount: number,
  from: GrossNetCurrency,
  to: GrossNetCurrency,
  chfToEurRate: number = DEFAULT_CHF_TO_EUR_RATE,
): number {
  if (from === to) return amount;
  const rate = resolveChfToEurRate(chfToEurRate);
  const raw = from === 'CHF' ? amount * rate : amount / rate;
  const rounded = Math.round(raw * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function defaultPositionConfig(
  kind: GrossNetPositionKind,
  country: GrossNetCountry,
): { basis: GrossNetAmountBasis; multiplier: number } {
  switch (kind) {
    case 'employed':
      return { basis: 'gross', multiplier: defaultPaymentsForCountry(country) };
    case 'self_employed':
      return { basis: 'gross', multiplier: 1 };
    case 'childcare_benefit':
      return { basis: 'net', multiplier: 12 };
    case 'unemployment_benefit':
      return { basis: 'net', multiplier: 6 };
    case 'other_net':
      return { basis: 'net', multiplier: 12 };
    case 'other_taxable':
      return { basis: 'gross', multiplier: 12 };
  }
}

export function createGrossNetPosition(
  kind: GrossNetPositionKind,
  country: GrossNetCountry,
  existingIds: readonly string[],
): GrossNetPosition {
  const used = new Set(existingIds);
  let id = `pos_${existingIds.length + 1}`;
  for (let i = 1; i <= MAX_GROSS_NET_POSITIONS + 20; i++) {
    const candidate = `pos_${i}`;
    if (!used.has(candidate)) {
      id = candidate;
      break;
    }
  }
  const { basis, multiplier } = defaultPositionConfig(kind, country);
  return { id, kind, basis, amount: 0, multiplier };
}

export function defaultAtReliefs(context: GrossNetScenarioContext): AtGrossNetReliefs {
  const totalChildren = context.childrenUnder18Count + context.children18PlusCount;
  return {
    familienbonusMode: totalChildren > 0 ? 'half' : 'none',
    childrenUnder18: context.childrenUnder18Count,
    children18Plus: context.children18PlusCount,
    unterhaltsabsetzbetragChildren: context.isCashPayerAnyChild ? totalChildren : 0,
    singleParentCredit: context.isPrimaryCarerAnyChild && totalChildren > 0,
    pendlerpauschaleAnnual: 0,
    pendlereuroAnnual: 0,
    grundfreibetragEnabled: true,
  };
}

export function defaultDeReliefs(context: GrossNetScenarioContext): DeGrossNetReliefs {
  const totalChildren = context.childrenUnder18Count + context.children18PlusCount;
  return {
    taxClass: context.isPrimaryCarerAnyChild && totalChildren > 0 ? 'II' : 'I',
    singleParentChildren: Math.max(1, totalChildren),
    churchTaxRate: 0,
    kvZusatzbeitragPct: context.year <= 2025 ? 2.5 : 2.7,
    pvChildrenCount: totalChildren,
    workExpensesMode: 'pauschale_5pct',
    selfEmployedVorsorgeAnnual: 0,
  };
}

export function defaultChReliefs(context: GrossNetScenarioContext): ChGrossNetReliefs {
  const totalChildren = context.childrenUnder18Count + context.children18PlusCount;
  return {
    ageBand: '35_44',
    pillar3aAnnual: 0,
    childTaxDeductionChildren: totalChildren,
  };
}

export function createDefaultGrossNetInput(context: GrossNetScenarioContext): GrossNetInput {
  return {
    country: context.country,
    year: context.year,
    positions: [createGrossNetPosition('employed', context.country, [])],
    at: defaultAtReliefs(context),
    de: defaultDeReliefs(context),
    ch: defaultChReliefs(context),
    extraTaxDeductibleAnnual: 0,
    extraTaxCreditAnnual: 0,
    customMaintenanceAdjustmentAnnual: 0,
  };
}
