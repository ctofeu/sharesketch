import { stripJsonCodeFences } from '../partialImport';
import type { ValidationIssue } from '../validation';
import {
  PRIVATE_GROSS_NET_KIND,
  type AtFamilienbonusMode,
  type AtGrossNetReliefs,
  type ChAgeBand,
  type ChGrossNetReliefs,
  type DeGrossNetReliefs,
  type DeTaxClass,
  type DeWorkExpensesMode,
  type GrossNetCountry,
  type GrossNetEmploymentMode,
  type GrossNetInput,
  type PrivateGrossNetEnvelope,
  type SelfEmployedProfitMode,
} from './types';

export type PrivateGrossNetValidationResult =
  | { ok: true; input: GrossNetInput }
  | { ok: false; issues: ValidationIssue[] };

const ENVELOPE_ALLOWED_KEYS = new Set(['kind', 'v', 'localOnly', 'input']);
const INPUT_ALLOWED_KEYS = new Set([
  'country',
  'year',
  'mode',
  'salaryPaymentsPerYear',
  'employedGrossAnnual',
  'selfEmployedProfitMode',
  'selfEmployedProfitAnnual',
  'selfEmployedRevenueAnnual',
  'selfEmployedExpensesAnnual',
  'selfEmployedProfitYears',
  'at',
  'de',
  'ch',
  'extraTaxDeductibleAnnual',
  'extraTaxCreditAnnual',
  'customMaintenanceAdjustmentAnnual',
]);
const AT_ALLOWED_KEYS = new Set([
  'familienbonusMode',
  'childrenUnder18',
  'children18Plus',
  'unterhaltsabsetzbetragChildren',
  'singleParentCredit',
  'pendlerpauschaleAnnual',
  'pendlereuroAnnual',
  'grundfreibetragEnabled',
  'customSvAnnual',
]);
const DE_ALLOWED_KEYS = new Set([
  'taxClass',
  'singleParentChildren',
  'churchTaxRate',
  'kvZusatzbeitragPct',
  'pvChildrenCount',
  'workExpensesMode',
  'customWorkExpensesAnnual',
  'selfEmployedVorsorgeAnnual',
]);
const CH_ALLOWED_KEYS = new Set([
  'ageBand',
  'effectiveTaxRatePct',
  'pillar3aAnnual',
  'childTaxDeductionChildren',
  'customBvgAnnual',
]);

const COUNTRIES = new Set<GrossNetCountry>(['AT', 'DE', 'CH']);
const MODES = new Set<GrossNetEmploymentMode>(['employed', 'self_employed', 'combined']);
const PROFIT_MODES = new Set<SelfEmployedProfitMode>([
  'direct',
  'revenue_minus_expenses',
  'three_year_avg',
]);
const FABO_MODES = new Set<AtFamilienbonusMode>(['none', 'half', 'full']);
const DE_TAX_CLASSES = new Set<DeTaxClass>(['I', 'II', 'III', 'IV', 'V']);
const DE_WORK_MODES = new Set<DeWorkExpensesMode>(['pauschale_5pct', 'custom', 'none']);
const CH_AGE_BANDS = new Set<ChAgeBand>(['under_25', '25_34', '35_44', '45_54', '55_65']);

const MAX_AMOUNT = 1e9;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function checkAllowedKeys(
  obj: Record<string, unknown>,
  allowed: ReadonlySet<string>,
  prefix: string,
  issues: ValidationIssue[],
): void {
  for (const key of Object.keys(obj)) {
    if (!allowed.has(key)) {
      const path = prefix ? `${prefix}.${key}` : key;
      issues.push({
        path,
        code: 'unexpected_key',
        message: `Unexpected property "${path}" is not allowed (no real names, tax IDs, IBAN, lang, or region).`,
      });
    }
  }
}

function checkNonNegNumber(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
  max = MAX_AMOUNT,
): number {
  if (!isFiniteNumber(value) || value < 0 || value > max) {
    issues.push({
      path,
      code: 'invalid_number',
      message: `${path} must be a finite number between 0 and ${max}.`,
    });
    return 0;
  }
  return Object.is(value, -0) ? 0 : value;
}

