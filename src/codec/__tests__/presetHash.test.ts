import { describe, expect, it } from 'vitest';
import type { LocalScenarioRecord } from '../../domain/types';
import { createDefaultV2Scenario } from '../../domain/v2Types';
import { MAX_LOCAL_SLOTS } from '../../storage/scenarioStore';
import { isBlankDraft, parsePresetHash, resolvePresetHashAction } from '../presetHash';

function makeRecord(
  id: string,
  overrides: {
    modelId?: LocalScenarioRecord['payload'] extends never ? never : 'generic_v1' | 'at_v1' | 'ch_v1' | 'de_v1';
    netA?: number;
    label?: string;
    region?: string;
    careShareA?: number;
    ageBracket?: '3-9';
    country?: 'AT' | 'DE' | 'CH';
  } = {},
): LocalScenarioRecord {
  const base = createDefaultV2Scenario();
  const country = overrides.country ?? (overrides.modelId === 'ch_v1' ? 'CH' : 'AT');
  return {
    id,
    updatedAt: 1700000000000,
    payload: {
      ...base,
      modelId: overrides.modelId ?? 'generic_v1',
      ...(overrides.modelId === 'ch_v1' ? { currency: 'CHF' } : {}),
      child: {
        ...base.child,
        c: country,
        careShareA: overrides.careShareA ?? 0.5,
        ...(overrides.ageBracket ? { ageBracket: overrides.ageBracket } : {}),
      },
      parents: {
        a: { netAnnual: overrides.netA ?? 0, pct: 0 },
        b: { netAnnual: 0, pct: 0 },
      },
    },
    localMeta: {
      countryPeriods: [[country]],
      ...(overrides.label ? { label: overrides.label } : {}),
      ...(overrides.region ? { region: overrides.region } : {}),
    },
  };
}

