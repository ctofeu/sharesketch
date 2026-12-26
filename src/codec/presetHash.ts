import { getManifestByModelId, getManifestHashAliases } from '../domain/countryRegistry';
import { DEFAULT_SCENARIO_ID, type IsoCountry, type LocalScenarioRecord } from '../domain/types';
import { migrateV1ToV2 } from '../domain/v2Migration';
import {
  createDefaultV2Scenario,
  getAllV2Children,
  getAllV2Parents,
  getAllV2Spousals,
  type CurrencyCode,
  type RulesetModelId,
  type V2ScenarioPayload,
} from '../domain/v2Types';
import type { Locale } from '../i18n/locale';
import { createNextSlotId, MAX_LOCAL_SLOTS } from '../storage/scenarioStore';

export type PresetModelId = Exclude<RulesetModelId, 'at_stub'>;

export interface ParsedPresetHash {
  modelId?: PresetModelId;
  country?: IsoCountry;
  currency?: CurrencyCode;
  locale?: Locale;
  forceNew: boolean;
}

export type PresetHashResolution =
  | { action: 'locale_only' }
  | { action: 'select_existing'; slotId: string }
  | { action: 'reuse_blank'; slotId: string; record: LocalScenarioRecord }
  | { action: 'create_new'; record: LocalScenarioRecord }
  | { action: 'slots_full' };

const MODEL_META: Readonly<
  Partial<Record<Exclude<PresetModelId, 'generic_v1'>, { country: IsoCountry; currency: CurrencyCode }>>
> = {
  at_v1: { country: 'AT', currency: 'EUR' },
  de_v1: { country: 'DE', currency: 'EUR' },
  ch_v1: { country: 'CH', currency: 'CHF' },
  li_v1: { country: 'LI', currency: 'CHF' },
  lu_v1: { country: 'LU', currency: 'EUR' },
  be_v1: { country: 'BE', currency: 'EUR' },
  it_v1: { country: 'IT', currency: 'EUR' },
  fr_v1: { country: 'FR', currency: 'EUR' },
  nl_v1: { country: 'NL', currency: 'EUR' },
  ie_v1: { country: 'IE', currency: 'EUR' },
  mt_v1: { country: 'MT', currency: 'EUR' },
  uk_v1: { country: 'GB', currency: 'GBP' },
  us_v1: { country: 'US', currency: 'USD' },
  ca_v1: { country: 'CA', currency: 'CAD' },
  au_v1: { country: 'AU', currency: 'AUD' },
  es_v1: { country: 'ES', currency: 'EUR' },
  nz_v1: { country: 'NZ', currency: 'NZD' },
  dk_v1: { country: 'DK', currency: 'DKK' },
  se_v1: { country: 'SE', currency: 'SEK' },
  no_v1: { country: 'NO', currency: 'NOK' },
  fi_v1: { country: 'FI', currency: 'EUR' },
  is_v1: { country: 'IS', currency: 'ISK' },
  hr_v1: { country: 'HR', currency: 'EUR' },
  ba_v1: { country: 'BA', currency: 'BAM' },
  rs_v1: { country: 'RS', currency: 'RSD' },
  me_v1: { country: 'ME', currency: 'EUR' },
  si_v1: { country: 'SI', currency: 'EUR' },
};

const COUNTRY_TO_MODEL: Readonly<Record<string, Exclude<PresetModelId, 'generic_v1'>>> = {
  at: 'at_v1',
  de: 'de_v1',
  ch: 'ch_v1',
  li: 'li_v1',
  lu: 'lu_v1',
  be: 'be_v1',
  it: 'it_v1',
  fr: 'fr_v1',
  nl: 'nl_v1',
  ie: 'ie_v1',
  mt: 'mt_v1',
  gb: 'uk_v1',
  uk: 'uk_v1',
  us: 'us_v1',
  ca: 'ca_v1',
  au: 'au_v1',
  es: 'es_v1',
  nz: 'nz_v1',
  dk: 'dk_v1',
  se: 'se_v1',
  no: 'no_v1',
  fi: 'fi_v1',
  is: 'is_v1',
  hr: 'hr_v1',
  ba: 'ba_v1',
  rs: 'rs_v1',
  me: 'me_v1',
  si: 'si_v1',
};