function validateAt(raw: unknown, issues: ValidationIssue[]): AtGrossNetReliefs | undefined {
  if (!isPlainObject(raw)) {
    issues.push({ path: 'input.at', code: 'invalid_type', message: 'input.at must be an object.' });
    return undefined;
  }
  checkAllowedKeys(raw, AT_ALLOWED_KEYS, 'input.at', issues);
  if (!FABO_MODES.has(raw.familienbonusMode as AtFamilienbonusMode)) {
    issues.push({
      path: 'input.at.familienbonusMode',
      code: 'invalid_enum',
      message: 'familienbonusMode must be "none", "half", or "full".',
    });
  }
  const childrenUnder18 = Math.round(checkNonNegNumber(raw.childrenUnder18, 'input.at.childrenUnder18', issues, 20));
  const children18Plus = Math.round(checkNonNegNumber(raw.children18Plus, 'input.at.children18Plus', issues, 20));
  const unterhaltsabsetzbetragChildren = Math.round(
    checkNonNegNumber(raw.unterhaltsabsetzbetragChildren, 'input.at.unterhaltsabsetzbetragChildren', issues, 20),
  );
  if (typeof raw.singleParentCredit !== 'boolean') {
    issues.push({ path: 'input.at.singleParentCredit', code: 'invalid_type', message: 'Must be a boolean.' });
  }
  if (typeof raw.grundfreibetragEnabled !== 'boolean') {
    issues.push({ path: 'input.at.grundfreibetragEnabled', code: 'invalid_type', message: 'Must be a boolean.' });
  }
  const pendlerpauschaleAnnual = checkNonNegNumber(raw.pendlerpauschaleAnnual, 'input.at.pendlerpauschaleAnnual', issues);
  const pendlereuroAnnual = checkNonNegNumber(raw.pendlereuroAnnual, 'input.at.pendlereuroAnnual', issues);
  const customSvAnnual =
    raw.customSvAnnual !== undefined
      ? checkNonNegNumber(raw.customSvAnnual, 'input.at.customSvAnnual', issues)
      : undefined;

  return {
    familienbonusMode: raw.familienbonusMode as AtFamilienbonusMode,
    childrenUnder18,
    children18Plus,
    unterhaltsabsetzbetragChildren,
    singleParentCredit: Boolean(raw.singleParentCredit),
    pendlerpauschaleAnnual,
    pendlereuroAnnual,
    grundfreibetragEnabled: Boolean(raw.grundfreibetragEnabled),
    ...(customSvAnnual !== undefined ? { customSvAnnual } : {}),
  };
}

function validateDe(raw: unknown, issues: ValidationIssue[]): DeGrossNetReliefs | undefined {
  if (!isPlainObject(raw)) {
    issues.push({ path: 'input.de', code: 'invalid_type', message: 'input.de must be an object.' });
    return undefined;
  }
  checkAllowedKeys(raw, DE_ALLOWED_KEYS, 'input.de', issues);
  if (!DE_TAX_CLASSES.has(raw.taxClass as DeTaxClass)) {
    issues.push({ path: 'input.de.taxClass', code: 'invalid_enum', message: 'taxClass must be I–V.' });
  }
  if (raw.churchTaxRate !== 0 && raw.churchTaxRate !== 8 && raw.churchTaxRate !== 9) {
    issues.push({ path: 'input.de.churchTaxRate', code: 'invalid_enum', message: 'churchTaxRate must be 0, 8, or 9.' });
  }
  if (!DE_WORK_MODES.has(raw.workExpensesMode as DeWorkExpensesMode)) {
    issues.push({
      path: 'input.de.workExpensesMode',
      code: 'invalid_enum',
      message: 'workExpensesMode must be "pauschale_5pct", "custom", or "none".',
    });
  }
  const singleParentChildren = Math.round(checkNonNegNumber(raw.singleParentChildren, 'input.de.singleParentChildren', issues, 20));
  const kvZusatzbeitragPct = checkNonNegNumber(raw.kvZusatzbeitragPct, 'input.de.kvZusatzbeitragPct', issues, 20);
  const pvChildrenCount = Math.round(checkNonNegNumber(raw.pvChildrenCount, 'input.de.pvChildrenCount', issues, 20));
  const customWorkExpensesAnnual =
    raw.customWorkExpensesAnnual !== undefined
      ? checkNonNegNumber(raw.customWorkExpensesAnnual, 'input.de.customWorkExpensesAnnual', issues)
      : undefined;
  const selfEmployedVorsorgeAnnual = checkNonNegNumber(
    raw.selfEmployedVorsorgeAnnual,
    'input.de.selfEmployedVorsorgeAnnual',
    issues,
  );

  return {
    taxClass: raw.taxClass as DeTaxClass,
    singleParentChildren,
    churchTaxRate: raw.churchTaxRate as 0 | 8 | 9,
    kvZusatzbeitragPct,
    pvChildrenCount,
    workExpensesMode: raw.workExpensesMode as DeWorkExpensesMode,
    ...(customWorkExpensesAnnual !== undefined ? { customWorkExpensesAnnual } : {}),
    selfEmployedVorsorgeAnnual,
  };
}

