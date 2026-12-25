# ShareSketch V2 — Private Per-Parent Gross-to-Net Calculator Specification

> Status: Draft planning specification (Step 1). No runtime implementation yet; implementation follows in Step 2 after user review.
> Non-binding disclaimer: **Szenario-Entwurf (unverbindlich) — Orientierungswert, kein Steuer- oder Rechtsrat, ersetzt keinen Steuerbescheid und keine offizielle Lohn-/Einkommensteuerberechnung.**

## 1. Purpose, Non-Binding Disclaimer & Strict Privacy Boundary

The optional, opt-in per-parent **Brutto-Netto-Rechner** (`Brutto→Netto`) lets each parent derive and inspect their own net income in a dedicated private view without cluttering the main ShareSketch calculator.

- **Optional & non-intrusive:** Disabled/hidden until a user explicitly clicks `Brutto→Netto` next to a parent's `Jahresnetto` input.
- **Dual-net clarity:** Separates actual take-home **Kontonetto** (`actualNetAnnual`) from maintenance-relevant net **Unterhaltsrelevantes Jahresnetto** (`maintenanceNetAnnual`), allowing a 1-click transfer of the maintenance-relevant value into the parent's `netAnnual`.
- **Non-binding disclaimer:** Shown prominently in the private view: *„Szenario-Entwurf (unverbindlich) — Orientierungswert, kein Steuer- oder Rechtsrat, ersetzt keinen Steuerbescheid und keine offizielle Lohn-/Einkommensteuerberechnung.“*

### 1.1 Strict Local-Only & Share-Exclusion Invariants

- **Dedicated private export/import JSON envelope:**
  ```json
  {
    "kind": "sharesketch_gross_net_private",
    "v": 1,
    "localOnly": true,
    "input": { ... }
  }
  ```
- **Never exported in shared artifacts:**
  - Private gross-to-net inputs, breakdowns, and tax reliefs **MUST NEVER** appear in `#s=z.<base64url(deflate-raw(json))>` URL hashes, QR codes, Share JSON exports, or standard `Store Backup (JSON)`.
- **Strict rejection by share importers:**
  - `validateV1ScenarioPayload`, `validateV2ScenarioPayload`, and `parsePartialScenarioJson` **MUST** reject any payload with `kind === "sharesketch_gross_net_private"` with a clear localized error explaining that the file is a private parent gross-to-net export, not a shared scenario.
- **No PII fields permitted:**
  - The schema forbids real names, tax IDs, social-security numbers, IBANs, addresses, or employer names.
  - Private records are keyed strictly by pseudonymized `(slotId, parentId)` pairs (e.g. `slot_1::parent_a`).
- **Local storage (`IndexedDB` + in-memory fallback):**
  - Upgrade IndexedDB `sharesketch_v1` cleanly from `DB_VERSION = 1` to `DB_VERSION = 2` by adding object store `gross_net_private` keyed by `${slotId}::${parentId}` (with an in-memory fallback matching `ScenarioStore`).
  - `store.clear()` (**„Alle lokalen Daten löschen“**) **MUST** wipe both `scenarios` and `gross_net_private`.
  - Deleting a scenario slot **MUST** remove all `gross_net_private` records belonging to that `slotId`.
  - Removing or renumbering a parent **MUST** delete the removed parent's record and remap surviving `${slotId}::${parentId}` keys accordingly.

## 2. Context Auto-Derivation from Active Scenario

The active scenario passes a read-only `GrossNetScenarioContext` into the pure engine and UI:

```ts
export type GrossNetCountry = 'AT' | 'DE' | 'CH';

export interface GrossNetScenarioContext {
  slotId: string;
  parentId: string;
  country: GrossNetCountry;
  year: number;
  currency: 'EUR' | 'CHF';
  localRegion?: string; // local-only ISO-3166-2, never exported in share payloads
  childrenUnder18Count: number;
  children18PlusCount: number;
  isPrimaryCarerAnyChild: boolean;
  isCashPayerAnyChild: boolean;
}
```