const LOCALE_SET: ReadonlySet<string> = new Set<Locale>([
  'de',
  'en',
  'fr',
  'it',
  'nl',
  'lb',
  'rm',
  'es',
  'da',
  'sv',
  'nb',
  'fi',
  'is',
  'hr',
  'bs',
  'sr',
  'sl',
  'pl',
  'cs',
  'sk',
  'hu',
  'ro',
  'bg',
  'pt',
  'el',
  'et',
  'lv',
  'lt',
]);

function parseLocaleToken(token: string): Locale | null {
  const lower = token.toLowerCase();
  if (lower === 'no' || lower === 'nn') return 'nb';
  return LOCALE_SET.has(lower) ? (lower as Locale) : null;
}

function parseModelToken(
  token: string,
): { modelId: PresetModelId; country?: IsoCountry; currency?: CurrencyCode } | null {
  const lower = token.toLowerCase();
  if (lower === 'generic' || lower === 'generic_v1') {
    return { modelId: 'generic_v1' };
  }
  if (lower in COUNTRY_TO_MODEL) {
    const modelId = COUNTRY_TO_MODEL[lower];
    const meta = MODEL_META[modelId];
    if (meta) return { modelId, country: meta.country, currency: meta.currency };
  }
  const manifestAliases = getManifestHashAliases();
  if (lower in manifestAliases) {
    const modelId = manifestAliases[lower];
    const manifest = getManifestByModelId(modelId);
    if (manifest) {
      return { modelId, country: manifest.country, currency: manifest.currency };
    }
  }
  if (lower in MODEL_META) {
    const modelId = lower as Exclude<PresetModelId, 'generic_v1'>;
    const meta = MODEL_META[modelId];
    if (meta) return { modelId, country: meta.country, currency: meta.currency };
  }
  const directManifest = getManifestByModelId(lower);
  if (directManifest) {
    return {
      modelId: directManifest.modelId,
      country: directManifest.country,
      currency: directManifest.currency,
    };
  }
  return null;
}

/**
 * Parses privacy-preserving hash short links (never sent to server logs):
 * - `#at`, `#de`, `#ch/fr`, `#at_v1/en`, `#generic/en`
 * - `#/fr`, `#/en` (language-only)
 * - `#at/new`, `#ch/fr/new`, `#/new`, `#/fr/new` (guaranteed blank draft)
 * Returns `null` for `#s=...` share hashes, anchors like `#main-content`, or unknown input.
 */
export function parsePresetHash(rawHash: string): ParsedPresetHash | null {
  if (!rawHash || typeof rawHash !== 'string') return null;
  let cleaned = rawHash.trim();
  if (cleaned.startsWith('#')) cleaned = cleaned.slice(1);
  if (!cleaned || cleaned.includes('s=')) return null;

  // Strip trailing slashes
  cleaned = cleaned.replace(/\/+$/, '');
  if (!cleaned) return null;

  if (cleaned.startsWith('/')) {
    const parts = cleaned.slice(1).split('/').filter(Boolean);
    if (parts.length === 1) {
      if (parts[0].toLowerCase() === 'new') return { forceNew: true };
      const loc = parseLocaleToken(parts[0]);
      return loc ? { locale: loc, forceNew: false } : null;
    }
    if (parts.length === 2 && parts[1].toLowerCase() === 'new') {
      const loc = parseLocaleToken(parts[0]);
      return loc ? { locale: loc, forceNew: true } : null;
    }
    return null;
  }

  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length === 0 || parts.length > 3) return null;

  const modelInfo = parseModelToken(parts[0]);
  if (!modelInfo) return null;

  if (parts.length === 1) {
    return { ...modelInfo, forceNew: false };
  }

  if (parts.length === 2) {
    if (parts[1].toLowerCase() === 'new') {
      return { ...modelInfo, forceNew: true };
    }
    const loc = parseLocaleToken(parts[1]);
    return loc ? { ...modelInfo, locale: loc, forceNew: false } : null;
  }

  // parts.length === 3
  if (parts[2].toLowerCase() !== 'new') return null;
  const loc = parseLocaleToken(parts[1]);
  return loc ? { ...modelInfo, locale: loc, forceNew: true } : null;
}

function asV2(record: LocalScenarioRecord): V2ScenarioPayload {
  return record.payload.v === 1 ? migrateV1ToV2(record.payload) : record.payload;
}

