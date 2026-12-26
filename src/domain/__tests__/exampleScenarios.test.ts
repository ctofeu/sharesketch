import { describe, expect, it } from 'vitest';
import { buildExampleScenario, EXAMPLE_SCENARIOS } from '../exampleScenarios';
import { calculateScenarioWithAdapter } from '../rulesetAdapter';
import { validateV2ScenarioPayload } from '../v2Migration';
import { createDefaultV2Scenario, type RulesetModelId } from '../v2Types';

describe('opt-in exampleScenarios', () => {
  it('keeps default startup scenario strictly neutral', () => {
    const def = createDefaultV2Scenario();
    expect(def.parents.a.netAnnual).toBe(0);
    expect(def.parents.b.netAnnual).toBe(0);
    expect(def.parents.a.pct).toBe(0);
    expect(def.parents.b.pct).toBe(0);
    expect(def.child.careShareA).toBe(0.5);
  });

  it('builds valid, PII-free, calculable payloads across generic, AT, CH, CA, and AU', () => {
    const models: readonly RulesetModelId[] = ['generic_v1', 'at_v1', 'ch_v1', 'ca_v1', 'au_v1'];

    for (const modelId of models) {
      for (const id of EXAMPLE_SCENARIOS) {
        const { payload, countryPeriods } = buildExampleScenario(id, modelId, 2026);
        const validation = validateV2ScenarioPayload(payload);
        expect(validation.ok).toBe(true);
        expect(countryPeriods.length).toBeGreaterThan(0);

        const res = calculateScenarioWithAdapter(payload);
        expect(Number.isFinite(res.childSupport.totalDemand)).toBe(true);
        expect(payload.modelId).toBe(modelId);
        expect('lang' in payload).toBe(false);
        expect('region' in payload).toBe(false);
      }
    }
  });
});
