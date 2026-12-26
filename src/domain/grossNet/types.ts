import type { RulesetWarning } from '../rulesetAdapter';

export const PRIVATE_GROSS_NET_KIND = 'sharesketch_gross_net_private' as const;
export const MAX_GROSS_NET_POSITIONS = 12;
export const DEFAULT_CHF_TO_EUR_RATE = 1.06;

export type GrossNetCurrency =
  | 'EUR'
  | 'CHF'
  | 'GBP'
  | 'USD'
  | 'CAD'
  | 'AUD'
  | 'NZD'
  | 'DKK'
  | 'SEK'
  | 'NOK'
  | 'ISK'
  | 'BAM'
  | 'RSD'
  | 'PLN'
  | 'CZK'
  | 'HUF'
  | 'RON';
export type GrossNetPositionCurrency =
  | 'EUR'
  | 'CHF'
  | 'USD'
  | 'GBP'
  | 'CAD'
  | 'AUD'
  | 'NZD'
  | 'DKK'
  | 'SEK'
  | 'NOK'
  | 'ISK'
  | 'BAM'
  | 'RSD'
  | 'PLN'
  | 'CZK'
  | 'HUF'
  | 'RON';
export type GrossNetForeignCurrency = Exclude<GrossNetPositionCurrency, 'EUR'>;
export const GROSS_NET_POSITION_CURRENCIES: readonly GrossNetPositionCurrency[] = [
  'EUR',
  'CHF',
  'USD',
  'GBP',
  'CAD',
  'AUD',
  'NZD',
  'DKK',
  'SEK',
  'NOK',
  'ISK',
  'BAM',
  'RSD',
  'PLN',
  'CZK',
  'HUF',
  'RON',
];
export const DEFAULT_FX_TO_EUR_RATES: Readonly<Record<GrossNetForeignCurrency, number>> = {
  CHF: DEFAULT_CHF_TO_EUR_RATE,
  USD: 0.92,
  GBP: 1.17,
  CAD: 0.67,
  AUD: 0.61,
  NZD: 0.56,
  DKK: 0.134,
  SEK: 0.088,
  NOK: 0.086,
  ISK: 0.0067,
  BAM: 0.5113,
  RSD: 0.00855,
  PLN: 0.235,
  CZK: 0.04,
  HUF: 0.0025,
  RON: 0.201,
};
export type GrossNetCountry =
  | 'AT'
  | 'DE'
  | 'CH'
  | 'UK'
  | 'US'
  | 'FR'
  | 'NL'
  | 'CA'
  | 'AU'
  | 'ES'
  | 'DK'
  | 'SE'
  | 'NO'
  | 'FI'
  | 'BE'
  | 'IT'
  | 'LU'
  | 'LI'
  | 'IE'
  | 'NZ'
  | 'MT'
  | 'IS'
  | 'HR'
  | 'BA'
  | 'RS'
  | 'ME'
  | 'SI'
  | 'PL'
  | 'CZ'
  | 'SK'
  | 'HU'
  | 'PT'
  | 'GR'
  | 'CY'
  | 'RO'
  | 'BG'
  | 'EE'
  | 'LV'
  | 'LT';

export const ALL_GROSS_NET_COUNTRIES: readonly GrossNetCountry[] = [
  'AT',
  'DE',
  'CH',
  'UK',
  'US',
  'FR',
  'NL',
  'CA',
  'AU',
  'ES',
  'DK',
  'SE',
  'NO',
  'FI',
  'BE',
  'IT',
  'LU',
  'LI',
  'IE',
  'NZ',
  'MT',
  'IS',
  'HR',
  'BA',
  'RS',
  'ME',
  'SI',
  'PL',
  'CZ',
  'SK',
  'HU',
  'PT',
  'GR',
  'CY',
  'RO',
  'BG',
  'EE',
  'LV',
  'LT',
];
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
  currency?: GrossNetPositionCurrency;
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

export interface UsGrossNetReliefs {
  headOfHousehold: boolean;
}

export interface FrGrossNetReliefs {
  childParts: number;
}

export interface GrossNetInput {
  country: GrossNetCountry;
  year: number;
  chfToEurRate?: number;
  fxRatesToEur?: Partial<Record<GrossNetForeignCurrency, number>>;
  positions: GrossNetPosition[];
  at?: AtGrossNetReliefs;
  de?: DeGrossNetReliefs;
  ch?: ChGrossNetReliefs;
  us?: UsGrossNetReliefs;
  fr?: FrGrossNetReliefs;
  extraTaxDeductibleAnnual: number;
  extraTaxCreditAnnual: number;
  customMaintenanceAdjustmentAnnual: number;
}

export interface GrossNetScenarioContext {
  slotId: string;
  parentId: string;
  country: GrossNetCountry;
  /** Active scenario country code (may differ from tax engine `country` for LI/LU/BE/IT). */
  scenarioCountry?: string;
  year: number;
  currency: GrossNetPositionCurrency;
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
  currency: GrossNetPositionCurrency;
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
  currency: GrossNetCurrency;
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
  if (country === 'AT' || country === 'ES' || country === 'PT' || country === 'GR') return 14;
  if (country === 'CH' || country === 'LI' || country === 'IT' || country === 'BE') return 13;
  return 12;
}

