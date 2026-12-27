# ShareSketch

Client-only scenario and compensation sketch calculator for income shares, care splits, and non-binding flow checks. Built for static hosting on GitHub Pages with pseudonymized local storage, shareable URL-hash/QR/JSON exports, and anonymized prompt templates for document-assisted partial JSON imports.

> **Disclaimer:** ShareSketch is a non-binding scenario tool. It does not provide legal or tax advice (RDG DE / RAO AT / BGFA CH) and does not replace official or court calculations.

## Current Capabilities

- **Neutral defaults & reset:** Starts and resets cleanly to neutral values (`year`: current year, `50 / 50` care split, `0 / 0 %` per parent, `generic_v1`). Uses **local-only** IANA timezone + `navigator.languages` detection (`src/i18n/detectCountry.ts` — zero geolocation popups, zero external requests, never in `#s=`) to pre-select the local starting country/currency and offer a dismissible 1-click recommendation to switch to the matching national model.
- **Single-screen folder-tab UI:**
  - **Drafts (`Entwürfe`)** stored locally in `IndexedDB` (up to 10 slots, natural sorting, incremented duplicate labels like `Variante 1` → `Variante 2`, side-by-side comparison, per-slot RAM undo/redo via `Ctrl/Cmd+Z` / `Ctrl/Cmd+Shift+Z`).
  - **Inline reference year** in the inputs heading (`Eingaben (2026)`) with mouse-wheel support.
  - **Children (`Kind 1..8`)** with optional `ageBracket` **or** birth date (`YYYY`, `YYYY-MM`, `YYYY-MM-DD` with leap-year validation and mid-year age-tier detection), plus optional `direct_to_child` mode.
  - **Parents (`parent_a..f`)** supporting both **patchwork** (pairwise separation, no cross-netting) and **3+ co-parenting** (ratio mode with `In % umrechnen` + equal split). Participation checkboxes sit top-left on each card; non-participating cards auto-collapse; arbitrary removal renumbers cleanly.
  - **Multiple spousal support tabs (`Ehegattenunterhalt 1..6`)** across arbitrary 2-parent pairs, strictly separated from `direct_to_child` transfers.
- **Actual cash-flow previews:** On multi-child scenarios, parent cards show actual outgoing/incoming cash transfers (`zahlt` / `erhält`) rather than gross contributions including in-kind care.
- **Spartan calculator:** Single-field arithmetic evaluator (`+`, `-`, `*`, `/`, parentheses, comma decimals, `×`/`÷`/`−`, no `eval`) with optional toggle to load the active child-support formula.
- **Sharing & local-only backup:**
  - **Hash short links (`src/codec/presetHash.ts`, never sent to server logs):** `#at`, `#de`, `#ch/fr`, `#generic/en`, `#/fr` (language-only) follow bookmark logic (select latest matching draft, else reuse last blank draft, else create new up to 10 slots). Add `/new` (`#at/new`, `#ch/fr/new`, `#/new`) for a guaranteed blank form without duplicating empty tabs.
  - URL hash (`#s=z.<base64url(deflate-raw(json))>`, 2500-char guard with `cp` trimming & JSON fallback), SVG QR code (`errorCorrectionLevel: "L"`), read-only clipboard fallback field if `navigator.clipboard` is blocked, and native **Web Share API** (`navigator.share`) button on supported mobile devices.
  - Pure `v: 2` schema export and strict validation for `v: 2` and `partial: true` imports (stripping optional Markdown code fences; legacy V1 code paths removed).
  - **Optional scoped export (`src/domain/scopedExport.ts`):** When a scenario has multiple children, extra parents, or spousal claims, a compact **Export scope** selector appears in the share bar to export strictly by **single child** (excluding unrelated parents, other children, and all spousal claims) or **parent focus** (only shared children and direct spousal claims involving that parent). Exported IDs are anonymously renumbered (`parent_a..`, `child_1..`) across JSON, URL, QR, and A4 printouts (draft labels omitted); in `at_v1`/`de_v1`/`li_v1`, excluded children are counted anonymously as `otherChildObligations`.
  - Separate local-only **Store Backup (JSON)** (collapsed in the share bar; always full and includes local `region`/`label`; rejected by share importers).
