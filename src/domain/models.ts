import { calculateGenericV1 } from './engine';
import type { CalculationResult, ModelId, V1ScenarioPayload } from './types';

export type ModelCalculator = (payload: V1ScenarioPayload) => CalculationResult;

/**
 * Model adapter registry keyed by `modelId`.
 * V1 ships with `generic_v1` only; future jurisdiction-specific adapters can register here.
 */
export const MODEL_CALCULATORS: Readonly<Record<ModelId, ModelCalculator>> = {
  generic_v1: calculateGenericV1,
};

export function calculateScenario(payload: V1ScenarioPayload): CalculationResult {
  const calculator = MODEL_CALCULATORS[payload.modelId];
  if (!calculator) {
    throw new Error(`Unsupported modelId: ${String(payload.modelId)}`);
  }
  return calculator(payload);
}
