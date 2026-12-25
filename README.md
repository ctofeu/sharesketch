# ShareSketch

Client-only scenario and compensation sketch calculator for income shares, care splits, and non-binding flow checks. Built for static hosting on GitHub Pages with pseudonymized local storage, shareable URL-hash/QR/JSON exports, and anonymized prompt templates for document-assisted partial JSON imports.

> **Disclaimer:** ShareSketch is a non-binding scenario tool. It does not provide legal or tax advice (RDG DE / RAO AT / BGFA CH) and does not replace official or court calculations.

## Current Capabilities

- **Neutral defaults & reset:** Starts and resets cleanly to neutral values (`year`: current year, `50 / 50` care split, `0 € / 0 %` per parent).
- **Single-screen folder-tab UI:**
  - **Drafts (`Entwürfe`)** stored locally in `IndexedDB` (up to 10 slots, natural sorting, incremented duplicate labels like `Variante 1` → `Variante 2`, side-by-side comparison, per-slot RAM undo/redo via `Ctrl/Cmd+Z` / `Ctrl/Cmd+Shift+Z`).
  - **Inline reference year** in the inputs heading (`Eingaben (2026)`) with mouse-wheel support.
  - **Children (`Kind 1..8`)** with optional `ageBracket` **or** birth date (`YYYY`, `YYYY-MM`, `YYYY-MM-DD` with leap-year validation and mid-year age-tier detection), plus optional `direct_to_child` mode.
  - **Parents (`parent_a..f`)** supporting both **patchwork** (pairwise separation, no cross-netting) and **3+ co-parenting** (ratio mode with `In % umrechnen` + equal split). Participation checkboxes sit top-left on each card; non-participating cards auto-collapse; arbitrary removal renumbers cleanly.
  - **Multiple spousal support tabs (`Ehegattenunterhalt 1..6`)** across arbitrary 2-parent pairs, strictly separated from `direct_to_child` transfers.
- **Actual cash-flow previews:** On multi-child scenarios, parent cards show actual outgoing/incoming cash transfers (`zahlt` / `erhält`) rather than gross contributions including in-kind care.
- **Spartan calculator:** Single-field arithmetic evaluator (`+`, `-`, `*`, `/`, parentheses, comma decimals, `×`/`÷`/`−`, no `eval`) with optional toggle to load the active child-support formula.
- **Sharing & local-only backup:**
  - URL hash (`#s=z.<base64url(deflate-raw(json))>`, 2500-char guard with `cp` trimming & JSON fallback) and SVG QR code (`errorCorrectionLevel: "L"`).
  - Backward-compatible `v: 1` export when no V2-only features are active; strict validation for `v: 1`, `v: 2`, and `partial: true` imports (stripping optional Markdown code fences).
  - Separate local-only **Store Backup (JSON)** (includes local `region`/`label`; rejected by share importers).
- **Prompt Template Library & Partial Import:**
  - Copy-ready bilingual (`de`/`en`) prompts for tax/income statements, divorce/custody agreements, care calendars, and full `v: 2` scenarios.
  - Outputs strictly anonymized JSON (`partial: true` or full `v: 2`) that merges cleanly into the active draft without real names, IBANs, `lang`, or `region`.
- **Privacy, Legal & Official Legislation Links:**
  - Client-only (no cookies, no telemetry, no external runtime scripts, `no-referrer`).
  - Footer dialog **„Datenschutz & Rechtliches“** explaining GitHub Pages hosting logs, `#s=` URL-fragment boundaries, birth-date minimization, LLM redaction, 1-click **„Alle lokalen Daten löschen“**, and official AT/DE/CH law links (also shown in the result disclaimer):
    - **AT:** RIS (`ABGB § 231`, `Ehegesetz`), `oesterreich.gv.at`
    - **DE:** BMJ (`BGB § 1601`, `BGB § 1612b`), OLG Düsseldorf (`Düsseldorfer Tabelle`)
    - **CH:** Fedlex (`ZGB`, `FamZG`), BSV (`Familienzulagen`)

## Roadmap Status

- **Done:** V1 core, V2 multi-child / multi-parent / multi-spousal / birth-date / folder-tab UI, neutral defaults, parallel AT/DE/CH planning specs, privacy/legal modal, official links, prompt library & partial JSON import.
- **Next (Step 5):** Implement `V2RulesetAdapter`, versioned annual tables (`2025`/`2026`), and the `at_v1`, `de_v1`, `ch_v1` calculation adapters with reference test suites.

## Repository Layout

- `SPECS.md` — Consolidated specification (V1/V2, privacy/DSGVO/revDSG, legal scope, official links, prompt library).
- `specs/v2-ruleset-adapter.md` — V2 adapter contract, multi-party transfer model, and shared AT/DE/CH gap analysis.
- `specs/v2-at-ruleset.md`, `specs/v2-de-ruleset.md`, `specs/v2-ch-ruleset.md` — Country ruleset planning specs and reference test cases.
- `src/domain/` — Pure `generic_v1` & V2 engines, `RulesetAdapter` + `at_stub`, `birthDate.ts`, `v2Migration.ts`, `v2Mutations.ts`, `partialImport.ts`, `scenarioCompare.ts`, `calculator.ts`, and unit tests.
- `src/storage/` — Pseudonymized `IndexedDB` store with in-memory fallback and local-only Store Backup helpers.
- `src/codec/` — V1/V2 URL-hash codecs, 2500-char guard, SVG QR export, strict JSON import/export.
- `src/i18n/` — Separated UI catalogs (`uiCatalog.ts`), legal/privacy/official links (`legalCatalog.ts`), unified entity labels (`entityLabels.ts`), and prompt templates (`promptTemplates.ts`).
- `src/components/` & `src/hooks/` — Progressive React UI, folder tabs, modals (`QrModal`, `JsonImportModal`, `PromptLibraryModal`, `PrivacyLegalModal`), spartan calculator, mouse-wheel & RAM undo/redo hooks.
- `.github/workflows/deploy-pages.yml` — CI test, build, and GitHub Pages deployment workflow.

## Development & Deployment

```bash
npm install
npm run dev        # Start local Vite dev server
npm test           # Run Vitest unit & roundtrip tests
npm run typecheck  # Run TypeScript check (tsc --noEmit)
npm run build      # Typecheck + build static bundle into dist/ (Vite base: "./")
```

Push to `main` to trigger `.github/workflows/deploy-pages.yml`. Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions**.

## License

MIT