- **Ruleset adapters (40 registered: `generic_v1` and 39 national models — 100% EU coverage 27/27):**
  - **27/27 EU member states** + 12 non-EU (`CH`, `LI`, `UK`, `US`, `CA`, `AU`, `NZ`, `NO`, `IS`, `BA`, `RS`, `ME`).
  - Every national adapter, table module (each with `TABLE_META`: `legalBasis`, `sourceUrl`, `status: 'orientation_estimate'`, `modelDepth`, `asOf`), and `childBenefits.ts` is **lazy-loaded on demand** via `src/domain/rulesetRegistry.ts`. All **39 national models** are centralized in `src/domain/countryRegistry.ts`, and **22 compact models** (12 Wave 1–3 EU models + 10 migrated compact legacy models) run through the parameterized evaluator (`src/domain/rulesets/declarativeRuleset.ts`), while 17 deep models keep dedicated ruleset modules. Both `ResultPanel` and `GrossNetModal` include direct 1-click links to the corresponding GitHub table files.
  - See [specs/v2-international-rulesets.md](specs/v2-international-rulesets.md) and [specs/annual-table-updates.md](specs/annual-table-updates.md).
  - Header selector switches between **`generic_v1` (*all other countries outside the 39 national models*)** and non-binding national draft adapters using versioned **`2025–2027` tables for DACH + Wave 1–3 (`AT`, `DE`, `CH`, `PL`, `CZ`, `SK`, `HU`, `PT`, `BG`, `EE`, `LV`, `LT`)** and **`2025–2026` tables for the remaining models** (with automatic fallback warning for newer years):
    - **AT (`at_v1`, EUR):** Percentage method, `Regelbedarf`, `Luxusgrenze`, competing deductions, extended contact / Wechselmodell, maintenance-neutral **Familienbonus Plus** (incl. 2027 split note for ages 4+) & **Unterhaltsabsetzbetrag** (`39 / 58 / 77 €/mo` in 2027) hints, `Anspannungsgrundsatz`, `Sonderbedarf`, and `18+` self-sufficiency notes.
    - **DE (`de_v1`, EUR):** `Düsseldorfer Tabelle` (15 income groups, incl. official **2027** table), `Kindergeld`, active `Bedarfskontrollbetrag` step-down, `Mangelfall` via **Einsatzbetrag-Methode & § 1609 BGB rank priority** (minors before 18+), `Erwerbsobliegenheit`, and `Mehr-/Sonderbedarf` notes.
    - **CH (`ch_v1`, CHF):** Two-stage method (`BGE 147 III 265`) with explicit **`Barunterhalt` vs. `Betreuungsunterhalt` & `Überschussanteil`** breakdown (in result panel and print sheet), `Manko` protection, federal + cantonal `Familienzulagen` (**14 cantons:** `CH-ZH`, `CH-GE`, `CH-ZG`, `CH-VD`, `CH-BS`, `CH-BE`, `CH-AG`, `CH-LU`, `CH-SG`, `CH-TI`, `CH-BL`, `CH-VS`, `CH-TG`, `CH-FR`), `Schulstufenmodell` hypothetical income note, and `Art. 286(3) ZGB` notes.
    - **LI (`li_v1`, CHF):** Percentage method (`§ 140 ABGB FL` orientation), competing deductions, `Luxusgrenze`, `Existenzminimum` check, and **AHV-IV-FAK Familienzulagen** (`290 / 340 CHF/mo`).
    - **LU (`lu_v1`, EUR):** Needs-and-resources proportional draft (`Code civil LU`, no statutory table), subsistence floor protection, and **CAE *Allocation familiale*** (`299.86 / 323.38 / 358.58 EUR/mo`).
    - **BE (`be_v1`, EUR):** Proportional `Art. 203 CC` / *Methode Renard* orientation, subsistence floor protection, and national vs. local-only **Ostbelgien (DG)** `Kindergeld` (`BE-WLG` / `BE-DG`: `190 / 260 EUR/mo`).
    - **IT (`it_v1`, EUR):** Proportional `Art. 337-ter CC` sketch, subsistence floor protection, indicative INPS *Assegno Unico* (`130 / 65 EUR/mo`), and local-only **South Tyrol (`IT-BZ`) `Landeskindergeld`** (`+70 EUR/mo`).
    - **FR (`fr_v1`, EUR):** *Table de référence* (Ministère de la Justice) based on *revenu disponible* above `RSA socle` (`635 / 646 EUR/mo`), care-amplitude tiers (`réduit`/`classique`/`alterné`), competing child count, and **CAF *Allocations familiales*** (from 2 children).
    - **NL (`nl_v1`, EUR):** *Tremanormen* orientation (`behoefte`, `draagkracht` with 30% `woonbudget`, `zorgkorting`), shortfall protection, and **SVB *Kinderbijslag*** (`0–5 / 6–11 / 12–17`).
    - **IE (`ie_v1`, EUR):** Needs-and-resources proportional sketch (no statutory table), subsistence floor protection, and **DSP *Child Benefit*** (`140 EUR/mo`, `< 19`).
    - **MT (`mt_v1`, EUR):** Civil Code proportional sketch (no statutory table), subsistence floor protection, and ***Children’s Allowance*** (`< 18`).
    - **UK (`uk_v1`, GBP):** **Child Maintenance Service (CMS)** Basic / Basic Plus / Flat-rate formula (`£156,000/yr` cap, overnight shared-care bands, relevant other children deduction), and **HMRC *Child Benefit***.
    - **US (`us_v1`, USD):** General *Income Shares* orientation with local-only state guidelines (`US-TX`, `US-NY`, `US-CA`, `US-FL`, `US-IL`, `US-WA`), self-support reserve floor, and **IRS *Child Tax Credit*** (`< 17`).
    - **CA (`ca_v1`, CAD):** **Federal Child Support Guidelines** table orientation (`> CAD 14,400/yr`), s. 9 set-off (`≥ 40%` care), s. 7 childcare sharing, `otherChildObligations`, and **CRA *Canada Child Benefit*** (`< 6` / `6–17`).
    - **AU (`au_v1`, AUD):** **Services Australia** 8-step formula (self-support `AUD 29,841` / `30,800`, care-% → cost-% curve, `< 13` / `13+`), `otherChildObligations`, and **FTB Part A** base rate (`< 18`).
  - **Refined national spousal-support orientation sketches:** Automatic mode adapts to the active ruleset — **AT/LI** `33 %` (single earner) / `40 %` combined minus own income, **DE** `45 %` (`9/20`, employed) / `50 %` (not employed) with `Selbstbehalt` warning, **CH** two-stage `Existenzminimum` + `50/50` surplus split with `Manko` protection, **LU** `33 %`, **BE** `33 %` capped at `1/3` payer net (`Art. 301 CC`), and **IT** `30 %` of post-child difference (clearly labeled in form, result panel, and print sheet; switchable to fixed annual amount).
  - **Opt-in example scenarios (`src/domain/exampleScenarios.ts`):** Compact `"Beispiel laden…"` dropdown in the drafts toolbar (`Residenzmodell`, `Wechselmodell`, `Patchwork`) that is 100% undoable while keeping startup and Reset strictly neutral (`0 / 0% / 50-50`).
  - **All 26 extra locales** are **lazy-loaded on demand** via `src/i18n/localeLoader.ts` as individual per-language lazy bundles (`15` in `src/i18n/locales/*.ts` + `11` in `src/i18n/locales/eu3/*.ts`: `pl`, `cs`, `sk`, `hu`, `ro`, `bg`, `pt`, `el`, `et`, `lv`, `lt`; initial bundle includes only `de`/`en` core catalogs — **28 official languages total**).
  - Switching from a national ruleset (`at_v1`, `de_v1`, `ch_v1`) to `generic_v1` automatically carries over effective/implied child percentages, country, and currency.
