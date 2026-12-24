# ShareSketch V2 — Ruleset Adapter Specification

> Status: Draft specification (V1 `specs.md` and `generic_v1` calculation logic in `src/domain/engine.ts` remain unchanged).

## 1. Pure `RulesetAdapter` Interface (`src/domain/rulesetAdapter.ts`)

Jurisdiction-specific rulesets plug into ShareSketch through a pure, deterministic, side-effect-free adapter contract:

```ts
export type RulesetModelId = 'generic_v1' | 'at_stub';

export interface RulesetWarning {
  code: string;
  severity: 'info' | 'warning';
  message: string;
  originalTerm?: string;
}

export interface RulesetContext {
  localRegion?: string; // local-only ISO-3166-2, never exported in share payloads
}

export interface RulesetAdapter {
  readonly modelId: RulesetModelId;
  readonly supportedCountries: readonly IsoCountry[] | '*';
  calculate(payload: V1ScenarioPayload): CalculationResult;
  warnings(payload: V1ScenarioPayload, context?: RulesetContext): readonly RulesetWarning[];
}
```

### Design Invariants
- **`generic_v1` stays intact:** `genericV1Adapter` delegates directly to `calculateGenericV1` in `src/domain/engine.ts` without modifying its formula or `deltaA` flow direction.
- **Pure execution:** `calculate` and `warnings` must not mutate `payload`, read `localStorage`/`IndexedDB`, read `navigator.language`, or perform network I/O.
- **Registry lookup:** Adapters register in `RULESET_ADAPTERS` and resolve via `getRulesetAdapter(modelId)` / `listRulesetAdapters()`.
- **Model vs. UI separation:** Legal terminology (`originalTerm`) and disclaimers remain separated from UI strings (`src/i18n/legalCatalog.ts` vs. `src/i18n/uiCatalog.ts`).

## 2. Storage-Only Optional `region` Support

- Optional `region` codes follow ISO-3166-2 uppercase format (e.g., `AT-9`, `DE-BY`, `CH-ZH`), validated via `isValidRegionCode` and normalized via `normalizeRegionCode` in `src/domain/countryPeriods.ts`.
- `region` is persisted **exclusively** in local state and `IndexedDB` / in-memory fallback under `LocalScenarioRecord.localMeta.region` (`src/storage/scenarioStore.ts`).
- **Strict share exclusion:**
  - `region` and `lang` **MUST NEVER** appear in URL-hash (`#s=z.<base64url(deflate-raw(json))>`), QR-code, or JSON share exports.
  - Strict import validation (`validateV1ScenarioPayload`) rejects both `region` and `lang` with `unexpected_key`.
- Adapters that inspect regional context receive it solely at runtime via `RulesetContext.localRegion`.

## 3. Stub Adapter (`at_stub`) & `v: 2` Schema Migration Rules

### 3.1 `at_stub` Registration
- `modelId`: `'at_stub'`
- `supportedCountries`: `['AT']`
- `calculate(payload)`: Delegates unchanged to `calculateGenericV1(payload)` as a **non-binding placeholder** (no Austrian legal formulas, percentages, family allowances, Regelbedarf, or case-law rules in this phase).
- `warnings(payload, context)`:
  - Always emits `at_stub_placeholder` (`severity: 'warning'`, `originalTerm: 'Kindesunterhalt / Naturalunterhalt'`).
  - When a valid `context.localRegion` (e.g., `AT-9`) is supplied, emits `local_region_not_exported` (`severity: 'info'`) confirming the region remains local-only.

### 3.2 `v: 2` Schema Migration Rules
- **Current V1 parser posture:** Until V2 schema validation is formally enabled, `importScenarioJson` and `decodeShareHash` **MUST** strictly reject any payload with `v: 2` (returning `{ ok: false }` with `invalid_version` and never throwing).
- **Planned V2 forward migration (`migrateV1ToV2`, future phase):**
  1. Validate input strictly against V1 schema (`v === 1`, `modelId === 'generic_v1'`).
  2. Preserve pseudonymized IDs (`parent_a`, `parent_b`, `child_1`), `year`, `child.careShareA`, `parents`, and optional normalized `c`/`cp`.
  3. Upgrade `v: 1` → `v: 2` and keep `modelId: 'generic_v1'` unless explicitly switched by the user to an enabled adapter.
  4. Never copy `lang` or `region` into the shareable `v: 2` payload.
- **Wire format & limits preserved in V2:**
  - `#s=z.<base64url(deflate-raw(json))>`
  - Hard `2500`-character URL/QR budget (`MAX_SHARE_URL_LENGTH = 2500`), trimming `cp` first and falling back to JSON export if still over budget.
  - Strict allowlist key validation rejecting unknown or PII fields.

## 4. Test Scope

- `src/domain/__tests__/rulesetAdapter.test.ts`:
  - `genericV1Adapter` parity with `calculateGenericV1` (`supportedCountries === '*'`).
  - `atStubAdapter` registration, `['AT']` support, non-binding placeholder warning (`originalTerm`), non-mutation, and `local_region_not_exported` warning when `localRegion` is set.
  - Storage-only `region` (`AT-9`, `DE-BY`, `CH-ZH`) roundtrips in `scenarioStore` while staying excluded from JSON, URL-hash, and QR exports (along with `lang`).
- `src/codec/__tests__/shareCodec.test.ts`:
  - Default `2500`-char URL guard: `cp` truncation when full URL exceeds `2500` chars, and `too_long` + `fallbackToJson: true` (URL and QR) when still over `2500` chars.
  - Invalid `v: 2` import rejection for both raw JSON and compressed `#s=z....` share hashes without throwing.
