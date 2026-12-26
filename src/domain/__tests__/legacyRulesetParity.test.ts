import { describe, expect, it } from 'vitest';
import { calculateBaV1 } from '../rulesets/baRuleset';
import { calculateEsV1 } from '../rulesets/esRuleset';
import { calculateFiV1 } from '../rulesets/fiRuleset';
import { calculateHrV1 } from '../rulesets/hrRuleset';
import { calculateIsV1 } from '../rulesets/isRuleset';
import { calculateMeV1 } from '../rulesets/meRuleset';
import { calculateNoV1 } from '../rulesets/noRuleset';
import { calculateRsV1 } from '../rulesets/rsRuleset';
import { calculateSeV1 } from '../rulesets/seRuleset';
import { calculateSiV1 } from '../rulesets/siRuleset';
import type { IsoCountry } from '../types';
import type { V2RulesetCalculationResult } from '../rulesetAdapter';
import type { RulesetModelId, V2ScenarioPayload } from '../v2Types';

interface CandidateDef {
  readonly modelId: RulesetModelId;
  readonly country: IsoCountry;
  readonly netA: number;
  readonly netB: number;
  readonly lowNet: number;
  readonly ownIncome: number;
  readonly fn: (payload: V2ScenarioPayload) => V2RulesetCalculationResult;
}

const CANDIDATES: readonly CandidateDef[] = [
  { modelId: 'es_v1', country: 'ES', netA: 36000, netB: 18000, lowNet: 6000, ownIncome: 1200, fn: calculateEsV1 },
  { modelId: 'se_v1', country: 'SE', netA: 420000, netB: 260000, lowNet: 50000, ownIncome: 6000, fn: calculateSeV1 },
  { modelId: 'no_v1', country: 'NO', netA: 560000, netB: 320000, lowNet: 60000, ownIncome: 8000, fn: calculateNoV1 },
  { modelId: 'fi_v1', country: 'FI', netA: 42000, netB: 24000, lowNet: 6000, ownIncome: 1000, fn: calculateFiV1 },
  { modelId: 'is_v1', country: 'IS', netA: 7200000, netB: 4200000, lowNet: 1000000, ownIncome: 100000, fn: calculateIsV1 },
  { modelId: 'hr_v1', country: 'HR', netA: 24000, netB: 14000, lowNet: 3000, ownIncome: 600, fn: calculateHrV1 },
  { modelId: 'si_v1', country: 'SI', netA: 28000, netB: 16000, lowNet: 4000, ownIncome: 800, fn: calculateSiV1 },
  { modelId: 'ba_v1', country: 'BA', netA: 24000, netB: 14000, lowNet: 3000, ownIncome: 600, fn: calculateBaV1 },
  { modelId: 'rs_v1', country: 'RS', netA: 1800000, netB: 960000, lowNet: 200000, ownIncome: 30000, fn: calculateRsV1 },
  { modelId: 'me_v1', country: 'ME', netA: 18000, netB: 10000, lowNet: 2000, ownIncome: 400, fn: calculateMeV1 },
];

function summarize(res: V2RulesetCalculationResult) {
  return {
    currency: res.currency,
    children: res.childSupport.perChild.map((c) => ({
      childId: c.childId,
      contributionA: c.contributionA,
      contributionB: c.contributionB,
      totalDemand: c.totalDemand,
      direction: c.direction,
      transfers: c.transfers.map((t) => ({ from: t.from, to: t.to, amount: t.annualAmount })),
    })),
    spousal: res.spousalSupport.claims.map((s) => ({
      id: s.id,
      direction: s.direction,
      annualAmount: s.transfer?.annualAmount ?? 0,
      sketchCode: s.sketchCode,
    })),
    warningCodes: res.warnings.map((w) => w.code),
    traceCodes: res.trace.map((t) => t.code),
  };
}