- **Child-directed tax measures & alternative Child-Pool mode (`src/domain/childBenefits.ts`):**
  - Lists all active child benefits and tax credits (AT `Familienbeihilfe` + `Geschwisterstaffelung` + `Kinderabsetzbetrag` + `Schulstartgeld` + `Familienbonus Plus` + `Unterhaltsabsetzbetrag`; DE `Kindergeld`; CH `Familienzulagen`) with recipient payout attribution (`benefitRecipient`, `taxCreditRecipient`).
  - Optional **Child-Pool** checkbox (`childBenefitsPoolMode`): treats all benefits plus parent percentage contributions as belonging to the child first, then settles by care share.
- **Optional `Sonderbedarf / Mehrbedarf` per child (`src/domain/specialNeeds.ts`):**
  - Optional `specialNeedsAnnual` field inside each child's details panel (supported in all models, V2 share payloads, and partial imports).
  - Splits extraordinary/additional annual costs proportionally by participating parents' net income (equal fallback if all incomes are `0`), strictly separate from ongoing child support, shown in both the result panel and A4 print sheet.
- **Dark Mode, Keyboard Accessibility & Offline-PWA:**
  - System/manual theme toggle (`Hell` / `Dunkel`, defaults to system `prefers-color-scheme`, stored locally via `src/i18n/theme.ts`), skip-to-main-content link, modal keyboard focus trap & return-focus (`src/hooks/useDialogFocus.ts`), clear `:focus-visible` outlines, crisp white-backed QR codes in Dark Mode, and forced light styling for `@media print`.
  - Lightweight relative-path Web App Manifest (`public/manifest.webmanifest`, `public/icon.svg`) and production-only static offline Service Worker (`public/sw.js`, `sharesketch-static-v4`) that caches strictly same-origin assets (with separate cache entries for `./index.html` and `./impressum.html`) and ignores cross-origin requests such as `api.frankfurter.dev`.
