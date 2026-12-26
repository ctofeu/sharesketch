import { getManifestCurrencyForCountry } from './countryRegistry';
import type { ChildBenefitsSummary } from './childBenefits';
import { isValidRegionCode } from './countryPeriods';
import type {
  RulesetContext,
  RulesetWarning,
  V2RulesetAdapter,
  V2RulesetCalculationResult,
} from './rulesetAdapter';
import { calculateScenarioV2 } from './v2Engine';
import type { RulesetModelId, V2ScenarioPayload } from './v2Types';

type ChildBenefitsCalculatorFn = (
  payload: V2ScenarioPayload,
  baseResult: V2RulesetCalculationResult,
  context?: RulesetContext,
) => ChildBenefitsSummary;

function defaultCurrencyForPayload(payload: V2ScenarioPayload) {
  return (
    payload.currency ??
    getManifestCurrencyForCountry(payload.child.c) ??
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
              : payload.child.c === 'NZ'
                ? 'NZD'
                : payload.child.c === 'DK'
                  ? 'DKK'
                  : payload.child.c === 'SE'
                    ? 'SEK'
                    : payload.child.c === 'NO'
                      ? 'NOK'
                      : payload.child.c === 'IS'
                        ? 'ISK'
                        : payload.child.c === 'BA'
                          ? 'BAM'
                          : payload.child.c === 'RS'
                            ? 'RSD'
                            : 'EUR')
  );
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
      currency: defaultCurrencyForPayload(payload),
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
      currency: defaultCurrencyForPayload(payload),
      warnings,
      trace: [],
    };
  },
  warnings(_payload: V2ScenarioPayload, context?: RulesetContext): readonly RulesetWarning[] {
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

const loadedAdapters = new Map<RulesetModelId, V2RulesetAdapter>([
  ['generic_v1', genericV2Wrapper],
  ['at_stub', atStubV2Wrapper],
]);
const inFlightAdapters = new Map<RulesetModelId, Promise<V2RulesetAdapter>>();

let childBenefitsCalculator: ChildBenefitsCalculatorFn | null = null;
let childBenefitsInFlight: Promise<void> | null = null;

export function registerV2RulesetAdapters(
  adapters: Readonly<Record<RulesetModelId, V2RulesetAdapter>>,
): void {
  for (const [id, adapter] of Object.entries(adapters)) {
    loadedAdapters.set(id as RulesetModelId, adapter);
  }
}

export function getLoadedV2RulesetAdapter(modelId: RulesetModelId): V2RulesetAdapter | undefined {
  return loadedAdapters.get(modelId);
}

export function isV2RulesetLoaded(modelId: RulesetModelId): boolean {
  return loadedAdapters.has(modelId);
}

export function calculateWithLoadedAdapter(
  payload: V2ScenarioPayload,
  context?: RulesetContext,
): V2RulesetCalculationResult {
  const adapter = loadedAdapters.get(payload.modelId) ?? genericV2Wrapper;
  return adapter.calculate(payload, context);
}

async function importNationalAdapter(modelId: RulesetModelId): Promise<V2RulesetAdapter> {
  switch (modelId) {
    case 'generic_v1':
      return genericV2Wrapper;
    case 'at_stub':
      return atStubV2Wrapper;
    case 'at_v1':
      return (await import('./rulesets/atRuleset')).atV1Adapter;
    case 'de_v1':
      return (await import('./rulesets/deRuleset')).deV1Adapter;
    case 'ch_v1':
      return (await import('./rulesets/chRuleset')).chV1Adapter;
    case 'li_v1':
      return (await import('./rulesets/liRuleset')).liV1Adapter;
    case 'lu_v1':
      return (await import('./rulesets/luRuleset')).luV1Adapter;
    case 'be_v1':
      return (await import('./rulesets/beRuleset')).beV1Adapter;
    case 'it_v1':
      return (await import('./rulesets/itRuleset')).itV1Adapter;
    case 'fr_v1':
      return (await import('./rulesets/frRuleset')).frV1Adapter;
    case 'nl_v1':
      return (await import('./rulesets/nlRuleset')).nlV1Adapter;
    case 'ie_v1':
      return (await import('./rulesets/ieRuleset')).ieV1Adapter;
    case 'mt_v1':
      return (await import('./rulesets/mtRuleset')).mtV1Adapter;
    case 'uk_v1':
      return (await import('./rulesets/ukRuleset')).ukV1Adapter;
    case 'us_v1':
      return (await import('./rulesets/usRuleset')).usV1Adapter;
    case 'ca_v1':
      return (await import('./rulesets/caRuleset')).caV1Adapter;
    case 'au_v1':
      return (await import('./rulesets/auRuleset')).auV1Adapter;
    case 'es_v1':
      return (await import('./rulesets/esRuleset')).esV1Adapter;
    case 'nz_v1':
      return (await import('./rulesets/nzRuleset')).nzV1Adapter;
    case 'dk_v1':
      return (await import('./rulesets/dkRuleset')).dkV1Adapter;
    case 'se_v1':
      return (await import('./rulesets/seRuleset')).seV1Adapter;
    case 'no_v1':
      return (await import('./rulesets/noRuleset')).noV1Adapter;
    case 'fi_v1':
      return (await import('./rulesets/fiRuleset')).fiV1Adapter;
    case 'is_v1':
      return (await import('./rulesets/isRuleset')).isV1Adapter;
    case 'hr_v1':
      return (await import('./rulesets/hrRuleset')).hrV1Adapter;
    case 'ba_v1':
      return (await import('./rulesets/baRuleset')).baV1Adapter;
    case 'rs_v1':
      return (await import('./rulesets/rsRuleset')).rsV1Adapter;
    case 'me_v1':
      return (await import('./rulesets/meRuleset')).meV1Adapter;
    case 'si_v1':
      return (await import('./rulesets/siRuleset')).siV1Adapter;
    case 'pl_v1':
      return (await import('./rulesets/plRuleset')).plV1Adapter;
    case 'cz_v1':
      return (await import('./rulesets/czRuleset')).czV1Adapter;
    case 'sk_v1':
      return (await import('./rulesets/skRuleset')).skV1Adapter;
    case 'hu_v1':
      return (await import('./rulesets/huRuleset')).huV1Adapter;
    case 'pt_v1':
      return (await import('./rulesets/ptRuleset')).ptV1Adapter;
    case 'gr_v1':
      return (await import('./rulesets/grRuleset')).grV1Adapter;
    case 'cy_v1':
      return (await import('./rulesets/cyRuleset')).cyV1Adapter;
    case 'ro_v1':
      return (await import('./rulesets/roRuleset')).roV1Adapter;
    case 'bg_v1':
      return (await import('./rulesets/bgRuleset')).bgV1Adapter;
    case 'ee_v1':
      return (await import('./rulesets/eeRuleset')).eeV1Adapter;
    case 'lv_v1':
      return (await import('./rulesets/lvRuleset')).lvV1Adapter;
    case 'lt_v1':
      return (await import('./rulesets/ltRuleset')).ltV1Adapter;
  }
}

export function loadV2RulesetAdapter(modelId: RulesetModelId): Promise<V2RulesetAdapter> {
  const existing = loadedAdapters.get(modelId);
  if (existing) return Promise.resolve(existing);

  const inFlight = inFlightAdapters.get(modelId);
  if (inFlight) return inFlight;

  const promise = importNationalAdapter(modelId)
    .then((adapter) => {
      loadedAdapters.set(modelId, adapter);
      return adapter;
    })
    .finally(() => {
      inFlightAdapters.delete(modelId);
    });

  inFlightAdapters.set(modelId, promise);
  return promise;
}

export function registerChildBenefitsCalculator(fn: ChildBenefitsCalculatorFn): void {
  childBenefitsCalculator = fn;
}

export function isChildBenefitsLoaded(): boolean {
  return childBenefitsCalculator !== null;
}

export function loadChildBenefitsCalculator(): Promise<void> {
  if (childBenefitsCalculator !== null) return Promise.resolve();
  if (childBenefitsInFlight) return childBenefitsInFlight;

  childBenefitsInFlight = import('./childBenefits')
    .then((mod) => {
      childBenefitsCalculator = mod.computeChildBenefitsSummary;
    })
    .finally(() => {
      childBenefitsInFlight = null;
    });

  return childBenefitsInFlight;
}

export function computeLoadedChildBenefitsSummary(
  payload: V2ScenarioPayload,
  baseResult: V2RulesetCalculationResult,
  context?: RulesetContext,
): ChildBenefitsSummary {
  if (
    childBenefitsCalculator &&
    (payload.modelId !== 'generic_v1' || payload.childBenefitsPoolMode === true)
  ) {
    return childBenefitsCalculator(payload, baseResult, context);
  }
  return {
    country: 'AT',
    currency: baseResult.currency,
    items: [],
    totalBenefitsAnnual: 0,
    payoutTotalsByParty: {},
    poolEnabled: Boolean(payload.childBenefitsPoolMode),
    pool: null,
  };
}