describe('legacy 10 compact rulesets parity baseline', () => {
  it('matches exact outputs across standard, 2-child/50-50/ownIncome, low-income, spousal, and 3-parent scenarios', () => {
    const out: Record<string, ReturnType<typeof summarize>> = {};
    for (const c of CANDIDATES) {
      out[`${c.modelId}_standard`] = summarize(
        c.fn({
          v: 2,
          modelId: c.modelId,
          year: 2026,
          child: { id: 'child_1', birth: '2018-01', careShareA: 0, c: c.country },
          parents: { a: { netAnnual: c.netA, pct: 0 }, b: { netAnnual: c.netB, pct: 0 } },
        }),
      );
      out[`${c.modelId}_two_children_5050`] = summarize(
        c.fn({
          v: 2,
          modelId: c.modelId,
          year: 2026,
          child: { id: 'child_1', birth: '2020-01', careShareA: 0.5, ownIncomeAnnual: c.ownIncome, c: c.country },
          children: [{ id: 'child_2', birth: '2013-01', careShareA: 0.5, c: c.country }],
          parents: { a: { netAnnual: c.netA, pct: 0 }, b: { netAnnual: c.netB, pct: 0 } },
        }),
      );
      out[`${c.modelId}_low_income`] = summarize(
        c.fn({
          v: 2,
          modelId: c.modelId,
          year: 2026,
          child: { id: 'child_1', birth: '2018-01', careShareA: 0, c: c.country },
          parents: { a: { netAnnual: c.lowNet, pct: 0 }, b: { netAnnual: c.netB, pct: 0 } },
        }),
      );
      out[`${c.modelId}_spousal`] = summarize(
        c.fn({
          v: 2,
          modelId: c.modelId,
          year: 2026,
          child: { id: 'child_1', birth: '2018-01', careShareA: 0, c: c.country },
          parents: { a: { netAnnual: c.netA, pct: 0 }, b: { netAnnual: c.netB, pct: 0 } },
          spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 30 },
        }),
      );
      out[`${c.modelId}_three_parent`] = summarize(
        c.fn({
          v: 2,
          modelId: c.modelId,
          year: 2026,
          child: {
            id: 'child_1',
            birth: '2018-01',
            careShareA: 0.5,
            parentShares: { parent_a: 0.4, parent_b: 0.4, parent_c: 0.2 },
            c: c.country,
          },
          parents: { a: { netAnnual: c.netA, pct: 0 }, b: { netAnnual: c.netB, pct: 0 } },
          extraParents: [{ id: 'parent_c', netAnnual: c.netB, pct: 0 }],
        }),
      );
    }
    expect(out).toMatchInlineSnapshot(`
      {
        "ba_v1_low_income": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 2380,
              "direction": "balanced",
              "totalDemand": 2380,
              "transfers": [],
            },
          ],
          "currency": "BAM",
          "spousal": [],
          "traceCodes": [
            "ba_child_child_1",
          ],
          "warningCodes": [
            "ba_porodicni_info",
            "ba_subsistence_warning",
            "ba_sonderbedarf_info",
          ],
        },
        "ba_v1_spousal": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 4080.0000000000005,
              "contributionB": 2380,
              "direction": "a_to_b",
              "totalDemand": 6460,
              "transfers": [
                {
                  "amount": 4080.0000000000005,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "BAM",
          "spousal": [
            {
              "annualAmount": 2490,
              "direction": "a_to_b",
              "id": "spousal_1",
              "sketchCode": "ba_30",
            },
          ],
          "traceCodes": [
            "ba_child_child_1",
          ],
          "warningCodes": [
            "ba_porodicni_info",
            "ba_sonderbedarf_info",
            "ba_spousal_sketch_info",
          ],
        },
        "ba_v1_standard": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 4080.0000000000005,
              "contributionB": 2380,
              "direction": "a_to_b",
              "totalDemand": 6460,
              "transfers": [
                {
                  "amount": 4080.0000000000005,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "BAM",
          "spousal": [],
          "traceCodes": [
            "ba_child_child_1",
          ],
          "warningCodes": [
            "ba_porodicni_info",
            "ba_sonderbedarf_info",
          ],
        },
        "ba_v1_three_parent": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 0,
              "direction": "multi_parent",
              "totalDemand": 0,
              "transfers": [],
            },
          ],
          "currency": "BAM",
          "spousal": [],
          "traceCodes": [],
          "warningCodes": [
            "ba_porodicni_info",
            "multi_parent_national_fallback",
            "ba_sonderbedarf_info",
          ],
        },
        "ba_v1_two_children_5050": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 2400,
              "contributionB": 1400,
              "direction": "a_to_b",
              "totalDemand": 3200,
              "transfers": [
                {
                  "amount": 800,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
            {
              "childId": "child_2",
              "contributionA": 2400,
              "contributionB": 1400,
              "direction": "a_to_b",
              "totalDemand": 3800,
              "transfers": [
                {
                  "amount": 500,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "BAM",
          "spousal": [],
          "traceCodes": [
            "ba_child_child_1",
            "ba_child_child_2",
          ],
          "warningCodes": [
            "ba_porodicni_info",
            "ba_sonderbedarf_info",
          ],
        },
        "es_v1_low_income": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 2880,
              "direction": "balanced",
              "totalDemand": 2880,
              "transfers": [],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "es_child_child_1",
          ],
          "warningCodes": [
            "es_cgpj_info",
            "es_subsistence_warning",
            "es_sonderbedarf_info",
          ],
        },
        "es_v1_spousal": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 5760,
              "contributionB": 2880,
              "direction": "a_to_b",
              "totalDemand": 8640,
              "transfers": [
                {
                  "amount": 5760,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [
            {
              "annualAmount": 4536,
              "direction": "a_to_b",
              "id": "spousal_1",
              "sketchCode": "es_30",
            },
          ],
          "traceCodes": [
            "es_child_child_1",
          ],
          "warningCodes": [
            "es_cgpj_info",
            "es_sonderbedarf_info",
            "es_spousal_sketch_info",
          ],
        },
        "es_v1_standard": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 5760,
              "contributionB": 2880,
              "direction": "a_to_b",
              "totalDemand": 8640,
              "transfers": [
                {
                  "amount": 5760,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "es_child_child_1",
          ],
          "warningCodes": [
            "es_cgpj_info",
            "es_sonderbedarf_info",
          ],
        },
        "es_v1_three_parent": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 0,
              "direction": "multi_parent",
              "totalDemand": 0,
              "transfers": [],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [],
          "warningCodes": [
            "es_cgpj_info",
            "multi_parent_national_fallback",
            "es_sonderbedarf_info",
          ],
        },
        "es_v1_two_children_5050": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 3520,
              "contributionB": 1760,
              "direction": "a_to_b",
              "totalDemand": 5280,
              "transfers": [
                {
                  "amount": 880,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
            {
              "childId": "child_2",
              "contributionA": 4320,
              "contributionB": 2160,
              "direction": "a_to_b",
              "totalDemand": 6480,
              "transfers": [
                {
                  "amount": 1080,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "es_child_child_1",
            "es_child_child_2",
          ],
          "warningCodes": [
            "es_cgpj_info",
            "es_sonderbedarf_info",
          ],
        },
        "fi_v1_low_income": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 3901.44,
              "direction": "balanced",
              "totalDemand": 3901.44,
              "transfers": [],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "fi_child_child_1",
          ],
          "warningCodes": [
            "fi_elatusapu_info",
            "fi_subsistence_warning",
            "fi_sonderbedarf_info",
          ],
        },
        "fi_v1_spousal": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 2865.12,
              "contributionB": 1036.32,
              "direction": "a_to_b",
              "totalDemand": 3901.4399999999996,
              "transfers": [
                {
                  "amount": 2865.12,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [
            {
              "annualAmount": 4851.359999999999,
              "direction": "a_to_b",
              "id": "spousal_1",
              "sketchCode": "fi_30",
            },
          ],
          "traceCodes": [
            "fi_child_child_1",
          ],
          "warningCodes": [
            "fi_elatusapu_info",
            "fi_sonderbedarf_info",
            "fi_spousal_sketch_info",
          ],
        },
        "fi_v1_standard": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 2865.12,
              "contributionB": 1036.32,
              "direction": "a_to_b",
              "totalDemand": 3901.4399999999996,
              "transfers": [
                {
                  "amount": 2865.12,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "fi_child_child_1",
          ],
          "warningCodes": [
            "fi_elatusapu_info",
            "fi_sonderbedarf_info",
          ],
        },
        "fi_v1_three_parent": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 0,
              "direction": "multi_parent",
              "totalDemand": 0,
              "transfers": [],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [],
          "warningCodes": [
            "fi_elatusapu_info",
            "multi_parent_national_fallback",
            "fi_sonderbedarf_info",
          ],
        },
        "fi_v1_two_children_5050": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 1601.9950000000001,
              "contributionB": 579.445,
              "direction": "a_to_b",
              "totalDemand": 2181.44,
              "transfers": [
                {
                  "amount": 511.2750000000001,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
            {
              "childId": "child_2",
              "contributionA": 4055.16,
              "contributionB": 1466.76,
              "direction": "a_to_b",
              "totalDemand": 5521.92,
              "transfers": [
                {
                  "amount": 1294.1999999999998,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "fi_child_child_1",
            "fi_child_child_2",
          ],
          "warningCodes": [
            "fi_elatusapu_info",
            "fi_sonderbedarf_info",
          ],
        },
        "hr_v1_low_income": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 3312,
              "direction": "balanced",
              "totalDemand": 3312,
              "transfers": [],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "hr_child_child_1",
          ],
          "warningCodes": [
            "hr_obiteljski_info",
            "hr_subsistence_warning",
            "hr_sonderbedarf_info",
          ],
        },
        "hr_v1_spousal": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 4800,
              "contributionB": 3312,
              "direction": "a_to_b",
              "totalDemand": 8112,
              "transfers": [
                {
                  "amount": 4800,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [
            {
              "annualAmount": 2553.6,
              "direction": "a_to_b",
              "id": "spousal_1",
              "sketchCode": "hr_30",
            },
          ],
          "traceCodes": [
            "hr_child_child_1",
          ],
          "warningCodes": [
            "hr_obiteljski_info",
            "hr_sonderbedarf_info",
            "hr_spousal_sketch_info",
          ],
        },
        "hr_v1_standard": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 4800,
              "contributionB": 3312,
              "direction": "a_to_b",
              "totalDemand": 8112,
              "transfers": [
                {
                  "amount": 4800,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "hr_child_child_1",
          ],
          "warningCodes": [
            "hr_obiteljski_info",
            "hr_sonderbedarf_info",
          ],
        },
        "hr_v1_three_parent": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 0,
              "direction": "multi_parent",
              "totalDemand": 0,
              "transfers": [],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [],
          "warningCodes": [
            "hr_obiteljski_info",
            "multi_parent_national_fallback",
            "hr_sonderbedarf_info",
          ],
        },
        "hr_v1_two_children_5050": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 4080.0000000000005,
              "contributionB": 2815.2000000000003,
              "direction": "a_to_b",
              "totalDemand": 6295.200000000001,
              "transfers": [
                {
                  "amount": 932.4000000000001,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
            {
              "childId": "child_2",
              "contributionA": 5280,
              "contributionB": 3643.2,
              "direction": "a_to_b",
              "totalDemand": 8923.2,
              "transfers": [
                {
                  "amount": 818.3999999999996,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "hr_child_child_1",
            "hr_child_child_2",
          ],
          "warningCodes": [
            "hr_obiteljski_info",
            "hr_sonderbedarf_info",
          ],
        },
        "is_v1_low_income": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 576000,
              "contributionB": 624000,
              "direction": "a_to_b",
              "totalDemand": 1200000,
              "transfers": [
                {
                  "amount": 576000,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "ISK",
          "spousal": [],
          "traceCodes": [
            "is_child_child_1",
          ],
          "warningCodes": [
            "is_medlag_info",
            "is_subsistence_warning",
            "is_sonderbedarf_info",
          ],
        },
        "is_v1_spousal": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 864000,
              "contributionB": 624000,
              "direction": "a_to_b",
              "totalDemand": 1488000,
              "transfers": [
                {
                  "amount": 864000,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "ISK",
          "spousal": [
            {
              "annualAmount": 828000,
              "direction": "a_to_b",
              "id": "spousal_1",
              "sketchCode": "is_30",
            },
          ],
          "traceCodes": [
            "is_child_child_1",
          ],
          "warningCodes": [
            "is_medlag_info",
            "is_sonderbedarf_info",
            "is_spousal_sketch_info",
          ],
        },
        "is_v1_standard": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 864000,
              "contributionB": 624000,
              "direction": "a_to_b",
              "totalDemand": 1488000,
              "transfers": [
                {
                  "amount": 864000,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "ISK",
          "spousal": [],
          "traceCodes": [
            "is_child_child_1",
          ],
          "warningCodes": [
            "is_medlag_info",
            "is_sonderbedarf_info",
          ],
        },
        "is_v1_three_parent": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 0,
              "direction": "multi_parent",
              "totalDemand": 0,
              "transfers": [],
            },
          ],
          "currency": "ISK",
          "spousal": [],
          "traceCodes": [],
          "warningCodes": [
            "is_medlag_info",
            "multi_parent_national_fallback",
            "is_sonderbedarf_info",
          ],
        },
        "is_v1_two_children_5050": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 864000,
              "contributionB": 624000,
              "direction": "a_to_b",
              "totalDemand": 1388000,
              "transfers": [
                {
                  "amount": 170000,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
            {
              "childId": "child_2",
              "contributionA": 864000,
              "contributionB": 624000,
              "direction": "a_to_b",
              "totalDemand": 1488000,
              "transfers": [
                {
                  "amount": 120000,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "ISK",
          "spousal": [],
          "traceCodes": [
            "is_child_child_1",
            "is_child_child_2",
          ],
          "warningCodes": [
            "is_medlag_info",
            "is_sonderbedarf_info",
          ],
        },
        "me_v1_low_income": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 1700.0000000000002,
              "direction": "balanced",
              "totalDemand": 1700.0000000000002,
              "transfers": [],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "me_child_child_1",
          ],
          "warningCodes": [
            "me_porodicni_info",
            "me_subsistence_warning",
            "me_sonderbedarf_info",
          ],
        },
        "me_v1_spousal": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 3060,
              "contributionB": 1700.0000000000002,
              "direction": "a_to_b",
              "totalDemand": 4760,
              "transfers": [
                {
                  "amount": 3060,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [
            {
              "annualAmount": 1992,
              "direction": "a_to_b",
              "id": "spousal_1",
              "sketchCode": "me_30",
            },
          ],
          "traceCodes": [
            "me_child_child_1",
          ],
          "warningCodes": [
            "me_porodicni_info",
            "me_sonderbedarf_info",
            "me_spousal_sketch_info",
          ],
        },
        "me_v1_standard": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 3060,
              "contributionB": 1700.0000000000002,
              "direction": "a_to_b",
              "totalDemand": 4760,
              "transfers": [
                {
                  "amount": 3060,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "me_child_child_1",
          ],
          "warningCodes": [
            "me_porodicni_info",
            "me_sonderbedarf_info",
          ],
        },
        "me_v1_three_parent": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 0,
              "direction": "multi_parent",
              "totalDemand": 0,
              "transfers": [],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [],
          "warningCodes": [
            "me_porodicni_info",
            "multi_parent_national_fallback",
            "me_sonderbedarf_info",
          ],
        },
        "me_v1_two_children_5050": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 1800,
              "contributionB": 1000,
              "direction": "a_to_b",
              "totalDemand": 2400,
              "transfers": [
                {
                  "amount": 600,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
            {
              "childId": "child_2",
              "contributionA": 1800,
              "contributionB": 1000,
              "direction": "a_to_b",
              "totalDemand": 2800,
              "transfers": [
                {
                  "amount": 400,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "me_child_child_1",
            "me_child_child_2",
          ],
          "warningCodes": [
            "me_porodicni_info",
            "me_sonderbedarf_info",
          ],
        },
        "no_v1_low_income": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 60384,
              "direction": "balanced",
              "totalDemand": 60384,
              "transfers": [],
            },
          ],
          "currency": "NOK",
          "spousal": [],
          "traceCodes": [
            "no_child_child_1",
          ],
          "warningCodes": [
            "no_nav_info",
            "no_subsistence_warning",
            "no_sonderbedarf_info",
          ],
        },
        "no_v1_spousal": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 47779.57281553398,
              "contributionB": 12604.42718446602,
              "direction": "a_to_b",
              "totalDemand": 60384,
              "transfers": [
                {
                  "amount": 47779.57281553398,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "NOK",
          "spousal": [
            {
              "annualAmount": 61447.45631067962,
              "direction": "a_to_b",
              "id": "spousal_1",
              "sketchCode": "no_30",
            },
          ],
          "traceCodes": [
            "no_child_child_1",
          ],
          "warningCodes": [
            "no_nav_info",
            "no_sonderbedarf_info",
            "no_spousal_sketch_info",
          ],
        },
        "no_v1_standard": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 47779.57281553398,
              "contributionB": 12604.42718446602,
              "direction": "a_to_b",
              "totalDemand": 60384,
              "transfers": [
                {
                  "amount": 47779.57281553398,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "NOK",
          "spousal": [],
          "traceCodes": [
            "no_child_child_1",
          ],
          "warningCodes": [
            "no_nav_info",
            "no_sonderbedarf_info",
          ],
        },
        "no_v1_three_parent": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 0,
              "direction": "multi_parent",
              "totalDemand": 0,
              "transfers": [],
            },
          ],
          "currency": "NOK",
          "spousal": [],
          "traceCodes": [],
          "warningCodes": [
            "no_nav_info",
            "multi_parent_national_fallback",
            "no_sonderbedarf_info",
          ],
        },
        "no_v1_two_children_5050": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 41449.47572815534,
              "contributionB": 10934.52427184466,
              "direction": "a_to_b",
              "totalDemand": 52384,
              "transfers": [
                {
                  "amount": 15257.47572815534,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
            {
              "childId": "child_2",
              "contributionA": 62971.805825242714,
              "contributionB": 16612.194174757282,
              "direction": "a_to_b",
              "totalDemand": 79584,
              "transfers": [
                {
                  "amount": 23179.805825242714,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "NOK",
          "spousal": [],
          "traceCodes": [
            "no_child_child_1",
            "no_child_child_2",
          ],
          "warningCodes": [
            "no_nav_info",
            "no_sonderbedarf_info",
          ],
        },
        "rs_v1_low_income": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 163200,
              "direction": "balanced",
              "totalDemand": 163200,
              "transfers": [],
            },
          ],
          "currency": "RSD",
          "spousal": [],
          "traceCodes": [
            "rs_child_child_1",
          ],
          "warningCodes": [
            "rs_porodicni_info",
            "rs_subsistence_warning",
            "rs_sonderbedarf_info",
          ],
        },
        "rs_v1_spousal": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 306000,
              "contributionB": 163200,
              "direction": "a_to_b",
              "totalDemand": 469200,
              "transfers": [
                {
                  "amount": 306000,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "RSD",
          "spousal": [
            {
              "annualAmount": 209160,
              "direction": "a_to_b",
              "id": "spousal_1",
              "sketchCode": "rs_30",
            },
          ],
          "traceCodes": [
            "rs_child_child_1",
          ],
          "warningCodes": [
            "rs_porodicni_info",
            "rs_sonderbedarf_info",
            "rs_spousal_sketch_info",
          ],
        },
        "rs_v1_standard": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 306000,
              "contributionB": 163200,
              "direction": "a_to_b",
              "totalDemand": 469200,
              "transfers": [
                {
                  "amount": 306000,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "RSD",
          "spousal": [],
          "traceCodes": [
            "rs_child_child_1",
          ],
          "warningCodes": [
            "rs_porodicni_info",
            "rs_sonderbedarf_info",
          ],
        },
        "rs_v1_three_parent": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 0,
              "direction": "multi_parent",
              "totalDemand": 0,
              "transfers": [],
            },
          ],
          "currency": "RSD",
          "spousal": [],
          "traceCodes": [],
          "warningCodes": [
            "rs_porodicni_info",
            "multi_parent_national_fallback",
            "rs_sonderbedarf_info",
          ],
        },
        "rs_v1_two_children_5050": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 180000,
              "contributionB": 96000,
              "direction": "a_to_b",
              "totalDemand": 246000,
              "transfers": [
                {
                  "amount": 57000,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
            {
              "childId": "child_2",
              "contributionA": 180000,
              "contributionB": 96000,
              "direction": "a_to_b",
              "totalDemand": 276000,
              "transfers": [
                {
                  "amount": 42000,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "RSD",
          "spousal": [],
          "traceCodes": [
            "rs_child_child_1",
            "rs_child_child_2",
          ],
          "warningCodes": [
            "rs_porodicni_info",
            "rs_sonderbedarf_info",
          ],
        },
        "se_v1_low_income": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 40800,
              "direction": "balanced",
              "totalDemand": 40800,
              "transfers": [],
            },
          ],
          "currency": "SEK",
          "spousal": [],
          "traceCodes": [
            "se_child_child_1",
          ],
          "warningCodes": [
            "se_forsakringskassan_info",
            "se_subsistence_warning",
            "se_sonderbedarf_info",
          ],
        },
        "se_v1_spousal": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 31892.95774647887,
              "contributionB": 8907.04225352113,
              "direction": "a_to_b",
              "totalDemand": 40800,
              "transfers": [
                {
                  "amount": 31892.95774647887,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "SEK",
          "spousal": [
            {
              "annualAmount": 41104.225352112684,
              "direction": "a_to_b",
              "id": "spousal_1",
              "sketchCode": "se_30",
            },
          ],
          "traceCodes": [
            "se_child_child_1",
          ],
          "warningCodes": [
            "se_forsakringskassan_info",
            "se_sonderbedarf_info",
            "se_spousal_sketch_info",
          ],
        },
        "se_v1_standard": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 31892.95774647887,
              "contributionB": 8907.04225352113,
              "direction": "a_to_b",
              "totalDemand": 40800,
              "transfers": [
                {
                  "amount": 31892.95774647887,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "SEK",
          "spousal": [],
          "traceCodes": [
            "se_child_child_1",
          ],
          "warningCodes": [
            "se_forsakringskassan_info",
            "se_sonderbedarf_info",
          ],
        },
        "se_v1_three_parent": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 0,
              "direction": "multi_parent",
              "totalDemand": 0,
              "transfers": [],
            },
          ],
          "currency": "SEK",
          "spousal": [],
          "traceCodes": [],
          "warningCodes": [
            "se_forsakringskassan_info",
            "multi_parent_national_fallback",
            "se_sonderbedarf_info",
          ],
        },
        "se_v1_two_children_5050": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 21574.647887323943,
              "contributionB": 6025.352112676058,
              "direction": "a_to_b",
              "totalDemand": 27600,
              "transfers": [
                {
                  "amount": 7774.647887323943,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
            {
              "childId": "child_2",
              "contributionA": 38459.15492957746,
              "contributionB": 10740.845070422538,
              "direction": "a_to_b",
              "totalDemand": 49200,
              "transfers": [
                {
                  "amount": 13859.15492957746,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "SEK",
          "spousal": [],
          "traceCodes": [
            "se_child_child_1",
            "se_child_child_2",
          ],
          "warningCodes": [
            "se_forsakringskassan_info",
            "se_sonderbedarf_info",
          ],
        },
        "si_v1_low_income": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 3960,
              "direction": "balanced",
              "totalDemand": 3960,
              "transfers": [],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "si_child_child_1",
          ],
          "warningCodes": [
            "si_druzinski_info",
            "si_subsistence_warning",
            "si_sonderbedarf_info",
          ],
        },
        "si_v1_spousal": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 2919.873417721519,
              "contributionB": 1040.1265822784808,
              "direction": "a_to_b",
              "totalDemand": 3960,
              "transfers": [
                {
                  "amount": 2919.873417721519,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [
            {
              "annualAmount": 3036.0759493670885,
              "direction": "a_to_b",
              "id": "spousal_1",
              "sketchCode": "si_30",
            },
          ],
          "traceCodes": [
            "si_child_child_1",
          ],
          "warningCodes": [
            "si_druzinski_info",
            "si_sonderbedarf_info",
            "si_spousal_sketch_info",
          ],
        },
        "si_v1_standard": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 2919.873417721519,
              "contributionB": 1040.1265822784808,
              "direction": "a_to_b",
              "totalDemand": 3960,
              "transfers": [
                {
                  "amount": 2919.873417721519,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "si_child_child_1",
          ],
          "warningCodes": [
            "si_druzinski_info",
            "si_sonderbedarf_info",
          ],
        },
        "si_v1_three_parent": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 0,
              "contributionB": 0,
              "direction": "multi_parent",
              "totalDemand": 0,
              "transfers": [],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [],
          "warningCodes": [
            "si_druzinski_info",
            "multi_parent_national_fallback",
            "si_sonderbedarf_info",
          ],
        },
        "si_v1_two_children_5050": {
          "children": [
            {
              "childId": "child_1",
              "contributionA": 2330,
              "contributionB": 829.9999999999999,
              "direction": "a_to_b",
              "totalDemand": 3160,
              "transfers": [
                {
                  "amount": 750,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
            {
              "childId": "child_2",
              "contributionA": 2919.873417721519,
              "contributionB": 1040.1265822784808,
              "direction": "a_to_b",
              "totalDemand": 3960,
              "transfers": [
                {
                  "amount": 939.8734177215192,
                  "from": "parent_a",
                  "to": "parent_b",
                },
              ],
            },
          ],
          "currency": "EUR",
          "spousal": [],
          "traceCodes": [
            "si_child_child_1",
            "si_child_child_2",
          ],
          "warningCodes": [
            "si_druzinski_info",
            "si_sonderbedarf_info",
          ],
        },
      }
    `);
  });
});