export function currencyForCountry(country: GrossNetCountry): GrossNetCurrency {
  if (country === 'CH' || country === 'LI') return 'CHF';
  if (country === 'UK') return 'GBP';
  if (country === 'US') return 'USD';
  if (country === 'CA') return 'CAD';
  if (country === 'AU') return 'AUD';
  if (country === 'NZ') return 'NZD';
  if (country === 'DK') return 'DKK';
  if (country === 'SE') return 'SEK';
  if (country === 'NO') return 'NOK';
  if (country === 'IS') return 'ISK';
  if (country === 'BA') return 'BAM';
  if (country === 'RS') return 'RSD';
  if (country === 'PL') return 'PLN';
  if (country === 'CZ') return 'CZK';
  if (country === 'HU') return 'HUF';
  if (country === 'RO') return 'RON';
  return 'EUR';
}

export function resolveChfToEurRate(rate: number | undefined): number {
  if (typeof rate === 'number' && Number.isFinite(rate) && rate >= 0.1 && rate <= 10) {
    return rate;
  }
  return DEFAULT_CHF_TO_EUR_RATE;
}

export function resolveFxRateToEur(
  currency: GrossNetForeignCurrency,
  input: Pick<GrossNetInput, 'chfToEurRate' | 'fxRatesToEur'>,
): number {
  const candidate =
    currency === 'CHF'
      ? input.chfToEurRate ?? input.fxRatesToEur?.CHF
      : input.fxRatesToEur?.[currency];
  if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate >= 0.05 && candidate <= 20) {
    return candidate;
  }
  return DEFAULT_FX_TO_EUR_RATES[currency];
}

export function resolveAllFxRatesToEur(
  input: Pick<GrossNetInput, 'chfToEurRate' | 'fxRatesToEur'>,
): Record<GrossNetForeignCurrency, number> {
  return {
    CHF: resolveFxRateToEur('CHF', input),
    USD: resolveFxRateToEur('USD', input),
    GBP: resolveFxRateToEur('GBP', input),
    CAD: resolveFxRateToEur('CAD', input),
    AUD: resolveFxRateToEur('AUD', input),
    NZD: resolveFxRateToEur('NZD', input),
    DKK: resolveFxRateToEur('DKK', input),
    SEK: resolveFxRateToEur('SEK', input),
    NOK: resolveFxRateToEur('NOK', input),
    ISK: resolveFxRateToEur('ISK', input),
    BAM: resolveFxRateToEur('BAM', input),
    RSD: resolveFxRateToEur('RSD', input),
    PLN: resolveFxRateToEur('PLN', input),
    CZK: resolveFxRateToEur('CZK', input),
    HUF: resolveFxRateToEur('HUF', input),
    RON: resolveFxRateToEur('RON', input),
  };
}

/**
 * Converts a monetary amount across EUR, CHF, USD, and GBP using `1 <foreign> = rate EUR`
 * rates, pivoting through EUR. Accepts either a legacy numeric `chfToEurRate` or a rate map.
 */
export function convertCurrencyAmount(
  amount: number,
  from: GrossNetPositionCurrency,
  to: GrossNetPositionCurrency,
  ratesOrChfRate:
    | number
    | Partial<Record<GrossNetForeignCurrency, number>> = DEFAULT_CHF_TO_EUR_RATE,
): number {
  if (from === to) return amount;
  const getRate = (cur: GrossNetForeignCurrency): number => {
    if (typeof ratesOrChfRate === 'number') {
      return cur === 'CHF' ? resolveChfToEurRate(ratesOrChfRate) : DEFAULT_FX_TO_EUR_RATES[cur];
    }
    const candidate = ratesOrChfRate[cur];
    if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate >= 0.05 && candidate <= 20) {
      return candidate;
    }
    return DEFAULT_FX_TO_EUR_RATES[cur];
  };
  const eurAmount = from === 'EUR' ? amount : amount * getRate(from);
  const raw = to === 'EUR' ? eurAmount : eurAmount / getRate(to);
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
  const totalChildren = context.childrenUnder18Count + context.children18PlusCount;
  const frChildParts =
    totalChildren <= 0 ? 0 : totalChildren === 1 ? 0.5 : totalChildren === 2 ? 1 : 1 + (totalChildren - 2);
  return {
    country: context.country,
    year: context.year,
    positions: [createGrossNetPosition('employed', context.country, [])],
    at: defaultAtReliefs(context),
    de: defaultDeReliefs(context),
    ch: defaultChReliefs(context),
    us: { headOfHousehold: context.isPrimaryCarerAnyChild && totalChildren > 0 },
    fr: { childParts: frChildParts },
    extraTaxDeductibleAnnual: 0,
    extraTaxCreditAnnual: 0,
    customMaintenanceAdjustmentAnnual: 0,
  };
}
