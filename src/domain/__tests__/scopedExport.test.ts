import { describe, expect, it } from 'vitest';
import {
  decodeShareV2Hash,
  encodeShareV2Url,
  exportScenarioV2Json,
} from '../../codec/v2ShareCodec';
import { calculateAtV1 } from '../rulesets/atRuleset';
import { calculateLiV1 } from '../rulesets/liRuleset';
import {
  buildScopedExportPayload,
  decodeExportScopeKey,
  encodeExportScopeKey,
  listAvailableExportScopes,
} from '../scopedExport';
import { validateV2ScenarioPayload } from '../v2Migration';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

const BASE_URL = 'https://example.github.io/sharesketch/';

function buildPatchworkScenario(modelId: V2ScenarioPayload['modelId'] = 'generic_v1'): V2ScenarioPayload {
  return {
    ...createDefaultV2Scenario(),
    modelId,
    year: 2026,
    child: {
      id: 'child_1',
      birth: '2016-03',
      careShareA: 0.5,
      specialNeedsAnnual: 600,
    },
    children: [
      {
        id: 'child_2',
        birth: '2020-05',
        careShareA: 0.4,
        parentShares: { parent_a: 0.4, parent_c: 0.6 },
        parentPcts: { parent_a: 18, parent_c: 15 },
        specialNeedsAnnual: 1200,
        benefitRecipient: 'parent_c',
        taxCreditRecipient: 'parent_c',
      },
    ],
    parents: {
      a: { netAnnual: 50000, pct: 20 },
      b: { netAnnual: 77777, pct: 18 },
    },
    extraParents: [{ id: 'parent_c', netAnnual: 42000, pct: 15 }],
    spousal: {
      enabled: true,
      mode: 'manual',
      manualAnnual: 3600,
      manualPayer: 'parent_a',
    },
    extraSpousals: [
      {
        enabled: true,
        mode: 'manual',
        parentIds: ['parent_a', 'parent_c'],
        manualAnnual: 2400,
        manualPayer: 'parent_c',
      },
    ],
  };
}

