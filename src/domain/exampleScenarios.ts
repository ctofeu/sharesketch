import { getManifestByModelId } from './countryRegistry';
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
  return getManifestByModelId(modelId)?.country ?? 'AT';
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
  const isGeneric = activeModelId === 'generic_v1';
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