- **Private per-parent Gross-to-Net calculator (`Brutto→Netto`, local-only, 39 / 39 native engines):**
  - Native engines for **all 39 national models and all 17 currencies**: **23 countries** powered by the data-driven evaluator (`src/domain/grossNet/standardEngine.ts` + `euStandardTables.ts` / `legacyStandardTables.ts`) and **16 bespoke engines** in `src/domain/grossNet/engine.ts`. All gross positions run under **one** selected tax country per parent (with a localized 28-language hint in `src/i18n/grossNetForeignHint.ts` recommending entering income already taxed abroad directly as `"Net"` in any currency).
  - Opt-in modal per parent (`IndexedDB` object store `gross_net_private`, `DB_VERSION = 2`) supporting flexible income **positions** (employed, self-employed, childcare benefit, unemployment benefit, other taxable/net) with `Brutto`/`Netto` toggle and arbitrary multipliers (`14`, `12`, `6`, `4.5`, `1`, etc.).
  - Clean overview table showing only **Position | Share (%) | Net/Year | Net/Month**, plus dual separation between **Kontonetto** and **unterhaltsrelevantes Jahresnetto**.
  - Dedicated private JSON export/import (`kind: "sharesketch_gross_net_private"`, `localOnly: true`) strictly rejected by share/backup importers and wiped by **„Alle lokalen Daten löschen“**.
- **Next age-tier transition preview (`src/domain/ageTransitions.ts`):** When a child has a birth date (`birth`) and the active national model uses age-tiered need/benefit brackets, both the result panel and A4 print sheet display the upcoming age tier (age & effective date/year).
- **1-page A4 print / PDF summary view with Share QR (`src/components/PrintSummarySheet.tsx`):**
  - Clean `@media print` A4 layout showing inputs, results, CH `Barunterhalt`/`Betreuungsunterhalt` breakdown, child-benefits/Child-Pool summary, spousal sketch labels, localized warnings, and legal disclaimers.
  - Generates a scannable pseudonymized Share QR code (`#s=z.…`, lazy-loaded via dynamic `import('./codec/qrExport')`) in the header, excluding `lang`, local `region`/`label`, and private Gross-to-Net data (with > 2500-char JSON fallback notice).
- **Clean currency separation & opt-in ECB exchange rates:**
  - Dynamic **`EUR`/`CHF`/`GBP`/`USD`/`CAD`/`AUD`/`NZD`/`DKK`/`SEK`/`NOK`/`ISK`/`BAM`/`RSD`/`PLN`/`CZK`/`HUF`/`RON`** display (17 currencies) across all labels, currency-mismatch protection in scenario comparison (no silent subtraction across currencies), and model-switch warning banners.
  - Gross-to-Net positions support all **17 currencies** with per-currency configurable rates (`fxRatesToEur` + legacy `chfToEurRate`) and strictly **opt-in** ECB daily & annual-average rate lookup via `api.frankfurter.dev` (`no-referrer`, `credentials: 'omit'`, local cache; zero external requests unless clicked).