- **`country`:** Derived from active `modelId`:
  - `at_v1` → `'AT'`
  - `de_v1` → `'DE'`
  - `ch_v1` → `'CH'`
  - `generic_v1` / `at_stub` → `payload.c ?? 'AT'`
  - Remain selectable/overridable inside the private view without mutating the shared scenario.
- **`year`:** From `payload.year`. Uses versioned `2025` / `2026` tables; years outside supported tables fall back to the nearest year and emit `table_year_fallback` (`severity: 'info'`).
- **`localRegion`:** Optional ISO-3166-2 code from `localMeta.region`, used strictly locally for:
  - `DE-SN`: Saxony `PV` employee share (`2.30 %` instead of `1.80 %`).
  - `DE-BY` / `DE-BW`: `8 %` church tax rate default hint (other DE states `9 %`).
  - `CH-ZH` / `CH-GE`: cantonal effective tax-rate orientation curve.
- **`currency`:** `'CHF'` when `country === 'CH'`, `'EUR'` for `'AT'` and `'DE'`.
- **Scenario-derived suggestions (non-binding defaults, user-adjustable):**
  - `childrenUnder18Count` & `children18PlusCount`: prefill child tax relief counters (e.g. AT `Familienbonus Plus`, DE `PV` child count, CH child deduction hint).
  - `isPrimaryCarerAnyChild`: suggests AT `AEAB` (`singleParentCredit`) or DE `Steuerklasse II`.
  - `isCashPayerAnyChild`: suggests AT `Unterhaltsabsetzbetrag` count and `Familienbonus Plus` 50 % split.

## 3. Pure Domain Data Model (`src/domain/grossNet/types.ts` & `engine.ts`)

All calculation logic is pure, deterministic, side-effect-free, and does not access storage, DOM, or network APIs.

### 3.1 Input Types (Position-Based Model)

```ts
export type GrossNetPositionKind =
  | 'employed'
  | 'self_employed'
  | 'childcare_benefit'
  | 'unemployment_benefit'
  | 'other_taxable'
  | 'other_net';

export type GrossNetAmountBasis = 'gross' | 'net';

export const MAX_GROSS_NET_POSITIONS = 12;

export interface GrossNetPosition {
  id: string;         // pseudonymized: pos_1 .. pos_12 (no free-text PII)
  kind: GrossNetPositionKind;
  basis: GrossNetAmountBasis;
  amount: number;     // per-payment / per-unit amount >= 0
  multiplier: number; // flexible: e.g. 14, 12, 13, 6, 4.5, 1 (0..36)
}

export interface AtGrossNetReliefs {
  familienbonusMode: 'none' | 'half' | 'full';
  childrenUnder18: number;
  children18Plus: number;
  unterhaltsabsetzbetragChildren: number;
  singleParentCredit: boolean; // AEAB / AVAB
  pendlerpauschaleAnnual: number;
  pendlereuroAnnual: number;
  grundfreibetragEnabled: boolean; // default true for self-employed
  customSvAnnual?: number;
}

export interface DeGrossNetReliefs {
  taxClass: 'I' | 'II' | 'III' | 'IV' | 'V';
  singleParentChildren: number;
  churchTaxRate: 0 | 8 | 9;
  kvZusatzbeitragPct: number;
  pvChildrenCount: number;
  workExpensesMode: 'pauschale_5pct' | 'custom' | 'none';
  customWorkExpensesAnnual?: number;
  selfEmployedVorsorgeAnnual: number;
}

export interface ChGrossNetReliefs {
  ageBand: 'under_25' | '25_34' | '35_44' | '45_54' | '55_65';
  effectiveTaxRatePct?: number; // overrides cantonal/federal estimate
  pillar3aAnnual: number;
  childTaxDeductionChildren: number;
  customBvgAnnual?: number;
}

export interface GrossNetInput {
  country: GrossNetCountry;
  year: number;
  positions: GrossNetPosition[]; // 1..12 flexible income positions
  at?: AtGrossNetReliefs;
  de?: DeGrossNetReliefs;
  ch?: ChGrossNetReliefs;
  extraTaxDeductibleAnnual: number;
  extraTaxCreditAnnual: number;
  customMaintenanceAdjustmentAnnual: number; // signed +/- (e.g. eligible debt, in-kind benefit, side income)
}
```

