import { getManifestCurrencyForCountry } from './countryRegistry';
import { isValidRegionCode } from './countryPeriods';
import { registerV2RulesetAdapters } from './rulesetRegistry';
import { calculateWithSingleParentSupport } from './singleParentChildren';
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
import type { IsoCountry } from './types';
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
      currency: payload.currency ?? getManifestCurrencyForCountry(payload.child.c) ?? 'EUR',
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

export const V2_RULESET_ADAPTERS: Readonly<Record<RulesetModelId, V2RulesetAdapter>> = {
  generic_v1: genericV2Wrapper,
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

export function getV2RulesetAdapter(modelId: string): V2RulesetAdapter | undefined {
  if (Object.prototype.hasOwnProperty.call(V2_RULESET_ADAPTERS, modelId)) {
    return V2_RULESET_ADAPTERS[modelId as RulesetModelId];
  }
  return undefined;
}

export function listV2RulesetAdapters(): readonly V2RulesetAdapter[] {
  return Object.values(V2_RULESET_ADAPTERS);
}

export function calculateScenarioWithAdapter(
  payload: V2ScenarioPayload,
  context?: RulesetContext,
): V2RulesetCalculationResult {
  const adapter = getV2RulesetAdapter(payload.modelId) ?? genericV2Wrapper;
  return calculateWithSingleParentSupport(payload, context, (p, ctx) => adapter.calculate(p, ctx));
}

registerV2RulesetAdapters(V2_RULESET_ADAPTERS);
