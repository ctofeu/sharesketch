import { stripJsonCodeFences } from '../partialImport';
import type { ValidationIssue } from '../validation';
import {
  MAX_GROSS_NET_POSITIONS,
  PRIVATE_GROSS_NET_KIND,
  type AtFamilienbonusMode,
  type AtGrossNetReliefs,
  type ChAgeBand,
  type ChGrossNetReliefs,
  type DeGrossNetReliefs,
  type DeTaxClass,
  type DeWorkExpensesMode,
  type FrGrossNetReliefs,
  type GrossNetAmountBasis,
  type GrossNetCountry,
  type GrossNetForeignCurrency,
  type GrossNetInput,
  type GrossNetPosition,
  type GrossNetPositionCurrency,
  type GrossNetPositionKind,
  type PrivateGrossNetEnvelope,
  type UsGrossNetReliefs,
} from './types';

export type PrivateGrossNetValidationResult =
  | { ok: true; input: GrossNetInput }
  | { ok: false; issues: ValidationIssue[] };

const ENVELOPE_ALLOWED_KEYS = new Set(['kind', 'v', 'localOnly', 'input']);
const INPUT_ALLOWED_KEYS = new Set([
  'country',
  'year',
  'chfToEurRate',
  'fxRatesToEur',
  'positions',
  'at',
  'de',
  'ch',
  'us',
  'fr',
  'extraTaxDeductibleAnnual',
  'extraTaxCreditAnnual',
  'customMaintenanceAdjustmentAnnual',
]);
const POSITION_ALLOWED_KEYS = new Set(['id', 'kind', 'basis', 'amount', 'multiplier', 'currency']);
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

const POSITION_CURRENCIES = new Set<GrossNetPositionCurrency>([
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
]);
const FX_RATE_KEYS = new Set<GrossNetForeignCurrency>([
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
]);
const COUNTRIES = new Set<GrossNetCountry>([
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
]);
const POSITION_KINDS = new Set<GrossNetPositionKind>([
  'employed',
  'self_employed',
  'childcare_benefit',
  'unemployment_benefit',
  'other_net',
  'other_taxable',
]);
const AMOUNT_BASES = new Set<GrossNetAmountBasis>(['gross', 'net']);
const FABO_MODES = new Set<AtFamilienbonusMode>(['none', 'half', 'full']);
const DE_TAX_CLASSES = new Set<DeTaxClass>(['I', 'II', 'III', 'IV', 'V']);
const DE_WORK_MODES = new Set<DeWorkExpensesMode>(['pauschale_5pct', 'custom', 'none']);
const CH_AGE_BANDS = new Set<ChAgeBand>(['under_25', '25_34', '35_44', '45_54', '55_65']);
const ID_RE = /^[a-zA-Z0-9_-]{1,32}$/;

const MAX_AMOUNT = 1e9;
const MAX_MULTIPLIER = 36;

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