/**
 * Strict blank-draft check: returns true only when a draft contains zero user data
 * so it can be safely repurposed without overwriting meaningful input.
 */
export function isBlankDraft(record: LocalScenarioRecord): boolean {
  if (record.localMeta.label?.trim() || record.localMeta.region?.trim()) return false;
  const p = asV2(record);
  if ((p.extraParents ?? []).length > 0) return false;
  if (getAllV2Parents(p).some((parent) => parent.netAnnual !== 0 || parent.pct !== 0)) {
    return false;
  }
  const children = getAllV2Children(p);
  if (children.length !== 1) return false;
  const child = children[0];
  if (Math.abs(child.careShareA - 0.5) > 1e-6) return false;
  if (child.birth !== undefined || child.ageBracket !== undefined) return false;
  if ((child.specialNeedsAnnual ?? 0) !== 0) return false;
  if (child.payoutMode === 'direct_to_child') return false;
  if (getAllV2Spousals(p).length > 0) return false;
  if (p.childBenefitsPoolMode) return false;
  return true;
}

function buildBlankRecord(
  slotId: string,
  modelId: PresetModelId,
  country: IsoCountry,
  currency: CurrencyCode,
): LocalScenarioRecord {
  const base = createDefaultV2Scenario();
  const payload: V2ScenarioPayload = {
    ...base,
    modelId,
    ...(currency !== 'EUR' ? { currency } : {}),
    child: { ...base.child, c: country },
  };
  return {
    id: slotId,
    updatedAt: Date.now(),
    payload,
    localMeta: {
      countryPeriods: [[country]],
    },
  };
}

/**
 * Resolves how a parsed preset hash affects the user's local drafts:
 * - Standard short links (`!forceNew`): Variante 1 bookmark logic (select latest matching
 *   draft, else reuse last blank draft, else create new up to MAX_LOCAL_SLOTS).
 * - Guaranteed-blank links (`forceNew`, `.../new`): select latest *blank* matching draft
 *   (no duplicate tab spam on repeat clicks), else reuse last blank draft, else create new.
 */
export function resolvePresetHashAction(
  slots: readonly LocalScenarioRecord[],
  preset: ParsedPresetHash,
  fallback: { country: IsoCountry; currency: CurrencyCode },
): PresetHashResolution {
  if (preset.modelId === undefined && !preset.forceNew) {
    return { action: 'locale_only' };
  }

  const targetModelId: PresetModelId = preset.modelId ?? 'generic_v1';
  const targetCountry: IsoCountry = preset.country ?? fallback.country;
  const targetCurrency: CurrencyCode =
    preset.currency ?? (targetModelId === 'generic_v1' ? fallback.currency : 'EUR');

  const matchesTarget = (rec: LocalScenarioRecord): boolean => {
    const p = asV2(rec);
    if (p.modelId !== targetModelId) return false;
    if (targetModelId === 'generic_v1' && preset.country) {
      const recCountry = rec.localMeta.countryPeriods[0]?.[0] ?? p.child.c;
      return recCountry === preset.country;
    }
    return true;
  };

  if (!preset.forceNew) {
    for (let i = slots.length - 1; i >= 0; i--) {
      if (matchesTarget(slots[i])) {
        return { action: 'select_existing', slotId: slots[i].id };
      }
    }
  } else {
    for (let i = slots.length - 1; i >= 0; i--) {
      if (isBlankDraft(slots[i]) && matchesTarget(slots[i])) {
        return { action: 'select_existing', slotId: slots[i].id };
      }
    }
  }

  if (slots.length > 0 && isBlankDraft(slots[slots.length - 1])) {
    const last = slots[slots.length - 1];
    return {
      action: 'reuse_blank',
      slotId: last.id,
      record: buildBlankRecord(last.id, targetModelId, targetCountry, targetCurrency),
    };
  }

  if (slots.length < MAX_LOCAL_SLOTS) {
    const id =
      slots.length === 0 ? DEFAULT_SCENARIO_ID : createNextSlotId(slots.map((s) => s.id));
    return {
      action: 'create_new',
      record: buildBlankRecord(id, targetModelId, targetCountry, targetCurrency),
    };
  }

  return { action: 'slots_full' };
}
