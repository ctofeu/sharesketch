import { describe, expect, it } from 'vitest';
import { encodeShareUrl, MAX_SHARE_URL_LENGTH } from '../../codec/shareCodec';
import {
  decodeShareV2Hash,
  encodeShareV2Hash,
  encodeShareV2Url,
  exportScenarioV2Json,
  importScenarioV2Json,
} from '../../codec/v2ShareCodec';
import { createDefaultScenario, type CountryPeriod } from '../types';
import { calculateScenarioV2 } from '../v2Engine';
import { migrateV1ToV2, toV1IfCompatible, validateV2ScenarioPayload } from '../v2Migration';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

const BASE_URL = 'https://example.github.io/sharesketch/';

describe('V2 migration, validation & share codec', () => {
  it('migrates V1 payload cleanly and omits default payoutMode and disabled spousal', () => {
    const v1 = createDefaultScenario();
    const v2 = migrateV1ToV2(v1);

    expect(v2.v).toBe(2);
    expect(v2.modelId).toBe('generic_v1');
    expect('payoutMode' in v2.child).toBe(false);
    expect('spousal' in v2).toBe(false);

    const json = exportScenarioV2Json({
      ...v2,
      child: { ...v2.child, payoutMode: 'between_parents' },
      spousal: { enabled: false, mode: 'manual', manualAnnual: 500, manualPayer: 'parent_a' },
    });
    const parsed = JSON.parse(json) as Record<string, unknown>;
    expect((parsed.child as Record<string, unknown>).payoutMode).toBeUndefined();
    expect(parsed.spousal).toBeUndefined();
    expect(parsed.lang).toBeUndefined();
    expect(parsed.region).toBeUndefined();
  });

  it('upgrades valid V1 share hash transparently via decodeShareV2Hash', () => {
    const v1 = createDefaultScenario();
    const v1Url = encodeShareUrl(v1, BASE_URL);
    expect(v1Url.ok).toBe(true);
    if (!v1Url.ok) return;

    const decoded = decodeShareV2Hash(v1Url.url);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    expect(decoded.migratedFromV1).toBe(true);
    expect(decoded.payload.v).toBe(2);
    expect(decoded.payload.year).toBe(v1.year);
    expect(decoded.payload.child.careShareA).toBe(v1.child.careShareA);
  });

  it('roundtrips V2 direct_to_child + spousal payload and calculation via #s=z....', () => {
    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_stub',
      child: {
        id: 'child_1',
        ageBracket: '19+',
        careShareA: 0.5,
        payoutMode: 'direct_to_child',
        c: 'AT',
      },
      spousal: {
        enabled: true,
        mode: 'income_diff_pct',
        diffPct: 20,
      },
    };

    const encoded = encodeShareV2Url(payload, BASE_URL);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    expect(encoded.url.startsWith(`${BASE_URL}#s=z.`)).toBe(true);
    const decoded = decodeShareV2Hash(encoded.url);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    expect(decoded.migratedFromV1).toBeUndefined();
    expect(decoded.payload).toEqual(payload);
    expect(calculateScenarioV2(decoded.payload)).toEqual(calculateScenarioV2(payload));
  });

  it('enforces the 2500-char URL guard with cp truncation and JSON fallback on V2 URLs', () => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const distinctPeriods: CountryPeriod[] = [];
    for (let i = 0; i < 180; i++) {
      const code = `${letters[Math.floor(i / 26)]}${letters[i % 26]}`;
      const year = 2000 + Math.floor(i / 12);
      const month = String((i % 12) + 1).padStart(2, '0');
      distinctPeriods.push([code, `${year}-${month}`, `${year}-${month}`]);
    }

    const payload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        careShareA: 0.5,
        payoutMode: 'direct_to_child',
        cp: distinctPeriods,
      },
    };

    const fullHash = encodeShareV2Hash(payload);
    const padLen = Math.max(0, MAX_SHARE_URL_LENGTH - fullHash.length + 25);
    const baseOver = `https://example.github.io/sharesketch/${'a'.repeat(padLen)}/`;

    const compacted = encodeShareV2Url(payload, baseOver);
    expect(compacted.ok).toBe(true);
    if (compacted.ok) {
      expect(compacted.compactedCp).toBe(true);
      const decoded = decodeShareV2Hash(compacted.url);
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        expect(decoded.payload.child.cp).toBeUndefined();
        expect(decoded.payload.child.payoutMode).toBe('direct_to_child');
      }
    }

    const hugeBase = `https://example.github.io/sharesketch/${'b'.repeat(MAX_SHARE_URL_LENGTH)}/`;
    expect(encodeShareV2Url(payload, hugeBase)).toMatchObject({
      ok: false,
      reason: 'too_long',
      maxLength: MAX_SHARE_URL_LENGTH,
      fallbackToJson: true,
    });
  });

  it('rejects invalid V2 payloads including lang, region, unknown models, and bad spousal inputs', () => {
    const base = createDefaultV2Scenario();
    const invalidCases = [
      { ...base, v: 3 },
      { ...base, lang: 'de' },
      { ...base, region: 'AT-9' },
      { ...base, modelId: 'unknown_model' },
      { ...base, child: { ...base.child, payoutMode: 'split_invalid' } },
      { ...base, spousal: { enabled: true, mode: 'manual', manualAnnual: -10, manualPayer: 'parent_a' } },
      { ...base, spousal: { enabled: true, mode: 'manual', manualAnnual: 500, manualPayer: 'child_1' } },
      { ...base, spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 120 } },
    ];

    for (const candidate of invalidCases) {
      expect(validateV2ScenarioPayload(candidate).ok).toBe(false);
      expect(importScenarioV2Json(JSON.stringify(candidate)).ok).toBe(false);
    }
  });

  it('roundtrips multi-child payloads and rejects duplicate IDs or >8 children', () => {
    const multiChild: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      children: [
        {
          id: 'child_2',
          ageBracket: '19+',
          careShareA: 0.5,
          payoutMode: 'direct_to_child',
          pctA: 18,
          pctB: 12,
        },
        {
          id: 'child_3',
          ageBracket: '10-18',
          careShareA: 0.4,
          // between_parents omitted on canonicalize
        },
      ],
    };

    const encoded = encodeShareV2Url(multiChild, BASE_URL);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    const decoded = decodeShareV2Hash(encoded.url);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    expect(decoded.payload).toEqual(multiChild);
    expect(decoded.payload.children?.[1]?.payoutMode).toBeUndefined();

    // Duplicate ID
    const dupId = {
      ...createDefaultV2Scenario(),
      children: [{ id: 'child_1', careShareA: 0.5 }],
    };
    expect(validateV2ScenarioPayload(dupId).ok).toBe(false);

    // >8 total children
    const tooMany = {
      ...createDefaultV2Scenario(),
      children: Array.from({ length: 8 }, (_, i) => ({
        id: `child_${i + 2}`,
        careShareA: 0.5,
      })),
    };
    expect(validateV2ScenarioPayload(tooMany).ok).toBe(false);
  });

  it('roundtrips multi-parent patchwork & co-parenting payloads and rejects invalid parentShares', () => {
    const patchwork: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      children: [
        {
          id: 'child_2',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_c: 0.5 },
          parentPcts: { parent_a: 15, parent_c: 18 },
        },
      ],
      extraParents: [{ id: 'parent_c', netAnnual: 40000, pct: 18 }],
    };

    const encoded = encodeShareV2Url(patchwork, BASE_URL);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    const decoded = decodeShareV2Hash(encoded.url);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;
    expect(decoded.payload).toEqual(patchwork);

    // Invalid share sum (!= 1)
    const badSum = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        careShareA: 0.5,
        parentShares: { parent_a: 0.5, parent_b: 0.5, parent_c: 0.5 },
      },
      extraParents: [{ id: 'parent_c', netAnnual: 40000, pct: 20 }],
    };
    expect(validateV2ScenarioPayload(badSum).ok).toBe(false);

    // Fewer than 2 parents in parentShares
    const tooFew = {
      ...createDefaultV2Scenario(),
      child: { id: 'child_1', careShareA: 1, parentShares: { parent_a: 1 } },
    };
    expect(validateV2ScenarioPayload(tooFew).ok).toBe(false);

    // Unknown parent referenced
    const unknownParent = {
      ...createDefaultV2Scenario(),
      child: { id: 'child_1', careShareA: 0.5, parentShares: { parent_a: 0.5, parent_z: 0.5 } },
    };
    expect(validateV2ScenarioPayload(unknownParent).ok).toBe(false);

    // Duplicate extra parent ID
    const dupParent = {
      ...createDefaultV2Scenario(),
      extraParents: [{ id: 'parent_a', netAnnual: 10000, pct: 10 }],
    };
    expect(validateV2ScenarioPayload(dupParent).ok).toBe(false);

    // >6 total parents
    const tooManyParents = {
      ...createDefaultV2Scenario(),
      extraParents: Array.from({ length: 5 }, (_, i) => ({
        id: `parent_${String.fromCharCode(99 + i)}`,
        netAnnual: 20000,
        pct: 10,
      })),
    };
    expect(validateV2ScenarioPayload(tooManyParents).ok).toBe(false);
  });

  it('validates birth dates and spousal.parentIds canonicalization', () => {
    const valid: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      child: {
        id: 'child_1',
        birth: '2016-07-15',
        careShareA: 0.5,
      },
      extraParents: [{ id: 'parent_c', netAnnual: 30000, pct: 15 }],
      spousal: {
        enabled: true,
        mode: 'manual',
        parentIds: ['parent_c', 'parent_a'], // should canonicalize to ['parent_a', 'parent_c']
        manualAnnual: 2400,
        manualPayer: 'parent_c',
      },
    };

    const validated = validateV2ScenarioPayload(valid);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    expect(validated.payload.child.birth).toBe('2016-07-15');
    expect(validated.payload.spousal?.parentIds).toEqual(['parent_a', 'parent_c']);

    // Default pair ['parent_a', 'parent_b'] is omitted on wire
    const defaultPair = validateV2ScenarioPayload({
      ...createDefaultV2Scenario(),
      spousal: {
        enabled: true,
        mode: 'income_diff_pct',
        parentIds: ['parent_b', 'parent_a'],
        diffPct: 20,
      },
    });
    expect(defaultPair.ok).toBe(true);
    if (defaultPair.ok) {
      expect(defaultPair.payload.spousal?.parentIds).toBeUndefined();
    }

    // Invalid birth date
    expect(
      validateV2ScenarioPayload({
        ...createDefaultV2Scenario(),
        child: { id: 'child_1', birth: '2021-02-29', careShareA: 0.5 },
      }).ok,
    ).toBe(false);

    // Invalid spousal payer outside pair
    expect(
      validateV2ScenarioPayload({
        ...valid,
        spousal: {
          enabled: true,
          mode: 'manual',
          parentIds: ['parent_a', 'parent_c'],
          manualAnnual: 1200,
          manualPayer: 'parent_b',
        },
      }).ok,
    ).toBe(false);
  });

  it('roundtrips multiple spousal claims (extraSpousals) and rejects > MAX_SPOUSALS', () => {
    const multiSpousal: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      extraParents: [{ id: 'parent_c', netAnnual: 30000, pct: 15 }],
      spousal: {
        enabled: true,
        mode: 'manual',
        manualAnnual: 1200,
        manualPayer: 'parent_a',
      },
      extraSpousals: [
        {
          enabled: true,
          mode: 'income_diff_pct',
          parentIds: ['parent_c', 'parent_a'], // canonicalizes to ['parent_a', 'parent_c']
          diffPct: 15,
        },
      ],
    };

    const encoded = encodeShareV2Url(multiSpousal, BASE_URL);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    const decoded = decodeShareV2Hash(encoded.url);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    expect(decoded.payload.spousal).toEqual(multiSpousal.spousal);
    expect(decoded.payload.extraSpousals).toEqual([
      {
        enabled: true,
        mode: 'income_diff_pct',
        parentIds: ['parent_a', 'parent_c'],
        diffPct: 15,
      },
    ]);

    // Reject > 6 total spousal claims
    const tooMany = {
      ...createDefaultV2Scenario(),
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 10 },
      extraSpousals: Array.from({ length: 6 }, () => ({
        enabled: true,
        mode: 'income_diff_pct',
        diffPct: 10,
      })),
    };
    expect(validateV2ScenarioPayload(tooMany).ok).toBe(false);
  });

  it('validates and canonicalizes optional national ruleset fields (AT/DE/CH)', () => {
    const chPayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      currency: 'CHF', // default for ch_v1 -> omitted on wire
      child: {
        id: 'child_1',
        careShareA: 0,
        ownIncomeAnnual: 1200,
        childcareCostAnnual: 6000,
        benefitRecipient: 'parent_b',
      },
      parents: {
        a: { netAnnual: 84000, pct: 0, employmentStatus: 'employed', livingCostAnnual: 21600, otherChildObligations: 1 },
        b: { netAnnual: 48000, pct: 0, employmentStatus: 'not_employed', livingCostAnnual: 19200, otherChildObligations: 0 },
      },
    };
    const res = validateV2ScenarioPayload(chPayload);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.payload.currency).toBeUndefined();
    expect(res.payload.parents.a.employmentStatus).toBeUndefined();
    expect(res.payload.parents.b.employmentStatus).toBe('not_employed');
    expect(res.payload.parents.b.otherChildObligations).toBeUndefined();
    expect(res.payload.child.childcareCostAnnual).toBe(6000);

    // Valid GBP/USD currencies, invalid currency / employment / benefitRecipient
    expect(validateV2ScenarioPayload({ ...chPayload, currency: 'USD' }).ok).toBe(true);
    expect(validateV2ScenarioPayload({ ...chPayload, currency: 'GBP' }).ok).toBe(true);
    expect(validateV2ScenarioPayload({ ...chPayload, currency: 'JPY' }).ok).toBe(false);
    expect(
      validateV2ScenarioPayload({
        ...chPayload,
        parents: { ...chPayload.parents, a: { netAnnual: 10000, pct: 0, employmentStatus: 'freelance' } },
      }).ok,
    ).toBe(false);
    expect(
      validateV2ScenarioPayload({
        ...chPayload,
        child: { ...chPayload.child, benefitRecipient: 'parent_z' },
      }).ok,
    ).toBe(false);
  });

  it('toV1IfCompatible converts plain generic_v1 and rejects V2-only benefit/pool fields', () => {
    const plain = createDefaultV2Scenario();
    const v1 = toV1IfCompatible(plain);
    expect(v1).not.toBeNull();
    expect(v1?.v).toBe(1);
    expect(v1?.modelId).toBe('generic_v1');

    expect(
      toV1IfCompatible({
        ...plain,
        childBenefitsPoolMode: true,
      }),
    ).toBeNull();

    expect(
      toV1IfCompatible({
        ...plain,
        child: {
          ...plain.child,
          taxCreditRecipient: 'parent_a',
        },
      }),
    ).toBeNull();

    // specialNeedsAnnual forces V2 and omits when 0
    const withSn: V2ScenarioPayload = {
      ...plain,
      child: { ...plain.child, specialNeedsAnnual: 1800 },
    };
    expect(toV1IfCompatible(withSn)).toBeNull();
    const snValid = validateV2ScenarioPayload(withSn);
    expect(snValid.ok).toBe(true);
    if (snValid.ok) expect(snValid.payload.child.specialNeedsAnnual).toBe(1800);

    const snZero = validateV2ScenarioPayload({
      ...plain,
      child: { ...plain.child, specialNeedsAnnual: 0 },
    });
    expect(snZero.ok).toBe(true);
    if (snZero.ok) expect(snZero.payload.child.specialNeedsAnnual).toBeUndefined();
  });
});
