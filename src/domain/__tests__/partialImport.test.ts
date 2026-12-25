import { describe, expect, it } from 'vitest';
import {
  importScenarioOrPartialJson,
  mergePartialImport,
  stripJsonCodeFences,
} from '../partialImport';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../v2Types';

describe('partialImport', () => {
  it('strips markdown json code fences cleanly', () => {
    const fenced = '```json\n{"v":2,"partial":true,"year":2026}\n```';
    expect(stripJsonCodeFences(fenced)).toBe('{"v":2,"partial":true,"year":2026}');
    expect(stripJsonCodeFences('  {"a":1}  ')).toBe('{"a":1}');
  });

  it('merges income-only partial import without wiping existing children or parent_b', () => {
    const base: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      year: 2025,
      child: { id: 'child_1', birth: '2016-07', careShareA: 0.4 },
      parents: {
        a: { netAnnual: 0, pct: 20 },
        b: { netAnnual: 36000, pct: 18 },
      },
    };

    const raw = '```json\n{"v":2,"partial":true,"year":2026,"parents":{"parent_a":{"netAnnual":48000}}}\n```';
    const parsed = importScenarioOrPartialJson(raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok || parsed.kind !== 'partial') return;

    const merged = mergePartialImport(base, parsed.partial);
    expect(merged.ok).toBe(true);
    if (!merged.ok) return;

    expect(merged.payload.year).toBe(2026);
    expect(merged.payload.parents.a).toEqual({ netAnnual: 48000, pct: 20 });
    expect(merged.payload.parents.b).toEqual({ netAnnual: 36000, pct: 18 });
    expect(merged.payload.child).toEqual({ id: 'child_1', birth: '2016-07', careShareA: 0.4 });
  });

  it('adds child with birth date, auto-creates extra parent_c, and merges spousal claim', () => {
    const base = createDefaultV2Scenario();
    const raw = JSON.stringify({
      v: 2,
      partial: true,
      parents: { parent_c: { netAnnual: 32000, pct: 15 } },
      children: [
        {
          id: 'child_2',
          birth: '2018-04-12',
          careShareA: 0.5,
          parentShares: { parent_a: 0.5, parent_c: 0.5 },
        },
      ],
      spousals: [
        {
          enabled: true,
          mode: 'manual',
          parentIds: ['parent_a', 'parent_c'],
          manualAnnual: 2400,
          manualPayer: 'parent_a',
        },
      ],
    });

    const parsed = importScenarioOrPartialJson(raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok || parsed.kind !== 'partial') return;

    const merged = mergePartialImport(base, parsed.partial);
    expect(merged.ok).toBe(true);
    if (!merged.ok) return;

    expect(merged.payload.extraParents).toEqual([{ id: 'parent_c', netAnnual: 32000, pct: 15 }]);
    expect(merged.payload.children?.[0]).toMatchObject({
      id: 'child_2',
      birth: '2018-04-12',
      parentShares: { parent_a: 0.5, parent_c: 0.5 },
    });
    expect(merged.payload.spousal).toEqual({
      enabled: true,
      mode: 'manual',
      parentIds: ['parent_a', 'parent_c'],
      manualAnnual: 2400,
      manualPayer: 'parent_a',
    });
  });

  it('rejects PII/forbidden keys, invalid birth dates, and empty partial payloads', () => {
    const invalidCases = [
      { v: 2, partial: true, fullName: 'Max Mustermann', year: 2026 },
      { v: 2, partial: true, iban: 'AT123456', year: 2026 },
      { v: 2, partial: true, lang: 'de', year: 2026 },
      { v: 2, partial: true, region: 'AT-9', year: 2026 },
      { v: 2, partial: true, children: [{ id: 'child_1', birth: '2021-02-29' }] },
      { v: 2, partial: true },
    ];

    for (const candidate of invalidCases) {
      expect(importScenarioOrPartialJson(JSON.stringify(candidate)).ok).toBe(false);
    }
  });
});