### 3.2 Dual Output & Per-Position Attribution (`GrossNetResult`)

```ts
export interface GrossNetPositionResult {
  id: string;
  kind: GrossNetPositionKind;
  basis: GrossNetAmountBasis;
  amount: number;
  multiplier: number;
  rawAnnual: number;
  socialSecurityAnnual: number;
  taxAnnual: number;
  netContributionAnnual: number;
  netContributionMonthly: number;
  sharePct: number; // 0..100 share of total net from positions
}

export interface GrossNetResult {
  country: GrossNetCountry;
  tableYear: number;
  currency: 'EUR' | 'CHF';
  grossTotalAnnual: number;
  socialSecurityAnnual: number;
  taxableBaseAnnual: number;
  incomeTaxAnnual: number;
  taxCreditsAppliedAnnual: number;
  actualNetAnnual: number;        // Kontonetto (incl. tax credits/reliefs)
  actualNetMonthly: number;       // actualNetAnnual / 12
  maintenanceAdjustmentDeltaAnnual: number;
  maintenanceNetAnnual: number;   // Unterhaltsrelevantes Jahresnetto
  maintenanceNetMonthly: number;  // maintenanceNetAnnual / 12
  positionResults: readonly GrossNetPositionResult[];
  warnings: readonly RulesetWarning[];
}
```

#### Kontonetto vs. Unterhaltsrelevantes Jahresnetto Rules
- **AT:**
  - `actualNetAnnual` **includes** `Familienbonus Plus` and `Unterhaltsabsetzbetrag` tax credits and prorates 13./14. Gehalt over the year.
  - `maintenanceNetAnnual` **excludes** maintenance-neutral `Familienbonus Plus` (per settled OGH case law) and `Unterhaltsabsetzbetrag`, while keeping 13./14. Gehalt included (averaged over 12 months), plus `customMaintenanceAdjustmentAnnual`.
- **DE:**
  - `actualNetAnnual` reflects take-home income after SV, income tax (`§ 32a EStG`), Solidaritätszuschlag, and optional church tax.
  - `maintenanceNetAnnual` deducts `berufsbedingte Aufwendungen` when `workExpensesMode !== 'none'` (default `'pauschale_5pct'`: `5 %` of employed net, clamped between `50 €/mo` (`600 €/yr`) and `150 €/mo` (`1,800 €/yr`), or `customWorkExpensesAnnual`), plus `customMaintenanceAdjustmentAnnual`.