- **Prompt Template Library & Partial Import:**
  - Copy-ready native prompts in all **28 official languages** (`de`, `en`, `fr`, `it`, `nl`, `lb`, `rm`, `es`, `da`, `sv`, `nb`, `fi`, `is`, `hr`, `bs`, `sr`, `sl`, `pl`, `cs`, `sk`, `hu`, `ro`, `bg`, `pt`, `el`, `et`, `lv`, `lt`) for tax/income statements, divorce/custody agreements, care calendars, full `v: 2` scenarios, and private local Gross-to-Net JSON extraction.
  - Outputs strictly anonymized JSON (`partial: true`, full `v: 2`, or local-only `sharesketch_gross_net_private`).
- **Privacy, Legal & Official Legislation Links:**
  - Client-only (no cookies, no telemetry, no external runtime scripts, `no-referrer`).
  - Static `public/impressum.html` imprint page (§ 5 ECG / § 25 MedienG AT) with `<meta name="robots" content="noindex, nofollow, noarchive">`, linked with `rel="noopener noreferrer nofollow"` from the footer and Privacy/Legal modal (operator contact data is kept strictly out of `index.html` and JS bundles).
  - Footer dialog **„Datenschutz & Rechtliches“** explaining GitHub Pages hosting logs, `#s=` URL-fragment boundaries, birth-date minimization, LLM redaction, 1-click **„Alle lokalen Daten löschen“**, and official national legislation links for all 39 models (selected highlights below; full 39-country table in [SPECS.md](SPECS.md)):
    - **AT:** RIS (`ABGB § 231`, `Ehegesetz`), `oesterreich.gv.at`
    - **DE:** BMJ (`BGB § 1601`, `BGB § 1612b`), OLG Düsseldorf (`Düsseldorfer Tabelle`)
    - **CH:** Fedlex (`ZGB`, `FamZG`), BSV (`Familienzulagen`)
    - **LI:** `gesetze.li` (`ABGB FL`, `EheG FL`), `ahv.li` (`Familienzulagen`)
    - **LU:** Legilux (`Code civil LU`), `guichet.public.lu` (`Pension alimentaire`), CAE (`Allocation familiale`)
    - **BE:** eJustice (`Code civil Art. 203`), Ostbelgien (`Kindergeld DG`), Famiwal
    - **IT:** Normattiva (`Codice Civile`), INPS (`Assegno Unico`), Provinz Bozen (`Landeskindergeld IT-BZ`)
    - **FR:** Légifrance (`Code civil`), `service-public.fr` (`Pension alimentaire`), CAF (`Allocations familiales`)
    - **NL:** `wetten.overheid.nl` (`BW Boek 1`), `rechtspraak.nl` (`Tremanormen`), SVB (`Kinderbijslag`)
    - **IE:** Irish Statute Book, Citizens Information (`Maintenance`), `gov.ie` (`Child Benefit`)
    - **MT:** Legislation Malta, Social Security MT, `servizz.gov.mt`
    - **GB:** `legislation.gov.uk`, GOV.UK (`Child maintenance`, `Child Benefit`)
    - **US:** ACF (`Child Support`), `usa.gov` (`Child support`), IRS (`Child Tax Credit`)
    - **CA:** Justice Laws (`Federal Guidelines`), `justice.gc.ca` (`Child support`), CRA (`Canada Child Benefit`)
    - **AU:** Federal Register of Legislation, Services Australia (`Child support`, `FTB Part A`)

## Model Coverage & Depth Matrix (39 National Models — 100% EU)

Every table file exports `TABLE_META.modelDepth` (`statutory_table` / `guideline_formula` / `proportional_heuristic`) and `status: 'orientation_estimate'` — **none** represent binding legal calculations. **All 27 of 27 EU member states (100% EU)** have a dedicated adapter and native Gross-to-Net engine; **`generic_v1`** remains available for all other countries worldwide. Note: Bulgaria adopted `EUR` on `2026-01-01`.

