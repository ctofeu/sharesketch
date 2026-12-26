import { isValidRegionCode } from './countryPeriods';
import { calculateGenericV1 } from './engine';
import { registerV2RulesetAdapters } from './rulesetRegistry';
import { atV1Adapter } from './rulesets/atRuleset';
import { auV1Adapter } from './rulesets/auRuleset';
import { beV1Adapter } from './rulesets/beRuleset';
import { caV1Adapter } from './rulesets/caRuleset';
import { chV1Adapter } from './rulesets/chRuleset';
import { deV1Adapter } from './rulesets/deRuleset';
import { dkV1Adapter } from './rulesets/dkRuleset';
import { esV1Adapter } from './rulesets/esRuleset';
import { fiV1Adapter } from './rulesets/fiRuleset';
import { baV1Adapter } from './rulesets/baRuleset';
import { frV1Adapter } from './rulesets/frRuleset';
import { hrV1Adapter } from './rulesets/hrRuleset';
import { meV1Adapter } from './rulesets/meRuleset';
import { rsV1Adapter } from './rulesets/rsRuleset';
import { siV1Adapter } from './rulesets/siRuleset';
import { plV1Adapter } from './rulesets/plRuleset';
import { czV1Adapter } from './rulesets/czRuleset';
import { skV1Adapter } from './rulesets/skRuleset';
import { huV1Adapter } from './rulesets/huRuleset';
import { ptV1Adapter } from './rulesets/ptRuleset';
import { grV1Adapter } from './rulesets/grRuleset';
import { cyV1Adapter } from './rulesets/cyRuleset';
import { roV1Adapter } from './rulesets/roRuleset';
import { bgV1Adapter } from './rulesets/bgRuleset';
import { eeV1Adapter } from './rulesets/eeRuleset';
import { lvV1Adapter } from './rulesets/lvRuleset';
import { ltV1Adapter } from './rulesets/ltRuleset';
import { ieV1Adapter } from './rulesets/ieRuleset';
import { isV1Adapter } from './rulesets/isRuleset';
import { itV1Adapter } from './rulesets/itRuleset';
import { liV1Adapter } from './rulesets/liRuleset';
import { luV1Adapter } from './rulesets/luRuleset';
import { mtV1Adapter } from './rulesets/mtRuleset';
import { nlV1Adapter } from './rulesets/nlRuleset';
import { noV1Adapter } from './rulesets/noRuleset';
import { nzV1Adapter } from './rulesets/nzRuleset';
import { seV1Adapter } from './rulesets/seRuleset';
import { ukV1Adapter } from './rulesets/ukRuleset';
import { usV1Adapter } from './rulesets/usRuleset';
import type { CalculationResult, IsoCountry, V1ScenarioPayload } from './types';
import { calculateScenarioV2 } from './v2Engine';
import type { CurrencyCode, RulesetModelId, V2CalculationResult, V2ScenarioPayload } from './v2Types';

export type { RulesetModelId };

export interface RulesetWarning {
  code: string;
  severity: 'info' | 'warning';
  message: string;
  originalTerm?: string;
  params?: Readonly<Record<string, string | number>>;
}

export interface RulesetTraceStep {
  code: string;
  label: string;
  value?: number;
  formula?: string;
}

export interface RulesetShortfallInfo {
  parentId: string;
  requiredAnnual: number;
  availableAnnual: number;
  shortfallAnnual: number;
  scalingFactor: number;
}

export interface RulesetContext {
  /** Local-only ISO-3166-2 region (e.g. AT-9, DE-BY, CH-ZH). Never stored in share payloads. */
  localRegion?: string;
}

export interface V2RulesetCalculationResult extends V2CalculationResult {
  currency: CurrencyCode;
  warnings: readonly RulesetWarning[];
  trace: readonly RulesetTraceStep[];
  shortfalls?: readonly RulesetShortfallInfo[];
}

/**
 * Pure V1 adapter contract (kept intact for backward compatibility).
 */
