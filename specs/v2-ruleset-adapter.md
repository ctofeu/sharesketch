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

## 4. Multi-Party Transfers, Direct-to-Child Payout & Optional Spousal Support

To support payments directly to a child (e.g., adult child / own household) and optional spousal support without cluttering the V1 experience or mixing distinct legal claims, V2 separates the model along three independent axes.

### 4.1 Three-Axis Data & Calculation Model

```ts
export type PartyId = 'parent_a' | 'parent_b' | 'child_1'; // extensible to child_n
export type TransferCategory = 'child' | 'spousal';
export type ChildPayoutMode = 'between_parents' | 'direct_to_child';

export interface DirectedTransfer {
  from: 'parent_a' | 'parent_b';
  to: PartyId;
  category: TransferCategory;
  annualAmount: number; // >= 0
  monthlyAmount: number; // annualAmount / 12 (secondary reference only)
}

export interface SpousalSupportInput {
  enabled: boolean;
  /** Generic V2 sketch mode; national rules differ significantly. */
  mode: 'manual' | 'income_diff_pct';
  manualAnnual?: number; // used when mode === 'manual' (>= 0, signed/directed by payer)
  manualPayer?: 'parent_a' | 'parent_b';
  diffPct?: number; // used when mode === 'income_diff_pct' (0..100)
}
```

- **Axis 1 — Parties (`PartyId`):** Strictly pseudonymized (`parent_a`, `parent_b`, `child_1`; later extensible to `child_n`).
- **Axis 2 — Claim Category (`TransferCategory`):** `'child'` (child support) and `'spousal'` (spousal support) are calculated and reported strictly separately.
- **Axis 3 — Child Payout Mode (`ChildPayoutMode`):**
  - `'between_parents'` *(default, V1-equivalent)*: Single care-weighted compensation transfer `parent_a ↔ parent_b` (identical to `generic_v1`).
  - `'direct_to_child'` *(e.g., `ageBracket: "19+"`, own household, or direct child bank account)*: Both parents pay their respective contribution directly to `child_1` (`parent_a → child_1` and `parent_b → child_1`). The care-share split is inactive in this mode.

#### Two-Stage Pure Calculation Pipeline
1. **Stage 1 — Child Support (`category: 'child'`):**
   - Produces 0–1 transfer (`between_parents`) or 0–2 transfers (`direct_to_child`), plus per-parent child obligations.
2. **Stage 2 — Optional Spousal Support (`category: 'spousal'`):**
   - Runs **only** when explicitly enabled (`spousal.enabled === true`).
   - Receives Stage 1 child-support obligations as an immutable input so future country adapters can cleanly apply child-support priority / income-basis deductions before calculating spousal support.
   - Produces 0–1 transfer strictly between `parent_a` and `parent_b`.

### 4.2 Strict Netting Rules
- **Forbidden (cross-recipient):** Transfers addressed to `child_1` (`parent_a → child_1`, `parent_b → child_1`) **MUST NEVER** be netted against spousal support between `parent_a ↔ parent_b`. They are legally distinct recipients.
- **Allowed (informative summary only):** Only when *both* active `'child'` (`payoutMode: 'between_parents'`) and `'spousal'` transfers run between `parent_a ↔ parent_b` may the UI show a secondary, read-only net balance strip explicitly labeled as informative (*"Informative Gesamtsumme — rechtlich getrennte Ansprüche"* / *"Informative total — legally separate claims"*).

### 4.3 Low-Threshold Progressive UI Concept
The default screen stays as simple as V1; additional concepts appear strictly via opt-in:

1. **Default state (identical to V1):**
   - One flow card (`parent_a ⇄ parent_b`), care-share slider active, no `child_1` node, no spousal inputs visible.
2. **Opt-in 1 — Direct payment to `child_1`:**
   - Single toggle inside the child block (e.g., *"Zahlung direkt an child_1"* / *"Direct payment to child_1"*).
   - When enabled, hides/deactivates the care-share slider and switches the child flow card from the 2-node offset diagram to a 3-node converging diagram:
     ```text
     parent_a ──(amount A)──▶ [ child_1 ] ◀──(amount B)── parent_b
     ```
   - Each parent's annual amount sits directly on its own arrow (optional `÷ 12` secondary display applies consistently).
3. **Opt-in 2 — Spousal support (`Ehegattenunterhalt`, off by default):**
   - Collapsed optional section below the child inputs, with an explicit non-binding disclaimer noting that national rules differ sharply across AT/DE/CH.
   - When enabled, renders as a **separate second flow card** below the child flow card, with its own neutral visual accent and separate breakdown table — never merged into the child breakdown.
4. **Optional net balance line:**
   - Displayed beneath the two flow cards **only** when `payoutMode === 'between_parents'` AND spousal support is active. Hidden automatically when `payoutMode === 'direct_to_child'`.

### 4.4 Compact `v: 2` Payload Compatibility
- Omit default values to preserve the `2500`-char URL/QR budget:
  - Omit `child.payoutMode` when it equals `'between_parents'`.
  - Omit `spousal` entirely when disabled.
- Forward migration (`migrateV1ToV2`) maps V1 payloads unambiguously to `child.payoutMode = 'between_parents'` (omitted on wire) and no `spousal` block.
- Strict exclusion invariant remains unchanged: no `lang`, no `region`, and no real names in any `v: 2` share payload.

## 5. Test Scope

- `src/domain/__tests__/rulesetAdapter.test.ts`:
  - `genericV1Adapter` parity with `calculateGenericV1` (`supportedCountries === '*'`).
  - `atStubAdapter` registration, `['AT']` support, non-binding placeholder warning (`originalTerm`), non-mutation, and `local_region_not_exported` warning when `localRegion` is set.
  - Storage-only `region` (`AT-9`, `DE-BY`, `CH-ZH`) roundtrips in `scenarioStore` while staying excluded from JSON, URL-hash, and QR exports (along with `lang`).
- `src/codec/__tests__/shareCodec.test.ts`:
  - Default `2500`-char URL guard: `cp` truncation when full URL exceeds `2500` chars, and `too_long` + `fallbackToJson: true` (URL and QR) when still over `2500` chars.
  - Invalid `v: 2` import rejection for both raw JSON and compressed `#s=z....` share hashes without throwing.
- *Planned V2 tests (when Section 4 is implemented):*
  - `direct_to_child` emits up to two independent transfers (`parent_a → child_1`, `parent_b → child_1`) and ignores `careShareA`.
  - `spousal` stays strictly separated from `child`; cross-recipient netting with `child_1` is never emitted.
  - Default `payoutMode: 'between_parents'` and disabled `spousal` are omitted from serialized `v: 2` payloads.