function validateCh(raw: unknown, issues: ValidationIssue[]): ChGrossNetReliefs | undefined {
  if (!isPlainObject(raw)) {
    issues.push({ path: 'input.ch', code: 'invalid_type', message: 'input.ch must be an object.' });
    return undefined;
  }
  checkAllowedKeys(raw, CH_ALLOWED_KEYS, 'input.ch', issues);
  if (!CH_AGE_BANDS.has(raw.ageBand as ChAgeBand)) {
    issues.push({ path: 'input.ch.ageBand', code: 'invalid_enum', message: 'Invalid CH ageBand.' });
  }
  const effectiveTaxRatePct =
    raw.effectiveTaxRatePct !== undefined
      ? checkNonNegNumber(raw.effectiveTaxRatePct, 'input.ch.effectiveTaxRatePct', issues, 60)
      : undefined;
  const pillar3aAnnual = checkNonNegNumber(raw.pillar3aAnnual, 'input.ch.pillar3aAnnual', issues);
  const childTaxDeductionChildren = Math.round(
    checkNonNegNumber(raw.childTaxDeductionChildren, 'input.ch.childTaxDeductionChildren', issues, 20),
  );
  const customBvgAnnual =
    raw.customBvgAnnual !== undefined
      ? checkNonNegNumber(raw.customBvgAnnual, 'input.ch.customBvgAnnual', issues)
      : undefined;

  return {
    ageBand: raw.ageBand as ChAgeBand,
    ...(effectiveTaxRatePct !== undefined ? { effectiveTaxRatePct } : {}),
    pillar3aAnnual,
    childTaxDeductionChildren,
    ...(customBvgAnnual !== undefined ? { customBvgAnnual } : {}),
  };
}