export interface RulesetAdapter {
  readonly modelId: RulesetModelId;
  readonly supportedCountries: readonly IsoCountry[] | '*';
  calculate(payload: V1ScenarioPayload): CalculationResult;
  warnings(payload: V1ScenarioPayload, context?: RulesetContext): readonly RulesetWarning[];
}

/**
 * Upgraded V2 adapter contract supporting multi-child, multi-parent,
 * direct-to-child, multi-spousal, currencies, warnings, trace, and shortfalls.
 */
export interface V2RulesetAdapter {
  readonly modelId: RulesetModelId;
  readonly supportedCountries: readonly IsoCountry[] | '*';
  readonly defaultCurrency: CurrencyCode;
  calculate(payload: V2ScenarioPayload, context?: RulesetContext): V2RulesetCalculationResult;
  warnings(payload: V2ScenarioPayload, context?: RulesetContext): readonly RulesetWarning[];
}

export const genericV1Adapter: RulesetAdapter = {
  modelId: 'generic_v1',
  supportedCountries: '*',
  calculate(payload: V1ScenarioPayload): CalculationResult {
    return calculateGenericV1(payload);
  },
  warnings(_payload: V1ScenarioPayload, context?: RulesetContext): readonly RulesetWarning[] {
    const out: RulesetWarning[] = [
      {
        code: 'generic_non_binding',
        severity: 'info',
        message: 'Non-binding generic proportional model (generic_v1).',
      },
    ];
    if (context?.localRegion && isValidRegionCode(context.localRegion)) {
      out.push({
        code: 'local_region_not_exported',
        severity: 'info',
        message: 'Local region is stored locally only and excluded from shared payloads.',
      });
    }
    return out;
  },
};

/**
 * Non-binding Austrian stub adapter placeholder (deprecated compatibility alias).
 * Contains no legal formulas; delegates math unchanged to `generic_v1`.
 */
export const atStubAdapter: RulesetAdapter = {
  modelId: 'at_stub',
  supportedCountries: ['AT'],
  calculate(payload: V1ScenarioPayload): CalculationResult {
    return calculateGenericV1(payload);
  },
  warnings(_payload: V1ScenarioPayload, context?: RulesetContext): readonly RulesetWarning[] {
    const out: RulesetWarning[] = [
      {
        code: 'at_stub_placeholder',
        severity: 'warning',
        message: 'Non-binding AT stub placeholder; no Austrian legal calculation rules are implemented yet.',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
      },
    ];
    if (context?.localRegion && isValidRegionCode(context.localRegion)) {
      out.push({
        code: 'local_region_not_exported',
        severity: 'info',
        message: 'Local region is stored locally only and excluded from shared payloads.',
      });
    }
    return out;
  },
};

const genericV2Wrapper: V2RulesetAdapter = {
  modelId: 'generic_v1',
  supportedCountries: '*',
  defaultCurrency: 'EUR',
  calculate(payload: V2ScenarioPayload, context?: RulesetContext): V2RulesetCalculationResult {
    const base = calculateScenarioV2(payload);
    const warnings: RulesetWarning[] = [];
    if (context?.localRegion && isValidRegionCode(context.localRegion)) {
      warnings.push({
        code: 'local_region_not_exported',
        severity: 'info',
        message: 'Local region is stored locally only and excluded from shared payloads.',
      });
    }
    return {
      ...base,
      currency:
        payload.currency ??
        (payload.child.c === 'CH' || payload.child.c === 'LI'
          ? 'CHF'
          : payload.child.c === 'GB'
            ? 'GBP'
            : payload.child.c === 'US'
              ? 'USD'
              : payload.child.c === 'CA'
                ? 'CAD'
                : payload.child.c === 'AU'
                  ? 'AUD'
                  : 'EUR'),
      warnings,
      trace: [],
    };
  },
  warnings(_payload: V2ScenarioPayload, context?: RulesetContext): readonly RulesetWarning[] {
    const out: RulesetWarning[] = [
      {
        code: 'generic_non_binding',
        severity: 'info',
        message: 'Non-binding generic proportional model (generic_v1).',
      },
    ];
    if (context?.localRegion && isValidRegionCode(context.localRegion)) {
      out.push({
        code: 'local_region_not_exported',
        severity: 'info',
        message: 'Local region is stored locally only and excluded from shared payloads.',
      });
    }
    return out;
  },
};