- **CH:**
  - `actualNetAnnual` reflects net after mandatory social deductions (`AHV/IV/EO`, `ALV`, `BVG`) and estimated/overridden income tax.
  - `maintenanceNetAnnual` equals `actualNetAnnual + customMaintenanceAdjustmentAnnual` (since maintenance-specific deductions such as living/mobility needs are handled separately in `ch_v1`'s two-stage *Existenzminimum* calculation).

### 3.3 Self-Employed Profit Resolution
- `'direct'`: `Math.max(0, selfEmployedProfitAnnual)`
- `'revenue_minus_expenses'`: `Math.max(0, (selfEmployedRevenueAnnual ?? 0) - (selfEmployedExpensesAnnual ?? 0))`
- `'three_year_avg'`: arithmetic mean of `selfEmployedProfitYears` (clamped `>= 0`), emitting `self_employed_three_year_avg` (`severity: 'info'`).

## 4. Versioned 2025 & 2026 Reference Parameter Tables

If `input.year` is outside `{2025, 2026}`, fall back to the nearest supported year and emit `table_year_fallback` (`severity: 'info'`).

### 4.1 Austria (`at_gross_net_tables`)

#### EStG Progressive Tariff Brackets (EUR / Year)

| Tax Rate | 2025 Upper Bound | 2026 Upper Bound |
| :---: | :---: | :---: |
| **0 %** | `13,308 €` | `13,539 €` |
| **20 %** | `21,617 €` | `21,992 €` |
| **30 %** | `35,836 €` | `36,458 €` |
| **40 %** | `69,166 €` | `70,365 €` |
| **48 %** | `103,072 €` | `104,859 €` |
| **50 %** | `1,000,000 €` | `1,000,000 €` |
| **55 %** | `> 1,000,000 €` | `> 1,000,000 €` |

#### Social Security, Sonderzahlungen & Reliefs

| Parameter | 2025 | 2026 |
| --- | :---: | :---: |
| ASVG employee SV rate (ongoing 12×) | ~`18.07 %` | ~`18.07 %` |
| ASVG employee SV rate (13./14. Sonderzahlung) | ~`17.07 %` | ~`17.07 %` |
| HBGL monthly / annual (14×) | `6,450 €` / `90,300 €` | `6,930 €` / `97,020 €` |
| Geringfügigkeitsgrenze monthly | `551.10 €` | `551.10 €` |
| 13./14. Gehalt Freibetrag (0 %) | `620 €` | `620 €` |
| 13./14. Gehalt flat tax rate (within Jahressechstel) | `6 %` | `6 %` |
| 13./14. Gehalt Freigrenze (Bagatellgrenze) | `2,570 €` | `2,615 €` |
| SVS self-employed PV / KV / Selbständigenvorsorge | `18.50 %` / `6.80 %` / `1.53 %` (`26.83 %`) | `18.50 %` / `6.80 %` / `1.53 %` (`26.83 %`) |
| SVS annual HBGL cap | `90,300 €` | `97,020 €` |
| SVS UV fixed contribution | `12.95 €/mo` (`155.40 €/yr`) | `12.95 €/mo` (`155.40 €/yr`) |
| Grundfreibetrag (§ 10 EStG) | `15 %` up to `33,000 €` profit (max `4,950 €`) | `15 %` up to `33,000 €` profit (max `4,950 €`) |
| Verkehrsabsetzbetrag (VAB) | `487 € / yr` | `496 € / yr` |
| AVAB / AEAB (1 / 2 / +each extra child) | `601 €` / `813 €` / `+268 €` | `612 €` / `828 €` / `+273 €` |
| Familienbonus Plus (`< 18` / `18+`) | `2,000.16 €` / `700.08 €` | `2,000.16 €` / `700.08 €` |
| Unterhaltsabsetzbetrag (1st / 2nd / 3rd+ child) | `38 €` / `56 €` / `75 € / mo` | `38 €` / `56 €` / `75 € / mo` |

*Notes:*
- When `mode === 'combined'`, `customSvAnnual` lets users align ASVG+SVS interactions with the `Differenzvorschreibung` notice capped at the annual HBGL.
- `Familienbonus Plus` and `Unterhaltsabsetzbetrag` are excluded from `maintenanceNetAnnual` (OGH maintenance neutrality).
- `Pendlerpauschale` reduces taxable income; `Pendlereuro` reduces income tax directly.

### 4.2 Germany (`de_gross_net_tables`)

#### § 32a EStG Income Tax Formulas (`x = floor(zvE)`)

**2025:**
- `x <= 12,096`: `0`
- `12,097 <= x <= 17,443`: `y = (x - 12,096) / 10,000` → `(932.30 * y + 1,400) * y`
- `17,444 <= x <= 68,480`: `z = (x - 17,443) / 10,000` → `(176.64 * z + 2,397) * z + 1,015.13`
- `68,481 <= x <= 277,825`: `0.42 * x - 10,911.92`
- `x >= 277,826`: `0.45 * x - 19,246.67`

**2026:**
- `x <= 12,348`: `0`
- `12,349 <= x <= 17,799`: `y = (x - 12,348) / 10,000` → `(914.51 * y + 1,400) * y`
- `17,800 <= x <= 69,878`: `z = (x - 17,799) / 10,000` → `(173.10 * z + 2,397) * z + 1,034.87`
- `69,879 <= x <= 277,825`: `0.42 * x - 11,135.63`
- `x >= 277,826`: `0.45 * x - 19,470.38`

#### Social Security, Deductions & Surcharges

| Parameter | 2025 | 2026 |
| --- | :---: | :---: |
| BBG KV/PV annual (monthly) | `66,150 €` (`5,512.50 €`) | `69,750 €` (`5,812.50 €`) |
| BBG RV/AV annual (monthly) | `96,600 €` (`8,050.00 €`) | `101,400 €` (`8,450.00 €`) |
| RV employee share | `9.30 %` | `9.30 %` |
| AV employee share | `1.30 %` | `1.30 %` |
| KV employee share | `7.30 % + Zusatzbeitrag / 2` | `7.30 % + Zusatzbeitrag / 2` |
| Default KV Zusatzbeitrag | `2.50 %` | `2.70 %` |
| PV employee base (standard / `DE-SN`) | `1.80 %` / `2.30 %` | `1.80 %` / `2.30 %` |
| PV childless surcharge / 2nd–5th child discount | `+0.60 %` / `-0.25 %` per child | `+0.60 %` / `-0.25 %` per child |
| Arbeitnehmer-Pauschbetrag | `1,230 € / yr` | `1,230 € / yr` |
| Entlastungsbetrag Alleinerziehende (§ 24b, StKl II) | `4,260 €` + `240 €` per extra child | `4,260 €` + `240 €` per extra child |
| Solidaritätszuschlag rate / Gleitzone | `5.5 %` / `11.9 %` | `5.5 %` / `11.9 %` |
| Solidaritätszuschlag Freigrenze (single) | `19,950 €` | `20,350 €` |
| Berufsbedingte Aufwendungen (5 % default) | `5 %`, clamped `50–150 €/mo` (`600–1,800 €/yr`) | `5 %`, clamped `50–150 €/mo` (`600–1,800 €/yr`) |

*Notes:*
- `taxClass === 'II'` automatically deducts § 24b Entlastungsbetrag based on `singleParentChildren` (min 1).
- `taxClass` `III` / `V` emit a non-binding orientation warning (`de_tax_class_orientation`) since annual tax assessment determines the final balance.
- `selfEmployedVorsorgeAnnual` covers private/voluntary KV/PV/RV contributions for self-employed mode.

### 4.3 Switzerland (`ch_gross_net_tables`)

Values are stable across **2025** and **2026** (CHF):

| Parameter | 2025 / 2026 |
| --- | :---: |
| AHV/IV/EO employee rate | `5.30 %` |
| ALV employee rate | `1.10 %` (capped at `148,200 CHF / yr`) |
| BVG Eintrittsschwelle | `22,680 CHF / yr` |
| BVG Koordinationsabzug | `26,460 CHF / yr` |
| BVG min / max koordinierter Lohn | `3,780 CHF` / `64,260 CHF` |
| BVG employee age-tiered estimate (`<25 / 25–34 / 35–44 / 45–54 / 55–65`) | `0 % / 3.5 % / 5.0 % / 7.5 % / 9.0 %` (+ `1.0 %` risk) |
| Self-employed AHV/IV/EO minimum (`< 10,100 CHF`) | `530 CHF / yr` |
| Self-employed sinkende Beitragsskala (`10,100–60,500 CHF`) | progressive `5.371 % → 9.321 %` |
| Self-employed AHV/IV/EO full rate (`>= 60,500 CHF`) | `10.0 %` (no ALV) |
| Säule 3a deduction cap (with BVG / without BVG) | `7,258 CHF` / `20 %` up to `36,288 CHF` |

- **Indicative effective tax rate curve:** Provides a simple progressive orientation rate for `CH-ZH`, `CH-GE`, and CH average, with a prominent user-editable `effectiveTaxRatePct` override input (since municipal *Steuerfüsse* vary substantially across Switzerland). Whenever no manual override is entered, emit `ch_tax_estimate_hint` (`severity: 'info'`).

## 5. Optional UI/UX & Export/Import Flow (Step 2)

- **Opt-in trigger in `ScenarioForm.tsx`:** Subtle `Brutto→Netto` button directly next to each parent's `Jahresnetto` label. Shows a small status dot when a private calculation is saved for that `(slotId, parentId)`.
- **Dedicated private modal `src/components/GrossNetModal.tsx`:**
  1. **Compact Header:** Parent title, selectable country (`AT` / `DE` / `CH`), year badge, optional local region badge (e.g. `AT-9`, `DE-SN`, `CH-ZH`), and a 1-line privacy note.
  2. **Flexible Income Positions (`positions[]`):** Add/remove up to 12 positions (`employed`, `self_employed`, `childcare_benefit`, `unemployment_benefit`, `other_taxable`, `other_net`) with `Brutto`/`Netto` toggle, `WheelNumberInput` amount, and flexible multiplier (`14`, `12`, `13`, `6`, `4.5`, `1`, etc.; `0..36`), plus quick-add chips.
  3. **Clean Overview Table:** Single uncluttered summary showing ONLY **Position** | **Anteil (%)** | **Netto / Jahr** | **Netto / Monat**, optional maintenance adjustment row, bold total row, and a single inline Kontonetto comparison note when `actualNetAnnual !== maintenanceNetAnnual`.
  4. **Collapsible Tax Reliefs Section (`open={false}`):** Country-specific AT/DE/CH reliefs and universal deductions/credits/custom maintenance adjustment stay tucked away until needed.
  5. **Dedicated Private Export/Import Controls:**
     - `Privat exportieren (JSON)` → downloads `sharesketch_gross_net_private` JSON file.
     - `Privat importieren` → validates envelope strictly, never touches scenario share state.
     - `Privatdaten löschen` → removes stored record for this `(slotId, parentId)`.
  6. **Primary CTA:** **„Netto übernehmen“** writes `Math.round(result.maintenanceNetAnnual)` into the parent's `netAnnual` in the active scenario (plus optional **„Kontonetto übernehmen“** when the two differ).
- **Optional private LLM prompt template (Step 2):** Add a clearly labeled local-only prompt template in `src/i18n/promptTemplates.ts` so users can extract anonymized `sharesketch_gross_net_private` JSON from tax assessments or payslips (explicitly instructing the LLM to strip names, tax IDs, addresses, IBANs, and employer names).

## 6. Planned File Layout & Reference Test Cases (Step 2)

### 6.1 Planned Files
- `src/domain/grossNet/types.ts` — Input/output/context types & private envelope schema
- `src/domain/grossNet/tables.ts` — Versioned 2025/2026 AT, DE, CH tax & social security tables
- `src/domain/grossNet/engine.ts` — Pure calculation engine for AT, DE, CH (`employed`, `self_employed`, `combined`)
- `src/domain/grossNet/codec.ts` — Strict export/import validator for `kind: "sharesketch_gross_net_private"`
- `src/storage/grossNetStore.ts` — IndexedDB object store `gross_net_private` (`DB_VERSION = 2`) with in-memory fallback + cleanup hooks
- `src/components/GrossNetModal.tsx` — Private per-parent UI modal using `WheelNumberInput`
- `src/domain/grossNet/__tests__/grossNetEngine.test.ts` — Reference tests (AT/DE/CH + edge cases)
- `src/domain/grossNet/__tests__/grossNetCodec.test.ts` — Privacy/rejection/storage tests

### 6.2 Reference Test Cases (Target: 2026 unless noted)

| # | Scenario | Key Inputs | Expected Behavior / Assertions |
| --- | --- | --- | --- |
| 1 | **AT employed (14×) + Familienbonus Plus split** | `country: 'AT'`, `year: 2026`, `mode: 'employed'`, `salaryPaymentsPerYear: 14`, `employedGrossAnnual: 56,000`, `familienbonusMode: 'half'`, `childrenUnder18: 1`, `unterhaltsabsetzbetragChildren: 1` | Applies ASVG ~18.07 % ongoing / ~17.07 % Sonderzahlung, 620 € Freibetrag + 6 % tax on 13./14. Gehalt, VAB 496 €, Familienbonus Plus `1,000.08 €`, Unterhaltsabsetzbetrag `456 €`. Asserts **`actualNetAnnual > maintenanceNetAnnual`** with delta ≈ `1,456.08 €`. |
| 2 | **AT self-employed (SVS + Grundfreibetrag)** | `country: 'AT'`, `year: 2026`, `mode: 'self_employed'`, `selfEmployedProfitAnnual: 60,000`, `grundfreibetragEnabled: true` | Applies SVS `26.83 %` + `155.40 €` UV fixed, deducts `15 %` Grundfreibetrag capped at `4,950 €` (`33,000 × 0.15`), computes AT EStG 2026 brackets accurately. |
| 3 | **DE employed StKl II + 5 % work expenses** | `country: 'DE'`, `year: 2026`, `mode: 'employed'`, `employedGrossAnnual: 54,000`, `taxClass: 'II'`, `singleParentChildren: 1`, `workExpensesMode: 'pauschale_5pct'` | Deducts § 24b Entlastungsbetrag (`4,260 €`), applies § 32a EStG 2026 formula, computes `5 %` berufsbedingte Aufwendungen clamped `[600, 1,800] €/yr`, so **`maintenanceNetAnnual < actualNetAnnual`**. |
| 4 | **DE self-employed 3-year profit average** | `country: 'DE'`, `year: 2026`, `mode: 'self_employed'`, `selfEmployedProfitMode: 'three_year_avg'`, `selfEmployedProfitYears: [48000, 60000, 72000]`, `selfEmployedVorsorgeAnnual: 9,000` | Resolves `grossTotalAnnual = 60,000 €`, emits `self_employed_three_year_avg` warning, deducts vorsorge before § 32a EStG 2026 tariff. |
| 5 | **CH employed + AHV/ALV/BVG + Säule 3a** | `country: 'CH'`, `year: 2026`, `mode: 'employed'`, `salaryPaymentsPerYear: 13`, `employedGrossAnnual: 96,000`, `ageBand: '35_44'`, `pillar3aAnnual: 7,258`, `localRegion: 'CH-ZH'` | Computes AHV `5.30 %`, ALV `1.10 %`, BVG on max koordinierter Lohn `64,260 CHF` (`5 % + 1 %`), caps Säule 3a at `7,258 CHF`, applies `CH-ZH` tax estimate + emits `ch_tax_estimate_hint`. |
| 6 | **Security, privacy & share exclusion** | Private JSON envelope `{ kind: 'sharesketch_gross_net_private', v: 1, localOnly: true, input: ... }` | Accepted by private `grossNetCodec`; **strictly rejected** by `validateV1ScenarioPayload`, `validateV2ScenarioPayload`, and `parsePartialScenarioJson`; rejects unknown PII keys (e.g. `name`, `iban`, `taxId`); wiped completely on `store.clear()` and deleted on slot removal. |
