import { isValidRegionCode } from './countryPeriods';
import { calculateGenericV1 } from './engine';
import type { CalculationResult, IsoCountry, V1ScenarioPayload } from './types';

export type RulesetModelId = 'generic_v1' | 'at_stub';

export interface RulesetWarning {
  code: string;
  severity: 'info' | 'warning';
  message: string;
  originalTerm?: string;
}

export interface RulesetContext {
  /** Local-only ISO-3166-2 region (e.g. AT-9, DE-BY, CH-ZH). Never stored in share payloads. */
  localRegion?: string;
}

/**
 * Pure adapter contract for calculation rulesets (see `specs/v2-ruleset-adapter.md`).
 * Implementations must be deterministic, side-effect-free, and must not mutate inputs.
 */
export interface RulesetAdapter {
  readonly modelId: RulesetModelId;
  readonly supportedCountries: readonly IsoCountry[] | '*';
  calculate(payload: V1ScenarioPayload): CalculationResult;
  warnings(payload: V1ScenarioPayload, context?: RulesetContext): readonly RulesetWarning[];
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
 * Non-binding Austrian stub adapter placeholder.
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

export const RULESET_ADAPTERS: Readonly<Record<RulesetModelId, RulesetAdapter>> = {
  generic_v1: genericV1Adapter,
  at_stub: atStubAdapter,
};

export function getRulesetAdapter(modelId: string): RulesetAdapter | undefined {
  if (Object.prototype.hasOwnProperty.call(RULESET_ADAPTERS, modelId)) {
    return RULESET_ADAPTERS[modelId as RulesetModelId];
  }
  return undefined;
}

export function listRulesetAdapters(): readonly RulesetAdapter[] {
  return Object.values(RULESET_ADAPTERS);
}