| Region | Model (`Country`, `Currency`) | `modelDepth` | Table Years |
| --- | --- | --- | --- |
| **EU (27 / 27)** | `de_v1` (DE, EUR), `fr_v1` (FR, EUR), `dk_v1` (DK, DKK), `ee_v1` (EE, EUR), `lv_v1` (LV, EUR) | `statutory_table` (5) | DE/EE/LV: `2025–2027`; FR/DK: `2025–2026` |
| **EU (27 / 27)** | `at_v1` (AT, EUR), `nl_v1` (NL, EUR), `es_v1` (ES, EUR), `se_v1` (SE, SEK), `fi_v1` (FI, EUR), `cz_v1` (CZ, CZK), `sk_v1` (SK, EUR), `hu_v1` (HU, HUF), `ro_v1` (RO, RON), `bg_v1` (BG, EUR), `lt_v1` (LT, EUR) | `guideline_formula` (11) | AT/CZ/SK/HU/BG/LT: `2025–2027`; others: `2025–2026` |
| **EU (27 / 27)** | `be_v1` (BE, EUR), `lu_v1` (LU, EUR), `it_v1` (IT, EUR), `ie_v1` (IE, EUR), `mt_v1` (MT, EUR), `hr_v1` (HR, EUR), `si_v1` (SI, EUR), `pl_v1` (PL, PLN), `pt_v1` (PT, EUR), `gr_v1` (GR, EUR), `cy_v1` (CY, EUR) | `proportional_heuristic` (11) | PL/PT: `2025–2027`; others: `2025–2026` |
| **Non-EU (12)** | `uk_v1` (GB, GBP), `ca_v1` (CA, CAD), `au_v1` (AU, AUD), `nz_v1` (NZ, NZD) | `statutory_table` (4) | `2025–2026` |
| **Non-EU (12)** | `ch_v1` (CH, CHF), `li_v1` (LI, CHF), `no_v1` (NO, NOK), `us_v1` (US, USD) | `guideline_formula` (4) | CH: `2025–2027`; others: `2025–2026` |
| **Non-EU (12)** | `is_v1` (IS, ISK), `ba_v1` (BA, BAM), `rs_v1` (RS, RSD), `me_v1` (ME, EUR) | `proportional_heuristic` (4) | `2025–2026` |

## Roadmap Status

- **Done:** Pure V2 codebase (legacy V1 engine/codec/validator/adapter removed), multi-child / multi-parent / multi-spousal / birth-date / folder-tab UI, modularized `App.tsx` / `ScenarioForm.tsx`, next age-tier transition preview (`ageTransitions.ts`), neutral defaults + opt-in example scenarios (`exampleScenarios.ts`), **Wave 0 maintainability foundation** (`countryRegistry.ts`, `declarativeRuleset.ts`, `standardEngine.ts`, `euStandardTables.ts`, `legacyStandardTables.ts`, `rulesetGoldenCases.test.ts`), **40 registered ruleset adapters** (**39 national models — 27/27 EU 100%!** + `generic_v1`, lazy-loaded via `rulesetRegistry.ts`), DE `Mangelfall` **Einsatzbetrag-Methode & § 1609 BGB rank priority**, **28 official UI languages** (`de`/`en` core + 26 per-language lazy bundles with full native UI/legal/warning/prompt translations via `localeLoader.ts`), optional privacy-scoped export (`child`/`parent` focus), national → `generic_v1` value carry-over, child-benefit breakdown & opt-in Child-Pool mode, optional per-child `Sonderbedarf / Mehrbedarf` split, private position-based Gross-to-Net calculator with **39 / 39 native engines** across all **17 currencies**, clean currency separation + opt-in ECB FX fetcher (`api.frankfurter.dev`), 1-page A4 print/PDF summary view with lazy-loaded Share QR, Dark Mode, modal focus trap & return-focus (`useDialogFocus.ts`), static `noindex` imprint (`public/impressum.html`), Offline-PWA (`sw.js` `v4`), annual table maintenance guide (`specs/annual-table-updates.md`), privacy/legal modal, official links, prompt library & partial JSON import, `62` Vitest test files (`272` tests incl. `WheelNumberInput.test.ts`, `tableConsistency.test.ts`, `rulesetGoldenCases.test.ts`, `coreReferenceCases.test.ts`, `grossNetParity.test.ts`, `legacyRulesetParity.test.ts`, `countryRegistry.test.ts`, `realWorldWalkthrough.test.tsx`, `detectCountry.test.ts` & `presetHash.test.ts`), and `20` Playwright browser E2E smoke tests (`e2e/smoke.spec.ts`, incl. multi-tab `BroadcastChannel` sync, isolated short-link Undo, `#pl/pl` + `PLN`/`CZK`/`EUR` EU Flow `20`, and automated `@axe-core/playwright` WCAG 2.1 A/AA scans in Light & Dark Mode).
- **Next:** Manual live-check on GitHub Pages (desktop, mobile `< 320px`, A4 PDF print & QR scan), plus annual 2027 updates for the remaining `2026`-only models once official tables publish.

