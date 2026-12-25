# ShareSketch V2 — Ruleset Adapter Specification

> Status: Draft specification (V1 [SPECS.md](../SPECS.md) and `generic_v1` calculation logic in `src/domain/engine.ts` remain unchanged).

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

## 6. Shared Multi-Jurisdiction Architecture & Gap Analysis (AT / DE / CH)

Planning Austria ([v2-at-ruleset.md](./v2-at-ruleset.md)), Germany ([v2-de-ruleset.md](./v2-de-ruleset.md)), and Switzerland ([v2-ch-ruleset.md](./v2-ch-ruleset.md)) in parallel surfaces **7 shared gaps** between the current V2 prototype and real national rulesets. All 7 must be resolved cleanly in Step 5 before (or alongside) implementing individual adapters.

> Status: Planning specification only. [SPECS.md](../SPECS.md) and all `src/` runtime code remain unchanged in Step 4.

### 6.1 Upgraded `V2RulesetAdapter` Contract
The current `RulesetAdapter` operates on `V1ScenarioPayload -> CalculationResult`, which cannot represent multi-child, multi-parent, `direct_to_child`, `spousal`, currency, warnings, or calculation traces.

```ts
export type RulesetModelId = 'generic_v1' | 'at_stub' | 'at_v1' | 'de_v1' | 'ch_v1';
export type CurrencyCode = 'EUR' | 'CHF';

export interface RulesetTraceStep {
  code: string;
  label: string;
  value?: number;
  formula?: string;
}

export interface RulesetShortfallInfo {
  parentId: ParentPartyId;
  requiredAnnual: number;
  availableAnnual: number;
  shortfallAnnual: number; // Mangelfall (DE) / Manko (CH) / Belastungsgrenze (AT)
  scalingFactor: number; // 0..1 applied across equal-rank claims
}

export interface V2RulesetCalculationResult extends V2CalculationResult {
  currency: CurrencyCode;
  warnings: readonly RulesetWarning[];
  trace: readonly RulesetTraceStep[];
  shortfalls?: readonly RulesetShortfallInfo[];
}

export interface V2RulesetAdapter {
  readonly modelId: RulesetModelId;
  readonly supportedCountries: readonly IsoCountry[] | '*';
  readonly defaultCurrency: CurrencyCode;
  calculate(payload: V2ScenarioPayload, context?: RulesetContext): V2RulesetCalculationResult;
  warnings(payload: V2ScenarioPayload, context?: RulesetContext): readonly RulesetWarning[];
}
```

- `at_stub` stays registered as a deprecated compatibility alias so existing links/tests never break.
- `generic_v1` stays mathematically untouched (`src/domain/engine.ts`).
- `context.localRegion` (`AT-9`, `DE-BY`, `CH-ZH`, `CH-GE`, …) may be read **exclusively** for non-exported informational hints or cantonal/OLG reference lookups and must **never** be persisted into `#s=`, QR, or share JSON payloads.

### 6.2 Currency Support (`EUR` / `CHF`)
- Add optional `currency?: 'EUR' | 'CHF'` on `V2ScenarioPayload`.
- **Compact wire rule:** Omit `currency` when it equals the default derived from `modelId` / primary country (`ch_v1` or `CH` → `'CHF'`, otherwise `'EUR'`).
- UI formatting (`formatCurrency`) switches dynamically to `result.currency`.

### 6.3 Age Resolution & Mid-Year Transitions
The generic V1 `ageBracket` (`'0-2' | '3-9' | '10-18' | '19+'`) does not align with national age tiers:

| Jurisdiction | National Age Tiers | Notes |
| --- | --- | --- |
| **Generic V1** | `0-2`, `3-9`, `10-18`, `19+` | Too coarse for AT/DE/CH |
| **AT (`at_v1`)** | `0-5`, `6-9`, `10-14`, `15-19`, `20+` (Prozent: `0-5`: 16 %, `6-9`: 18 %, `10-14`: 20 %, `15+`: 22 %) | `10-18` spans two tiers! |
| **DE (`de_v1`)** | `0-5`, `6-11`, `12-17`, `18+` | `3-9` & `10-18` span two tiers! |
| **CH (`ch_v1`)** | Grundbetrag: `0-9`, `10+`; Schulstufen: `0-4`, `5-11`, `12-15`, `16+`; FamZG: `0-15`, `16-25` | Needs birth month for Schulstufe / Ausbildung |