const atStubV2Wrapper: V2RulesetAdapter = {
  modelId: 'at_stub',
  supportedCountries: ['AT'],
  defaultCurrency: 'EUR',
  calculate(payload: V2ScenarioPayload, context?: RulesetContext): V2RulesetCalculationResult {
    const base = calculateScenarioV2(payload);
    const warnings: RulesetWarning[] = [
      {
        code: 'at_stub_placeholder',
        severity: 'warning',
        message: 'Non-binding AT stub placeholder; use at_v1 for Austrian calculation rules.',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
      },
    ];
    if (context?.localRegion && isValidRegionCode(context.localRegion)) {
      warnings.push({
        code: 'local_region_not_exported',
        severity: 'info',
        message: 'Local region is stored locally only and excluded from shared payloads.',
      });
    }
    return {
      ...base,
      currency:
        payload.currency ??
        (payload.child.c === 'CH' || payload.child.c === 'LI'
          ? 'CHF'
          : payload.child.c === 'GB'
            ? 'GBP'
            : payload.child.c === 'US'
              ? 'USD'
              : payload.child.c === 'CA'
                ? 'CAD'
                : payload.child.c === 'AU'
                  ? 'AUD'
                  : 'EUR'),
      warnings,
      trace: [],
    };
  },
  warnings(_payload: V2ScenarioPayload, context?: RulesetContext): readonly RulesetWarning[] {
    return atStubAdapter.warnings(
      {
        v: 1,
        modelId: 'generic_v1',
        year: 2026,
        child: { id: 'child_1', careShareA: 0.5 },
        parents: { a: { netAnnual: 0, pct: 0 }, b: { netAnnual: 0, pct: 0 } },
      },
      context,
    );
  },
};

