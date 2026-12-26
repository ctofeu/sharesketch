import type { CountryPeriod, IsoCountry } from './types';
import { canonicalizeV2Payload } from './v2Migration';
import type { RulesetModelId, V2ScenarioPayload } from './v2Types';

export type ExampleScenarioId = 'residenz' | 'wechselmodell' | 'patchwork';

export const EXAMPLE_SCENARIOS: readonly ExampleScenarioId[] = [
  'residenz',
  'wechselmodell',
  'patchwork',
];

function countryForModel(modelId: RulesetModelId): IsoCountry {
  switch (modelId) {
    case 'de_v1':
      return 'DE';
    case 'ch_v1':
      return 'CH';
    case 'li_v1':
      return 'LI';
    case 'lu_v1':
      return 'LU';
    case 'be_v1':
      return 'BE';
    case 'it_v1':
      return 'IT';
    case 'fr_v1':
      return 'FR';
    case 'nl_v1':
      return 'NL';
    case 'ie_v1':
      return 'IE';
    case 'mt_v1':
      return 'MT';
    case 'uk_v1':
      return 'GB';
    case 'us_v1':
      return 'US';
    case 'ca_v1':
      return 'CA';
    case 'au_v1':
      return 'AU';
    case 'es_v1':
      return 'ES';
    case 'nz_v1':
      return 'NZ';
    case 'dk_v1':
      return 'DK';
    case 'se_v1':
      return 'SE';
    case 'no_v1':
      return 'NO';
    case 'fi_v1':
      return 'FI';
    case 'is_v1':
      return 'IS';
    case 'hr_v1':
      return 'HR';
    case 'ba_v1':
      return 'BA';
    case 'rs_v1':
      return 'RS';
    case 'me_v1':
      return 'ME';
    case 'si_v1':
      return 'SI';
    case 'at_v1':
    case 'at_stub':
    case 'generic_v1':
    default:
      return 'AT';
  }
}

/**
 * Builds an opt-in anonymized example scenario for the active ruleset & year.
 * Never alters default startup or Reset values (those remain neutral 0 / 50-50).
 */
export function buildExampleScenario(
  id: ExampleScenarioId,
  activeModelId: RulesetModelId,
  year: number,
): { payload: V2ScenarioPayload; countryPeriods: CountryPeriod[] } {
  const safeYear = Math.max(1990, Math.min(2200, Math.round(year)));
  const country = countryForModel(activeModelId);
  const isGeneric = activeModelId === 'generic_v1' || activeModelId === 'at_stub';
  const countryPeriods: CountryPeriod[] = [[country]];

  if (id === 'residenz') {
    const payload = canonicalizeV2Payload({
      v: 2,
      modelId: activeModelId,
      year: safeYear,
      child: {
        id: 'child_1',
        birth: String(safeYear - 8),
        careShareA: 0.2,
        c: country,
      },
      parents: {
        a: { netAnnual: 54000, pct: isGeneric ? 18 : 0 },
        b: { netAnnual: 28000, pct: isGeneric ? 18 : 0 },
      },
    });
    return { payload, countryPeriods };
  }

  if (id === 'wechselmodell') {
    const payload = canonicalizeV2Payload({
      v: 2,
      modelId: activeModelId,
      year: safeYear,
      child: {
        id: 'child_1',
        birth: String(safeYear - 6),
        careShareA: 0.5,
        c: country,
      },
      children: [
        {
          id: 'child_2',
          birth: String(safeYear - 10),
          careShareA: 0.5,
          pctA: isGeneric ? 16 : 0,
          pctB: isGeneric ? 16 : 0,
          c: country,
        },
      ],
      parents: {
        a: { netAnnual: 60000, pct: isGeneric ? 18 : 0 },
        b: { netAnnual: 36000, pct: isGeneric ? 18 : 0 },
      },
    });
    return { payload, countryPeriods };
  }

  // patchwork: 3 parents (A+B share child_1 50/50, A+C share child_2 40/60) + 1 spousal claim A+B
  const payload = canonicalizeV2Payload({
    v: 2,
    modelId: activeModelId,
    year: safeYear,
    child: {
      id: 'child_1',
      birth: String(safeYear - 9),
      careShareA: 0.5,
      c: country,
    },
    children: [
      {
        id: 'child_2',
        birth: String(safeYear - 4),
        careShareA: 0.4,
        parentShares: { parent_a: 0.4, parent_c: 0.6 },
        ...(isGeneric ? { parentPcts: { parent_a: 16, parent_c: 16 } } : {}),
        c: country,
      },
    ],
    parents: {
      a: { netAnnual: 56000, pct: isGeneric ? 18 : 0 },
      b: { netAnnual: 32000, pct: isGeneric ? 18 : 0 },
    },
    extraParents: [
      {
        id: 'parent_c',
        netAnnual: 44000,
        pct: isGeneric ? 16 : 0,
      },
    ],
    spousal: {
      enabled: true,
      mode: 'manual',
      manualAnnual: 3600,
      manualPayer: 'parent_a',
    },
  });
  return { payload, countryPeriods };
}