export function validatePrivateGrossNetInput(raw: unknown): PrivateGrossNetValidationResult {
  const issues: ValidationIssue[] = [];
  if (!isPlainObject(raw)) {
    return {
      ok: false,
      issues: [{ path: 'input', code: 'invalid_type', message: 'Gross-to-Net input must be a JSON object.' }],
    };
  }
  checkAllowedKeys(raw, INPUT_ALLOWED_KEYS, 'input', issues);

  if (!COUNTRIES.has(raw.country as GrossNetCountry)) {
    issues.push({ path: 'input.country', code: 'invalid_country', message: 'country must be "AT", "DE", or "CH".' });
  }
  if (!isFiniteNumber(raw.year) || !Number.isInteger(raw.year) || raw.year < 1900 || raw.year > 2200) {
    issues.push({ path: 'input.year', code: 'invalid_year', message: 'year must be an integer between 1900 and 2200.' });
  }
  if (!MODES.has(raw.mode as GrossNetEmploymentMode)) {
    issues.push({ path: 'input.mode', code: 'invalid_enum', message: 'mode must be "employed", "self_employed", or "combined".' });
  }
  if (raw.salaryPaymentsPerYear !== 12 && raw.salaryPaymentsPerYear !== 13 && raw.salaryPaymentsPerYear !== 14) {
    issues.push({ path: 'input.salaryPaymentsPerYear', code: 'invalid_enum', message: 'salaryPaymentsPerYear must be 12, 13, or 14.' });
  }
  if (!PROFIT_MODES.has(raw.selfEmployedProfitMode as SelfEmployedProfitMode)) {
    issues.push({ path: 'input.selfEmployedProfitMode', code: 'invalid_enum', message: 'Invalid selfEmployedProfitMode.' });
  }

  const employedGrossAnnual = checkNonNegNumber(raw.employedGrossAnnual, 'input.employedGrossAnnual', issues);
  const selfEmployedProfitAnnual = checkNonNegNumber(raw.selfEmployedProfitAnnual, 'input.selfEmployedProfitAnnual', issues);
  const selfEmployedRevenueAnnual =
    raw.selfEmployedRevenueAnnual !== undefined
      ? checkNonNegNumber(raw.selfEmployedRevenueAnnual, 'input.selfEmployedRevenueAnnual', issues)
      : undefined;
  const selfEmployedExpensesAnnual =
    raw.selfEmployedExpensesAnnual !== undefined
      ? checkNonNegNumber(raw.selfEmployedExpensesAnnual, 'input.selfEmployedExpensesAnnual', issues)
      : undefined;

  let selfEmployedProfitYears: [number, number, number] | undefined;
  if (raw.selfEmployedProfitYears !== undefined) {
    if (!Array.isArray(raw.selfEmployedProfitYears) || raw.selfEmployedProfitYears.length !== 3) {
      issues.push({
        path: 'input.selfEmployedProfitYears',
        code: 'invalid_type',
        message: 'selfEmployedProfitYears must be an array of 3 numbers.',
      });
    } else {
      selfEmployedProfitYears = [
        checkNonNegNumber(raw.selfEmployedProfitYears[0], 'input.selfEmployedProfitYears[0]', issues),
        checkNonNegNumber(raw.selfEmployedProfitYears[1], 'input.selfEmployedProfitYears[1]', issues),
        checkNonNegNumber(raw.selfEmployedProfitYears[2], 'input.selfEmployedProfitYears[2]', issues),
      ];
    }
  }

  const at = raw.at !== undefined ? validateAt(raw.at, issues) : undefined;
  const de = raw.de !== undefined ? validateDe(raw.de, issues) : undefined;
  const ch = raw.ch !== undefined ? validateCh(raw.ch, issues) : undefined;

  const extraTaxDeductibleAnnual = checkNonNegNumber(
    raw.extraTaxDeductibleAnnual,
    'input.extraTaxDeductibleAnnual',
    issues,
  );
  const extraTaxCreditAnnual = checkNonNegNumber(
    raw.extraTaxCreditAnnual,
    'input.extraTaxCreditAnnual',
    issues,
  );

  let customMaintenanceAdjustmentAnnual = 0;
  if (
    !isFiniteNumber(raw.customMaintenanceAdjustmentAnnual) ||
    Math.abs(raw.customMaintenanceAdjustmentAnnual) > MAX_AMOUNT
  ) {
    issues.push({
      path: 'input.customMaintenanceAdjustmentAnnual',
      code: 'invalid_number',
      message: `customMaintenanceAdjustmentAnnual must be a finite number within ±${MAX_AMOUNT}.`,
    });
  } else {
    customMaintenanceAdjustmentAnnual = Object.is(raw.customMaintenanceAdjustmentAnnual, -0)
      ? 0
      : raw.customMaintenanceAdjustmentAnnual;
  }

  if (issues.length > 0) return { ok: false, issues };

  const out: GrossNetInput = {
    country: raw.country as GrossNetCountry,
    year: raw.year as number,
    mode: raw.mode as GrossNetEmploymentMode,
    salaryPaymentsPerYear: raw.salaryPaymentsPerYear as 12 | 13 | 14,
    employedGrossAnnual,
    selfEmployedProfitMode: raw.selfEmployedProfitMode as SelfEmployedProfitMode,
    selfEmployedProfitAnnual,
    ...(selfEmployedRevenueAnnual !== undefined ? { selfEmployedRevenueAnnual } : {}),
    ...(selfEmployedExpensesAnnual !== undefined ? { selfEmployedExpensesAnnual } : {}),
    ...(selfEmployedProfitYears ? { selfEmployedProfitYears } : {}),
    ...(at ? { at } : {}),
    ...(de ? { de } : {}),
    ...(ch ? { ch } : {}),
    extraTaxDeductibleAnnual,
    extraTaxCreditAnnual,
    customMaintenanceAdjustmentAnnual,
  };

  return { ok: true, input: out };
}

export function exportPrivateGrossNetJson(input: GrossNetInput, pretty = true): string {
  const envelope: PrivateGrossNetEnvelope = {
    kind: PRIVATE_GROSS_NET_KIND,
    v: 1,
    localOnly: true,
    input,
  };
  return JSON.stringify(envelope, null, pretty ? 2 : 0);
}

export function importPrivateGrossNetJson(rawJson: string): PrivateGrossNetValidationResult {
  const cleaned = stripJsonCodeFences(rawJson);
  if (cleaned.length === 0) {
    return {
      ok: false,
      issues: [{ path: '', code: 'empty_json', message: 'JSON input is empty.' }],
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    return {
      ok: false,
      issues: [
        {
          path: '',
          code: 'parse_error',
          message: err instanceof Error ? err.message : 'Invalid JSON syntax.',
        },
      ],
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      issues: [{ path: '', code: 'invalid_type', message: 'Private Gross-to-Net export must be a JSON object.' }],
    };
  }

  const issues: ValidationIssue[] = [];
  checkAllowedKeys(parsed, ENVELOPE_ALLOWED_KEYS, '', issues);

  if (parsed.kind !== PRIVATE_GROSS_NET_KIND || parsed.v !== 1 || parsed.localOnly !== true) {
    issues.push({
      path: 'kind',
      code: 'invalid_envelope',
      message: `Expected { kind: "${PRIVATE_GROSS_NET_KIND}", v: 1, localOnly: true }.`,
    });
  }

  if (issues.length > 0) return { ok: false, issues };
  return validatePrivateGrossNetInput(parsed.input);
}