export const RULESET_ADAPTERS: Readonly<Record<RulesetModelId, RulesetAdapter>> = {
  generic_v1: genericV1Adapter,
  at_stub: atStubAdapter,
  at_v1: {
    modelId: 'at_v1',
    supportedCountries: ['AT'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      atV1Adapter.warnings(
        {
          v: 2,
          modelId: 'at_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  de_v1: {
    modelId: 'de_v1',
    supportedCountries: ['DE'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      deV1Adapter.warnings(
        {
          v: 2,
          modelId: 'de_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  ch_v1: {
    modelId: 'ch_v1',
    supportedCountries: ['CH'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      chV1Adapter.warnings(
        {
          v: 2,
          modelId: 'ch_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  li_v1: {
    modelId: 'li_v1',
    supportedCountries: ['LI'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      liV1Adapter.warnings(
        {
          v: 2,
          modelId: 'li_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  lu_v1: {
    modelId: 'lu_v1',
    supportedCountries: ['LU'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      luV1Adapter.warnings(
        {
          v: 2,
          modelId: 'lu_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  be_v1: {
    modelId: 'be_v1',
    supportedCountries: ['BE'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      beV1Adapter.warnings(
        {
          v: 2,
          modelId: 'be_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  it_v1: {
    modelId: 'it_v1',
    supportedCountries: ['IT'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      itV1Adapter.warnings(
        {
          v: 2,
          modelId: 'it_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  fr_v1: {
    modelId: 'fr_v1',
    supportedCountries: ['FR'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      frV1Adapter.warnings(
        {
          v: 2,
          modelId: 'fr_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  nl_v1: {
    modelId: 'nl_v1',
    supportedCountries: ['NL'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      nlV1Adapter.warnings(
        {
          v: 2,
          modelId: 'nl_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  ie_v1: {
    modelId: 'ie_v1',
    supportedCountries: ['IE'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      ieV1Adapter.warnings(
        {
          v: 2,
          modelId: 'ie_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  mt_v1: {
    modelId: 'mt_v1',
    supportedCountries: ['MT'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      mtV1Adapter.warnings(
        {
          v: 2,
          modelId: 'mt_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  uk_v1: {
    modelId: 'uk_v1',
    supportedCountries: ['GB'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      ukV1Adapter.warnings(
        {
          v: 2,
          modelId: 'uk_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  us_v1: {
    modelId: 'us_v1',
    supportedCountries: ['US'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      usV1Adapter.warnings(
        {
          v: 2,
          modelId: 'us_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  ca_v1: {
    modelId: 'ca_v1',
    supportedCountries: ['CA'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      caV1Adapter.warnings(
        {
          v: 2,
          modelId: 'ca_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  au_v1: {
    modelId: 'au_v1',
    supportedCountries: ['AU'],
    calculate: (p) => calculateGenericV1(p),
    warnings: (_p, ctx) =>
      auV1Adapter.warnings(
        {
          v: 2,
          modelId: 'au_v1',
          year: _p.year,
          child: { ..._p.child },
          parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } },
        },
        ctx,
      ),
  },
  es_v1: { modelId: 'es_v1', supportedCountries: ['ES'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => esV1Adapter.warnings({ v: 2, modelId: 'es_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  nz_v1: { modelId: 'nz_v1', supportedCountries: ['NZ'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => nzV1Adapter.warnings({ v: 2, modelId: 'nz_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  dk_v1: { modelId: 'dk_v1', supportedCountries: ['DK'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => dkV1Adapter.warnings({ v: 2, modelId: 'dk_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  se_v1: { modelId: 'se_v1', supportedCountries: ['SE'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => seV1Adapter.warnings({ v: 2, modelId: 'se_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  no_v1: { modelId: 'no_v1', supportedCountries: ['NO'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => noV1Adapter.warnings({ v: 2, modelId: 'no_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  fi_v1: { modelId: 'fi_v1', supportedCountries: ['FI'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => fiV1Adapter.warnings({ v: 2, modelId: 'fi_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  is_v1: { modelId: 'is_v1', supportedCountries: ['IS'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => isV1Adapter.warnings({ v: 2, modelId: 'is_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  hr_v1: { modelId: 'hr_v1', supportedCountries: ['HR'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => hrV1Adapter.warnings({ v: 2, modelId: 'hr_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  ba_v1: { modelId: 'ba_v1', supportedCountries: ['BA'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => baV1Adapter.warnings({ v: 2, modelId: 'ba_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  rs_v1: { modelId: 'rs_v1', supportedCountries: ['RS'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => rsV1Adapter.warnings({ v: 2, modelId: 'rs_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  me_v1: { modelId: 'me_v1', supportedCountries: ['ME'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => meV1Adapter.warnings({ v: 2, modelId: 'me_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  si_v1: { modelId: 'si_v1', supportedCountries: ['SI'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => siV1Adapter.warnings({ v: 2, modelId: 'si_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  pl_v1: { modelId: 'pl_v1', supportedCountries: ['PL'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => plV1Adapter.warnings({ v: 2, modelId: 'pl_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  cz_v1: { modelId: 'cz_v1', supportedCountries: ['CZ'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => czV1Adapter.warnings({ v: 2, modelId: 'cz_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  sk_v1: { modelId: 'sk_v1', supportedCountries: ['SK'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => skV1Adapter.warnings({ v: 2, modelId: 'sk_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  hu_v1: { modelId: 'hu_v1', supportedCountries: ['HU'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => huV1Adapter.warnings({ v: 2, modelId: 'hu_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  pt_v1: { modelId: 'pt_v1', supportedCountries: ['PT'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => ptV1Adapter.warnings({ v: 2, modelId: 'pt_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  gr_v1: { modelId: 'gr_v1', supportedCountries: ['GR'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => grV1Adapter.warnings({ v: 2, modelId: 'gr_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  cy_v1: { modelId: 'cy_v1', supportedCountries: ['CY'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => cyV1Adapter.warnings({ v: 2, modelId: 'cy_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  ro_v1: { modelId: 'ro_v1', supportedCountries: ['RO'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => roV1Adapter.warnings({ v: 2, modelId: 'ro_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  bg_v1: { modelId: 'bg_v1', supportedCountries: ['BG'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => bgV1Adapter.warnings({ v: 2, modelId: 'bg_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  ee_v1: { modelId: 'ee_v1', supportedCountries: ['EE'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => eeV1Adapter.warnings({ v: 2, modelId: 'ee_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  lv_v1: { modelId: 'lv_v1', supportedCountries: ['LV'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => lvV1Adapter.warnings({ v: 2, modelId: 'lv_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
  lt_v1: { modelId: 'lt_v1', supportedCountries: ['LT'], calculate: (p) => calculateGenericV1(p), warnings: (_p, ctx) => ltV1Adapter.warnings({ v: 2, modelId: 'lt_v1', year: _p.year, child: { ..._p.child }, parents: { a: { ..._p.parents.a }, b: { ..._p.parents.b } } }, ctx) },
};

export const V2_RULESET_ADAPTERS: Readonly<Record<RulesetModelId, V2RulesetAdapter>> = {
  generic_v1: genericV2Wrapper,
  at_stub: atStubV2Wrapper,
  at_v1: atV1Adapter,
  de_v1: deV1Adapter,
  ch_v1: chV1Adapter,
  li_v1: liV1Adapter,
  lu_v1: luV1Adapter,
  be_v1: beV1Adapter,
  it_v1: itV1Adapter,
  fr_v1: frV1Adapter,
  nl_v1: nlV1Adapter,
  ie_v1: ieV1Adapter,
  mt_v1: mtV1Adapter,
  uk_v1: ukV1Adapter,
  us_v1: usV1Adapter,
  ca_v1: caV1Adapter,
  au_v1: auV1Adapter,
  es_v1: esV1Adapter,
  nz_v1: nzV1Adapter,
  dk_v1: dkV1Adapter,
  se_v1: seV1Adapter,
  no_v1: noV1Adapter,
  fi_v1: fiV1Adapter,
  is_v1: isV1Adapter,
  hr_v1: hrV1Adapter,
  ba_v1: baV1Adapter,
  rs_v1: rsV1Adapter,
  me_v1: meV1Adapter,
  si_v1: siV1Adapter,
  pl_v1: plV1Adapter,
  cz_v1: czV1Adapter,
  sk_v1: skV1Adapter,
  hu_v1: huV1Adapter,
  pt_v1: ptV1Adapter,
  gr_v1: grV1Adapter,
  cy_v1: cyV1Adapter,
  ro_v1: roV1Adapter,
  bg_v1: bgV1Adapter,
  ee_v1: eeV1Adapter,
  lv_v1: lvV1Adapter,
  lt_v1: ltV1Adapter,
};

export function getRulesetAdapter(modelId: string): RulesetAdapter | undefined {
  if (Object.prototype.hasOwnProperty.call(RULESET_ADAPTERS, modelId)) {
    return RULESET_ADAPTERS[modelId as RulesetModelId];
  }
  return undefined;
}

export function getV2RulesetAdapter(modelId: string): V2RulesetAdapter | undefined {
  if (Object.prototype.hasOwnProperty.call(V2_RULESET_ADAPTERS, modelId)) {
    return V2_RULESET_ADAPTERS[modelId as RulesetModelId];
  }
  return undefined;
}

export function listRulesetAdapters(): readonly RulesetAdapter[] {
  return Object.values(RULESET_ADAPTERS);
}

export function calculateScenarioWithAdapter(
  payload: V2ScenarioPayload,
  context?: RulesetContext,
): V2RulesetCalculationResult {
  const adapter = getV2RulesetAdapter(payload.modelId) ?? genericV2Wrapper;
  return adapter.calculate(payload, context);
}

registerV2RulesetAdapters(V2_RULESET_ADAPTERS);