describe('parsePresetHash & Variante 1 / /new resolution', () => {
  it('parses country, model, locale, language-only, and /new short links while rejecting share/anchor hashes', () => {
    expect(parsePresetHash('#at')).toEqual({
      modelId: 'at_v1',
      country: 'AT',
      currency: 'EUR',
      forceNew: false,
    });
    expect(parsePresetHash('#de')).toEqual({
      modelId: 'de_v1',
      country: 'DE',
      currency: 'EUR',
      forceNew: false,
    });
    expect(parsePresetHash('#uk')).toEqual({
      modelId: 'uk_v1',
      country: 'GB',
      currency: 'GBP',
      forceNew: false,
    });
    expect(parsePresetHash('#ch/fr')).toEqual({
      modelId: 'ch_v1',
      country: 'CH',
      currency: 'CHF',
      locale: 'fr',
      forceNew: false,
    });
    expect(parsePresetHash('#at_v1/en')).toEqual({
      modelId: 'at_v1',
      country: 'AT',
      currency: 'EUR',
      locale: 'en',
      forceNew: false,
    });
    expect(parsePresetHash('#generic/en')).toEqual({
      modelId: 'generic_v1',
      locale: 'en',
      forceNew: false,
    });
    expect(parsePresetHash('#/fr')).toEqual({ locale: 'fr', forceNew: false });
    expect(parsePresetHash('#at/new')).toEqual({
      modelId: 'at_v1',
      country: 'AT',
      currency: 'EUR',
      forceNew: true,
    });
    expect(parsePresetHash('#ch/fr/new')).toEqual({
      modelId: 'ch_v1',
      country: 'CH',
      currency: 'CHF',
      locale: 'fr',
      forceNew: true,
    });
    expect(parsePresetHash('#/new')).toEqual({ forceNew: true });
    expect(parsePresetHash('#pl/pl')).toEqual({
      modelId: 'pl_v1',
      country: 'PL',
      currency: 'PLN',
      locale: 'pl',
      forceNew: false,
    });
    expect(parsePresetHash('#cz/cs')).toEqual({
      modelId: 'cz_v1',
      country: 'CZ',
      currency: 'CZK',
      locale: 'cs',
      forceNew: false,
    });
    expect(parsePresetHash('#bg/bg')).toEqual({
      modelId: 'bg_v1',
      country: 'BG',
      currency: 'EUR',
      locale: 'bg',
      forceNew: false,
    });
    expect(parsePresetHash('#ee/et')).toEqual({
      modelId: 'ee_v1',
      country: 'EE',
      currency: 'EUR',
      locale: 'et',
      forceNew: false,
    });
    expect(parsePresetHash('#/fr/new')).toEqual({ locale: 'fr', forceNew: true });
    expect(parsePresetHash('#/no')).toEqual({ locale: 'nb', forceNew: false });

    // Non-preset hashes return null
    expect(parsePresetHash('')).toBeNull();
    expect(parsePresetHash('#main-content')).toBeNull();
    expect(parsePresetHash('#s=z.abc123')).toBeNull();
    expect(parsePresetHash('#unknown/xx')).toBeNull();
    expect(parsePresetHash('#ch/fr/extra')).toBeNull();
  });

  it('detects blank drafts strictly', () => {
    expect(isBlankDraft(makeRecord('default'))).toBe(true);
    expect(isBlankDraft(makeRecord('default', { modelId: 'ch_v1' }))).toBe(true);
    expect(isBlankDraft(makeRecord('default', { netA: 1000 }))).toBe(false);
    expect(isBlankDraft(makeRecord('default', { label: 'Variante 1' }))).toBe(false);
    expect(isBlankDraft(makeRecord('default', { region: 'CH-ZH' }))).toBe(false);
    expect(isBlankDraft(makeRecord('default', { careShareA: 0.3 }))).toBe(false);
    expect(isBlankDraft(makeRecord('default', { ageBracket: '3-9' }))).toBe(false);
  });

  it('implements Variante 1 bookmark logic for standard short links', () => {
    const fallback = { country: 'AT' as const, currency: 'EUR' as const };

    // Language-only never alters slots
    expect(resolvePresetHashAction([], { locale: 'fr', forceNew: false }, fallback)).toEqual({
      action: 'locale_only',
    });

    // Existing matching (even filled!) slot -> select latest matching
    const filledAt = makeRecord('slot_1', { modelId: 'at_v1', netA: 50000 });
    const filledCh = makeRecord('slot_2', { modelId: 'ch_v1', netA: 70000 });
    const sel = resolvePresetHashAction(
      [filledAt, filledCh],
      { modelId: 'at_v1', country: 'AT', currency: 'EUR', forceNew: false },
      fallback,
    );
    expect(sel).toEqual({ action: 'select_existing', slotId: 'slot_1' });

    // Last slot is blank -> reuse it safely
    const blankLast = makeRecord('slot_2', { modelId: 'generic_v1' });
    const reused = resolvePresetHashAction(
      [filledAt, blankLast],
      { modelId: 'ch_v1', country: 'CH', currency: 'CHF', forceNew: false },
      fallback,
    );
    expect(reused.action).toBe('reuse_blank');
    if (reused.action === 'reuse_blank') {
      expect(reused.slotId).toBe('slot_2');
      expect(reused.record.payload.v === 2 && reused.record.payload.modelId).toBe('ch_v1');
      expect(reused.record.payload.v === 2 && reused.record.payload.currency).toBe('CHF');
    }

    // All slots filled for other countries -> create new slot
    const created = resolvePresetHashAction(
      [filledAt],
      { modelId: 'de_v1', country: 'DE', currency: 'EUR', forceNew: false },
      fallback,
    );
    expect(created.action).toBe('create_new');
  });

  it('guarantees blank draft on /new without duplicate spam and respects MAX_LOCAL_SLOTS', () => {
    const fallback = { country: 'AT' as const, currency: 'EUR' as const };
    const filledCh = makeRecord('slot_1', { modelId: 'ch_v1', netA: 65000 });
    const presetNew = { modelId: 'ch_v1' as const, country: 'CH' as const, currency: 'CHF' as const, forceNew: true };

    // Filled CH exists, no blank CH -> creates a new blank CH draft
    const res1 = resolvePresetHashAction([filledCh], presetNew, fallback);
    expect(res1.action).toBe('create_new');

    // Second click with blank CH already present -> selects that blank CH instead of spamming
    if (res1.action === 'create_new') {
      const res2 = resolvePresetHashAction([filledCh, res1.record], presetNew, fallback);
      expect(res2).toEqual({ action: 'select_existing', slotId: res1.record.id });
    }

    // 10 filled slots -> returns slots_full
    const full = Array.from({ length: MAX_LOCAL_SLOTS }, (_, i) =>
      makeRecord(`slot_${i + 1}`, { modelId: 'de_v1', netA: 30000 + i }),
    );
    expect(resolvePresetHashAction(full, presetNew, fallback)).toEqual({ action: 'slots_full' });
  });
});
