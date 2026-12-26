import { deriveAgeInfoForYear, parseBirthDate } from './birthDate';
import { getManifestByModelId } from './countryRegistry';
import { getAllV2Children, type RulesetModelId, type V2ScenarioPayload } from './v2Types';

export interface NextAgeTransition {
  childId: string;
  currentAgeAtYearStart: number;
  nextAge: number;
  transitionYear: number;
  transitionMonth?: number;
  isCurrentYear: boolean;
}

/**
 * Returns the statutory / orientation age-tier transition ages for a given ruleset model.
 * Returns `[]` for neutral `generic_v1` and models without explicit age-tier steps.
 */
export function getAgeTierThresholds(modelId: RulesetModelId): readonly number[] {
  switch (modelId) {
    case 'at_v1':
    case 'at_stub':
    case 'li_v1':
      return [6, 10, 15, 18];
    case 'de_v1':
    case 'ch_v1':
    case 'lu_v1':
    case 'nl_v1':
    case 'us_v1':
      return [6, 12, 18];
    case 'se_v1':
    case 'fi_v1':
    case 'hr_v1':
      return [7, 13, 18];
    case 'no_v1':
      return [6, 11, 15, 18];
    case 'dk_v1':
      return [3, 7, 15, 18];
    case 'au_v1':
    case 'nz_v1':
      return [13, 18];
    case 'ca_v1':
      return [6, 18];
    case 'si_v1':
      return [6, 15, 18];
    default:
      return getManifestByModelId(modelId)?.ageTierThresholds ?? [];
  }
}

/**
 * Computes the next upcoming age-tier transition for each child that has a valid birth date.
 */
export function computeNextAgeTransitions(
  payload: V2ScenarioPayload,
): readonly NextAgeTransition[] {
  const thresholds = getAgeTierThresholds(payload.modelId);
  if (thresholds.length === 0) return [];

  const out: NextAgeTransition[] = [];
  for (const child of getAllV2Children(payload)) {
    if (!child.birth) continue;
    const parsed = parseBirthDate(child.birth);
    const derived = deriveAgeInfoForYear(child.birth, payload.year);
    if (!parsed || !derived) continue;

    const currentAge = derived.ageAtYearStart;
    const nextAge = thresholds.find((t) => t > currentAge);
    if (nextAge === undefined) continue;

    const transitionYear = parsed.year + nextAge;
    if (transitionYear < payload.year) continue;

    out.push({
      childId: child.id,
      currentAgeAtYearStart: currentAge,
      nextAge,
      transitionYear,
      ...(parsed.month !== undefined ? { transitionMonth: parsed.month } : {}),
      isCurrentYear: transitionYear === payload.year,
    });
  }
  return out;
}
