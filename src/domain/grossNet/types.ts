import type { RulesetWarning } from '../rulesetAdapter';

export const PRIVATE_GROSS_NET_KIND = 'sharesketch_gross_net_private' as const;

export type GrossNetCountry = 'AT' | 'DE' | 'CH';
export type GrossNetEmploymentMode = 'employed' | 'self_employed' | 'combined';
export type SelfEmployedProfitMode = 'direct' | 'revenue_minus_expenses' | 'three_year_avg';
export type AtFamilienbonusMode = 'none' | 'half' | 'full';
export type DeTaxClass = 'I' | 'II' | 'III' | 'IV' | 'V';
export type DeWorkExpensesMode = 'pauschale_5pct' | 'custom' | 'none';
export type ChAgeBand = 'under_25' | '25_34' | '35_44' | '45_54' | '55_65';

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
  mode: GrossNetEmploymentMode;
  salaryPaymentsPerYear: 12 | 13 | 14;
  employedGrossAnnual: number;
  selfEmployedProfitMode: SelfEmployedProfitMode;
  selfEmployedProfitAnnual: number;
  selfEmployedRevenueAnnual?: number;
  selfEmployedExpensesAnnual?: number;
  selfEmployedProfitYears?: [number, number, number];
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
  currency: 'EUR' | 'CHF';
  localRegion?: string;
  childrenUnder18Count: number;
  children18PlusCount: number;
  isPrimaryCarerAnyChild: boolean;
  isCashPayerAnyChild: boolean;
}

export interface GrossNetStep {
  id: string;
  labelKey: string;
  amountAnnual: number;
  note?: string;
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
  steps: readonly GrossNetStep[];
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

export function currencyForCountry(country: GrossNetCountry): 'EUR' | 'CHF' {
  return country === 'CH' ? 'CHF' : 'EUR';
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
  const region = context.localRegion?.trim().toUpperCase();
  const churchDefault: 0 | 8 | 9 =
    region === 'DE-BY' || region === 'DE-BW' ? 0 : 0;
  return {
    taxClass: context.isPrimaryCarerAnyChild && totalChildren > 0 ? 'II' : 'I',
    singleParentChildren: Math.max(1, totalChildren),
    churchTaxRate: churchDefault,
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
    mode: 'employed',
    salaryPaymentsPerYear: defaultPaymentsForCountry(context.country),
    employedGrossAnnual: 0,
    selfEmployedProfitMode: 'direct',
    selfEmployedProfitAnnual: 0,
    at: defaultAtReliefs(context),
    de: defaultDeReliefs(context),
    ch: defaultChReliefs(context),
    extraTaxDeductibleAnnual: 0,
    extraTaxCreditAnnual: 0,
    customMaintenanceAdjustmentAnnual: 0,
  };
}