function validatePositions(raw: unknown, issues: ValidationIssue[]): GrossNetPosition[] {
  if (!Array.isArray(raw)) {
    issues.push({ path: 'input.positions', code: 'invalid_type', message: 'positions must be an array.' });
    return [];
  }
  if (raw.length < 1 || raw.length > MAX_GROSS_NET_POSITIONS) {
    issues.push({
      path: 'input.positions',
      code: 'invalid_length',
      message: `positions must contain 1 to ${MAX_GROSS_NET_POSITIONS} entries.`,
    });
    return [];
  }
  const seen = new Set<string>();
  const out: GrossNetPosition[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    const path = `input.positions[${i}]`;
    if (!isPlainObject(item)) {
      issues.push({ path, code: 'invalid_type', message: `${path} must be an object.` });
      continue;
    }
    checkAllowedKeys(item, POSITION_ALLOWED_KEYS, path, issues);

    if (typeof item.id !== 'string' || !ID_RE.test(item.id)) {
      issues.push({ path: `${path}.id`, code: 'invalid_id', message: `${path}.id must be a pseudonymized identifier.` });
    } else if (seen.has(item.id)) {
      issues.push({ path: `${path}.id`, code: 'duplicate_id', message: `Duplicate position id "${item.id}".` });
    } else {
      seen.add(item.id);
    }

    if (!POSITION_KINDS.has(item.kind as GrossNetPositionKind)) {
      issues.push({ path: `${path}.kind`, code: 'invalid_enum', message: `${path}.kind is invalid.` });
    }
    if (!AMOUNT_BASES.has(item.basis as GrossNetAmountBasis)) {
      issues.push({ path: `${path}.basis`, code: 'invalid_enum', message: `${path}.basis must be "gross" or "net".` });
    }

    const amount = checkNonNegNumber(item.amount, `${path}.amount`, issues);
    const multiplier = checkNonNegNumber(item.multiplier, `${path}.multiplier`, issues, MAX_MULTIPLIER);
    let currency: GrossNetPositionCurrency | undefined;
    if (item.currency !== undefined) {
      if (POSITION_CURRENCIES.has(item.currency as GrossNetPositionCurrency)) {
        currency = item.currency as GrossNetPositionCurrency;
      } else {
        issues.push({
          path: `${path}.currency`,
          code: 'invalid_currency',
          message: `${path}.currency must be "EUR", "CHF", "USD", or "GBP".`,
        });
      }
    }

    out.push({
      id: typeof item.id === 'string' ? item.id : `pos_${i + 1}`,
      kind: item.kind as GrossNetPositionKind,
      basis: item.basis as GrossNetAmountBasis,
      amount,
      multiplier,
      ...(currency ? { currency } : {}),
    });
  }
  return out;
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

  let chfToEurRate: number | undefined;
  if (raw.chfToEurRate !== undefined) {
    if (!isFiniteNumber(raw.chfToEurRate) || raw.chfToEurRate < 0.1 || raw.chfToEurRate > 10) {
      issues.push({
        path: 'input.chfToEurRate',
        code: 'invalid_number',
        message: 'chfToEurRate must be a finite number between 0.1 and 10.',
      });
    } else {
      chfToEurRate = raw.chfToEurRate;
    }
  }

  let fxRatesToEur: Partial<Record<GrossNetForeignCurrency, number>> | undefined;
  if (raw.fxRatesToEur !== undefined) {
    if (!isPlainObject(raw.fxRatesToEur)) {
      issues.push({
        path: 'input.fxRatesToEur',
        code: 'invalid_type',
        message: 'fxRatesToEur must be an object.',
      });
    } else {
      checkAllowedKeys(raw.fxRatesToEur, FX_RATE_KEYS, 'input.fxRatesToEur', issues);
      const cleanRates: Partial<Record<GrossNetForeignCurrency, number>> = {};
      for (const [key, val] of Object.entries(raw.fxRatesToEur)) {
        if (!FX_RATE_KEYS.has(key as GrossNetForeignCurrency)) continue;
        if (!isFiniteNumber(val) || val < 0.05 || val > 20) {
          issues.push({
            path: `input.fxRatesToEur.${key}`,
            code: 'invalid_number',
            message: `input.fxRatesToEur.${key} must be a finite number between 0.05 and 20.`,
          });
        } else {
          cleanRates[key as GrossNetForeignCurrency] = val;
        }
      }
      if (Object.keys(cleanRates).length > 0) fxRatesToEur = cleanRates;
    }
  }

  const positions = validatePositions(raw.positions, issues);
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

  let us: UsGrossNetReliefs | undefined;
  if (raw.us !== undefined) {
    if (!isPlainObject(raw.us)) {
      issues.push({ path: 'input.us', code: 'invalid_type', message: 'input.us must be an object.' });
    } else {
      checkAllowedKeys(raw.us, new Set(['headOfHousehold']), 'input.us', issues);
      if (typeof raw.us.headOfHousehold !== 'boolean') {
        issues.push({
          path: 'input.us.headOfHousehold',
          code: 'invalid_type',
          message: 'input.us.headOfHousehold must be a boolean.',
        });
      } else {
        us = { headOfHousehold: raw.us.headOfHousehold };
      }
    }
  }

  let fr: FrGrossNetReliefs | undefined;
  if (raw.fr !== undefined) {
    if (!isPlainObject(raw.fr)) {
      issues.push({ path: 'input.fr', code: 'invalid_type', message: 'input.fr must be an object.' });
    } else {
      checkAllowedKeys(raw.fr, new Set(['childParts']), 'input.fr', issues);
      if (!isFiniteNumber(raw.fr.childParts) || raw.fr.childParts < 0 || raw.fr.childParts > 12) {
        issues.push({
          path: 'input.fr.childParts',
          code: 'invalid_number',
          message: 'input.fr.childParts must be between 0 and 12.',
        });
      } else {
        fr = { childParts: raw.fr.childParts };
      }
    }
  }

  if (issues.length > 0) return { ok: false, issues };

  const out: GrossNetInput = {
    country: raw.country as GrossNetCountry,
    year: raw.year as number,
    ...(chfToEurRate !== undefined ? { chfToEurRate } : {}),
    ...(fxRatesToEur !== undefined ? { fxRatesToEur } : {}),
    positions,
    ...(at ? { at } : {}),
    ...(de ? { de } : {}),
    ...(ch ? { ch } : {}),
    ...(us ? { us } : {}),
    ...(fr ? { fr } : {}),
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