## Repository Layout

- `SPECS.md` — Consolidated specification (pure V2, 39 national models, Gross-to-Net, FX opt-in, privacy/DSGVO/revDSG, legal scope, official links, prompt library).
- `specs/v2-ruleset-adapter.md`, `specs/v2-at-ruleset.md`, `specs/v2-de-ruleset.md`, `specs/v2-ch-ruleset.md`, `specs/v2-gross-net-calculator.md`, `specs/annual-table-updates.md` — Ruleset, Gross-to-Net, and annual table update specifications.
- `src/domain/` — Pure V2 engine (`v2Engine.ts`), `draftHelpers.ts`, `countryRegistry.ts`, `rulesetAdapter.ts`, `declarativeRuleset.ts`, **39 national adapters** (`src/domain/rulesets/*Ruleset.ts`) + versioned tables (`*Tables.ts`, each exporting `TABLE_META` with `modelDepth`), `childBenefits.ts`, `grossNet/` (incl. `standardEngine.ts`, `legacyStandardTables.ts`, `euStandardTables.ts`, `contextBuilder.ts`), `birthDate.ts`, `v2Migration.ts`, `v2Mutations.ts`, `scopedExport.ts`, `partialImport.ts`, `scenarioCompare.ts`, `calculator.ts`, and unit/golden tests.
- `src/services/` — Opt-in ECB exchange-rate fetcher (`ecbFxRates.ts`, `api.frankfurter.dev`) and unit tests.
- `src/storage/` — Pseudonymized `IndexedDB` stores (`scenarios` + `gross_net_private`, `DB_VERSION = 2`) with in-memory fallback, multi-tab `BroadcastChannel` sync (`tabSync.ts`), and local-only Store Backup helpers.
- `src/codec/` — V2 URL-hash codec (`v2ShareCodec.ts`), hash short links (`presetHash.ts`), 2500-char guard, SVG QR export, strict JSON import/export.
- `src/i18n/` — Core (`de`/`en`) + 26 per-language lazy bundles (`locales/*.ts` & `locales/eu3/*.ts`, **28 languages total**), `imprintLabel.ts`, `grossNetForeignHint.ts`, localized warnings (incl. reusable `eu_*` codes), legal/privacy/official links, unified entity labels, country detection (`detectCountry.ts`), and native prompt templates (`promptTemplates.ts`).
- `src/components/` & `src/hooks/` — Progressive React UI, folder tabs, `AppHeader.tsx`, `CountryHintBanner.tsx`, `scenarioForm/` (`ParentCard.tsx`, `SpousalTabPanel.tsx`, `CountryRegionSection.tsx`), lazy-loaded modals (`QrModal`, `JsonImportModal`, `PromptLibraryModal`, `PrivacyLegalModal`, `GrossNetModal`), spartan calculator, `WheelNumberInput`, callback-ref wheel & RAM undo/redo hooks.
- `public/` — `manifest.webmanifest`, `icon.svg`, `sw.js` (`sharesketch-static-v4`), and static `noindex` `impressum.html`.
- `src/__tests__/e2eSmoke.test.tsx` — End-to-end flow & SSR smoke tests (V2 URL/QR/decode roundtrips, `PrintSummarySheet` & `ResultPanel` SSR in DE/EN, mocked ECB FX for `USD`/`GBP`, private JSON rejections, and `fake-indexeddb` stores).
- `.github/workflows/deploy-pages.yml` — CI test, build, and GitHub Pages deployment workflow.

## Development & Deployment

```bash
npm install
npm run dev        # Start local Vite dev server
npm test           # Run Vitest unit & roundtrip tests
npm run test:e2e   # Run Playwright Chromium browser E2E smoke tests
npm run typecheck  # Run TypeScript check (tsc --noEmit)
npm run build      # Typecheck + build static bundle into dist/ (Vite base: "./")
```

Push to `main` to trigger `.github/workflows/deploy-pages.yml`. Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions**.

## License

MIT