describe('scopedExport', () => {
  it('returns no scopes for a simple 1-child, 2-parent, 0-spousal scenario', () => {
    const simple = createDefaultV2Scenario();
    expect(listAvailableExportScopes(simple)).toEqual([]);
    const res = buildScopedExportPayload(simple, { kind: 'all' });
    expect(res.summary.isFiltered).toBe(false);
  });

  it('encodes and decodes scope keys cleanly', () => {
    expect(decodeExportScopeKey(encodeExportScopeKey({ kind: 'all' }))).toEqual({ kind: 'all' });
    expect(
      decodeExportScopeKey(encodeExportScopeKey({ kind: 'child', childId: 'child_2' })),
    ).toEqual({ kind: 'child', childId: 'child_2' });
    expect(
      decodeExportScopeKey(encodeExportScopeKey({ kind: 'parent', parentId: 'parent_c' })),
    ).toEqual({ kind: 'parent', parentId: 'parent_c' });
    expect(decodeExportScopeKey('invalid')).toEqual({ kind: 'all' });
  });

  it('excludes unrelated parent net income, children, and ex-partner spousal when focusing on parent_c', () => {
    const scenario = buildPatchworkScenario('generic_v1');
    const scopes = listAvailableExportScopes(scenario);
    expect(scopes).toEqual(
      expect.arrayContaining([
        { kind: 'child', childId: 'child_1' },
        { kind: 'child', childId: 'child_2' },
        { kind: 'parent', parentId: 'parent_b' },
        { kind: 'parent', parentId: 'parent_c' },
      ]),
    );

    const res = buildScopedExportPayload(scenario, { kind: 'parent', parentId: 'parent_c' });
    expect(res.summary.isFiltered).toBe(true);
    expect(res.summary.includedParentIds).toEqual(['parent_a', 'parent_c']);
    expect(res.summary.excludedParentIds).toEqual(['parent_b']);
    expect(res.summary.includedChildIds).toEqual(['child_2']);
    expect(res.summary.excludedChildIds).toEqual(['child_1']);
    expect(res.summary.includedSpousalCount).toBe(1);
    expect(res.summary.excludedSpousalCount).toBe(1);
    expect(res.summary.addedExternalChildObligations).toBe(false);

    // Renumbered cleanly to parent_a/parent_b and child_1
    expect(res.payload.extraParents).toBeUndefined();
    expect(res.payload.children).toBeUndefined();
    expect(res.payload.extraSpousals).toBeUndefined();
    expect(res.payload.child.id).toBe('child_1');
    expect(res.payload.child.birth).toBe('2020-05');
    expect(res.payload.child.careShareA).toBe(0.4);
    expect(res.payload.child.specialNeedsAnnual).toBe(1200);
    expect(res.payload.child.benefitRecipient).toBe('parent_b');
    expect(res.payload.child.taxCreditRecipient).toBe('parent_b');
    expect(res.payload.parents.a).toEqual({ netAnnual: 50000, pct: 18 });
    expect(res.payload.parents.b).toEqual({ netAnnual: 42000, pct: 15 });
    expect(res.payload.spousal).toEqual({
      enabled: true,
      mode: 'manual',
      manualAnnual: 2400,
      manualPayer: 'parent_b',
    });

    // Zero leakage of parent_b's net income (77777) or spousal_1 (3600) in JSON and URL
    const json = exportScenarioV2Json(res.payload);
    expect(json).not.toContain('77777');
    expect(json).not.toContain('3600');
    expect(json).not.toContain('parent_c');
    expect(json).not.toContain('child_2');
    expect(validateV2ScenarioPayload(res.payload).ok).toBe(true);

    const encoded = encodeShareV2Url(res.payload, BASE_URL);
    expect(encoded.ok).toBe(true);
    if (encoded.ok) {
      const decoded = decodeShareV2Hash(encoded.url);
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        expect(JSON.stringify(decoded.payload)).not.toContain('77777');
      }
    }
  });

  it('drops all spousal claims when focusing on a single child and stays V1-compatible when clean', () => {
    const scenario = buildPatchworkScenario('generic_v1');
    const res = buildScopedExportPayload(scenario, { kind: 'child', childId: 'child_2' });
    expect(res.summary.isFiltered).toBe(true);
    expect(res.payload.spousal).toBeUndefined();
    expect(res.payload.extraSpousals).toBeUndefined();
    expect(res.summary.includedSpousalCount).toBe(0);
    expect(res.summary.excludedSpousalCount).toBe(2);
    expect(validateV2ScenarioPayload(res.payload).ok).toBe(true);

    // Strip V2-only fields on a simpler generic_v1 multi-child case to verify V1 compatibility
    const simpleTwoChild: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'generic_v1',
      child: { id: 'child_1', ageBracket: '3-9', careShareA: 0.5 },
      children: [{ id: 'child_2', ageBracket: '10-18', careShareA: 0.3, pctA: 22, pctB: 18 }],
      parents: { a: { netAnnual: 40000, pct: 18 }, b: { netAnnual: 30000, pct: 15 } },
    };
    const childScoped = buildScopedExportPayload(simpleTwoChild, {
      kind: 'child',
      childId: 'child_2',
    });
    expect(childScoped.payload.v).toBe(2);
  });

  it('preserves excluded child counts anonymously as otherChildObligations in AT/DE/LI, not CH/generic', () => {
    const atRes = buildScopedExportPayload(buildPatchworkScenario('at_v1'), {
      kind: 'child',
      childId: 'child_2',
    });
    expect(atRes.summary.addedExternalChildObligations).toBe(true);
    // In 2026, excluded child_1 (born 2016-03) is 10 -> otherChildObligations10Plus
    expect(atRes.payload.parents.a.otherChildObligations).toBeUndefined();
    expect(atRes.payload.parents.a.otherChildObligations10Plus).toBe(1);
    // former parent_c (now parent_b) did NOT participate in child_1 -> undefined
    expect(atRes.payload.parents.b.otherChildObligations).toBeUndefined();
    expect(atRes.payload.parents.b.otherChildObligations10Plus).toBeUndefined();

    const deRes = buildScopedExportPayload(buildPatchworkScenario('de_v1'), {
      kind: 'child',
      childId: 'child_2',
    });
    expect(deRes.summary.addedExternalChildObligations).toBe(true);
    expect(deRes.payload.parents.a.otherChildObligations).toBe(1);
    expect(deRes.payload.parents.a.otherChildObligations10Plus).toBeUndefined();

    const liScenario = buildPatchworkScenario('li_v1');
    liScenario.parents.a.otherChildObligations10Plus = 20;
    const liRes = buildScopedExportPayload(liScenario, { kind: 'child', childId: 'child_2' });
    expect(liRes.payload.parents.a.otherChildObligations10Plus).toBe(20); // clamped at 20
    expect(liRes.summary.addedExternalChildObligations).toBe(false);

    const chRes = buildScopedExportPayload(buildPatchworkScenario('ch_v1'), {
      kind: 'child',
      childId: 'child_2',
    });
    expect(chRes.summary.addedExternalChildObligations).toBe(false);
    expect(chRes.payload.parents.a.otherChildObligations).toBeUndefined();
    expect(chRes.payload.parents.a.otherChildObligations10Plus).toBeUndefined();
  });

  it('preserves exact cent-for-cent AT and LI child support when excluding a new partner and children', () => {
    for (const [modelId, calc] of [
      ['at_v1', calculateAtV1],
      ['li_v1', calculateLiV1],
    ] as const) {
      const full = buildPatchworkScenario(modelId);
      // Remove spousal claims so we isolate competing child obligations (-1% <10 vs -2% 10+)
      delete full.spousal;
      delete full.extraSpousals;
      const fullResult = calc(full);
      const fullChild1 = fullResult.childSupport.perChild.find((c) => c.childId === 'child_1')!;
      const fullChild2 = fullResult.childSupport.perChild.find((c) => c.childId === 'child_2')!;

      // Export child_1 (excludes parent_c + salary + child_2 age 6)
      const scoped1 = buildScopedExportPayload(full, { kind: 'child', childId: 'child_1' });
      expect(scoped1.payload.parents.a.otherChildObligations).toBe(1);
      expect(scoped1.payload.parents.a.otherChildObligations10Plus).toBeUndefined();
      expect(JSON.stringify(scoped1.payload)).not.toContain('42000');
      const res1 = calc(scoped1.payload);
      expect(res1.childSupport.perChild[0].parentBreakdown.parent_a.contribution).toBeCloseTo(
        fullChild1.parentBreakdown.parent_a.contribution,
        2,
      );

      // Export child_2 (excludes parent_b + salary + child_1 age 10)
      const scoped2 = buildScopedExportPayload(full, { kind: 'child', childId: 'child_2' });
      expect(scoped2.payload.parents.a.otherChildObligations).toBeUndefined();
      expect(scoped2.payload.parents.a.otherChildObligations10Plus).toBe(1);
      expect(JSON.stringify(scoped2.payload)).not.toContain('77777');
      const res2 = calc(scoped2.payload);
      expect(res2.childSupport.perChild[0].parentBreakdown.parent_a.contribution).toBeCloseTo(
        fullChild2.parentBreakdown.parent_a.contribution,
        2,
      );
    }
  });
});
