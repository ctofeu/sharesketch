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
  return getManifestByModelId(modelId)?.ageTierThresholds ?? [];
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
    const isSingleParent = child.parentIds.length === 1;
    const activeThresholds = isSingleParent
      ? payload.modelId === 'at_v1' || payload.modelId === 'li_v1'
        ? [10]
        : []
      : thresholds;
    if (activeThresholds.length === 0) continue;

    const parsed = parseBirthDate(child.birth);
    const derived = deriveAgeInfoForYear(child.birth, payload.year);
    if (!parsed || !derived) continue;

    const currentAge = derived.ageAtYearStart;
    const nextAge = activeThresholds.find((t) => t > currentAge);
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