**Shared resolution rule:**
1. **`child.birth` (`YYYY`, `YYYY-MM`, `YYYY-MM-DD`) is primary** whenever present.
2. When `child.birth` includes a month `m > 1` and crosses a national tier boundary in `payload.year`, adapters compute exact month-weighted annual amounts: `((m - 1) / 12) * tierBefore + ((13 - m) / 12) * tierAfter` and emit `age_tier_mid_year_transition` (`severity: 'info'`).
3. **Fallback when only `ageBracket` is given:** Deterministic midpoint/conservative mapping defined in each country spec, always emitting `age_bracket_coarse_mapping` (`severity: 'warning'`) when the V1 bracket spans multiple national tiers.

### 6.4 Compact Shared Optional Inputs (`V2ScenarioPayload`)
To keep the `2500`-char URL/QR budget intact, every field below is optional, strictly allowlisted, and **omitted on wire when unset or at default**:

| Scope | Field | Type | Used By | Purpose |
| --- | --- | --- | --- | --- |
| Child (`child` & `children[]`) | `ownIncomeAnnual` | `number >= 0` | AT, DE, CH | Apprentice pay / student income reducing demand |
| Child (`child` & `children[]`) | `childcareCostAnnual` | `number >= 0` | DE, CH (opt. AT) | Kita / Hort / Mehrbedarf / Fremdbetreuung |
| Child (`child` & `children[]`) | `benefitRecipient` | `ParentPartyId \| 'split' \| 'child'` | DE, CH (info AT) | Who receives `Kindergeld` / `Familienzulagen` / `Familienbeihilfe` |
| Parent (`parents.a/b` & `extraParents[]`) | `employmentStatus` | `'employed' \| 'not_employed'` | DE (info CH) | Selects DE `Selbstbehalt` (1,450 vs. 1,200 €/mo) |
| Parent (`parents.a/b` & `extraParents[]`) | `livingCostAnnual` | `number >= 0` | CH (info AT/DE) | Actual housing/health-insurance costs for CH Existenzminimum |
| Parent (`parents.a/b` & `extraParents[]`) | `otherChildObligations` | `number >= 0` | AT, DE, CH | External children not modeled as tabs in this scenario |

- Strict privacy invariant unchanged: **never** add `lang`, `region`, `label`, real names, tax IDs, or bank details to any share payload.

### 6.5 Versioned Annual Reference Tables
Place pure, static TypeScript data modules under `src/domain/rulesets/tables/`:
- `atTables.ts` (2025, 2026: `Regelbedarf`, `Familienbeihilfe` / `Kinderabsetzbetrag` info rates)
- `deTables.ts` (2025, 2026: 15-group Düsseldorfer Tabelle, `Bedarfskontrollbetrag`, `Kindergeld`, `Selbstbehalt`)
- `chTables.ts` (2025, 2026: `Grundbeträge`, federal FamZG minimums, selected cantonal overrides e.g. `CH-ZH`, `CH-GE`)

**Year fallback rule:** If `payload.year` has no table entry, use the nearest/latest available table year and emit `table_year_fallback` (`severity: 'warning'`).

### 6.6 Patchwork vs. 3+ Co-Parenting Contract
- **Patchwork (2 participating parents per child across multiple children):** Supported natively by AT, DE, and CH. Each parent's competing-obligation count (`AT` Konkurrenzabzüge, `DE` Berechtigtenanzahl / Höher- & Herabstufung, `CH` Existenzminimum / Überschussköpfe) derives automatically from all children where that parent participates, plus optional `otherChildObligations`. Pairwise separation (`A↔B`, `A↔C`, `B↔C`) stays strictly preserved.
- **Multiple spousal support claims (`extraSpousals?: SpousalSupportInput[]`, up to `MAX_SPOUSALS = 6`):** Each claim represents a distinct 2-parent pair (e.g., `A ↔ B` and `A ↔ C` in patchwork). Step 5 AT/DE/CH adapters must count all active spousal claims where parent `p` participates and keep pairwise net summaries strictly separated.
- **3+ Co-Parenting (`child.parentIds.length >= 3`):** National laws do not define standardized 3-parent tables. For any child with 3+ participating parents, national adapters emit `multi_parent_national_fallback` (`severity: 'warning'`) and fall back cleanly to proportional `generic_v1` multi-parent settlement for that specific child while still computing standard national results for any 2-parent sibling tabs.

### 6.7 Progressive UI Model Selector & Warnings Panel
- Add a clean model selector in the header/inputs (`generic_v1` default, `at_v1`, `de_v1`, `ch_v1`).
- Show only the optional fields relevant to the active model (e.g., `employmentStatus` for DE, `livingCostAnnual` for CH, `ownIncomeAnnual` / `childcareCostAnnual` / `benefitRecipient` where applicable).
- Render `warnings` and optional `shortfalls` clearly in `ResultPanel` alongside the non-binding legal disclaimer (`src/i18n/legalCatalog.ts`) preserving `originalTerm`.
- Keep V1 backward compatibility intact (`toV1IfCompatible` already excludes non-`generic_v1` models).
