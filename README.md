# ShareSketch

Client-only scenario sketch calculator for income shares, care splits, and non-binding flow checks. Built for static hosting on GitHub Pages with pseudonymized local storage and shareable URL-hash, QR-code, and JSON exports.

> **Disclaimer:** ShareSketch is a non-binding scenario and UI test tool. It does not provide legal advice, tax calculation, or official maintenance/child-support rulings.

## Scope (V1)

- Single-screen calculator for one reference year (`netAnnual` inputs, salary percentage shares per parent, care-split ratio).
- Visual cash-flow direction (`parent_a -> parent_b`, `parent_b -> parent_a`, or balanced), shown as annual total with optional `÷ 12` secondary reference.
- Care-split slider and permanent ratio/percentage inputs with presets (`50 / 50`, `2 / 5`, `4 / 3`, `70 / 30`, `100 / 0`, `0 / 100`), symmetric `>= 10` complement-to-100 auto-fill (suppressed when immediately editing the second field), and sum-preserving mouse-wheel scrolling.
- Mouse-wheel stepping on numeric fields, age-bracket selector, and slider (`wheel` with `passive: false`; `Shift` + scroll steps net income by `±1000`).
- Spartan single-field text calculator below the share bar supporting `+`, `-`, `*`, `/` and parentheses (no `eval`, decimal comma and `×`/`÷`/`−` supported), with an optional toggle to load the active child-support calculation as one expression (including `/ 12` in monthly view).
- Local persistence via `IndexedDB` (with in-memory fallback) using pseudonymized IDs (`parent_a`, `parent_b`, `child_1`) and no mandatory password workflow.
- Sharing via URL hash (`#s=z.<base64url(deflate-raw(json))>`), QR code (`errorCorrectionLevel: "L"`, 2500-char length guard, and JSON fallback), and strict JSON import/export.
- Separated UI i18n catalogs (`de`, `en`) and legal/jurisdiction disclaimers, plus compact country-period hooks (`c`, `cp`) prepared for later jurisdiction modules (no `lang` or `region` in share payloads).

## V2 Additions (Progressive / Backward-Compatible)

- **Ruleset adapter contract (`specs/v2-ruleset-adapter.md`):** Pure `RulesetAdapter` interface with `generic_v1` intact and a non-binding `at_stub` placeholder (no national legal formulas yet). Header and disclaimer show active `modelId` and optional local-only `region`.
- **Direct-to-child opt-in (`direct_to_child`):** Optional toggle (e.g. `19+` / own household) switches child support to two independent transfers (`parent_a → child_1`, `parent_b → child_1`) and hides the care-share slider.
- **Optional spousal support (`spousal`):** Collapsed opt-in section supporting post-child `income_diff_pct` or fixed `manual` annual amount, rendered as a separate flow card. Never nets transfers addressed to `child_1` against `parent_a ↔ parent_b` spousal support; an informative net strip appears only when both run between `parent_a` and `parent_b`.
- **Local-only Store Backup (JSON):** Separate backup download/restore including `localMeta.region` and `countryPeriods`, strictly rejected by share JSON importers so local-only metadata is never shared accidentally.
- **Backward-compatible `v: 1` → `v: 2`:** Default scenarios without V2-only options still export as compact `v: 1` payloads; V1 hashes/JSON upgrade cleanly on import.

Out of scope so far: backend services, authentication, OAuth/Google Sheets API sync, live P2P sync, and jurisdiction-specific legal/tax formulas.

## Repository Layout

- `specs.md` — V1 specification and payload contract.
- `specs/v2-ruleset-adapter.md` — V2 ruleset adapter, storage-only `region`, `direct_to_child`, and optional spousal support spec.
- `src/domain/` — Pure `generic_v1` engine, `RulesetAdapter` + `at_stub`, V2 types/migration/two-stage engine (`v2Types.ts`, `v2Migration.ts`, `v2Engine.ts`), validation, country-period normalization, arithmetic parser, and unit tests.
- `src/storage/` — Pseudonymized `IndexedDB` store with in-memory fallback, local-only Store Backup JSON helpers, and tests.
- `src/codec/` — V1 and V2 URL-hash codecs (`#s=z....`), 2500-char guard, SVG QR-code export (`errorCorrectionLevel: "L"`), strict JSON import/export, and roundtrip tests.
- `src/i18n/` — Separated UI catalogs (`de`, `en`) and legal/jurisdiction disclaimer catalogs.
- `src/components/` & `src/hooks/` — Single-screen progressive React UI, flow diagrams, share/QR/JSON modals, spartan calculator, and non-passive mouse-wheel hook.
- `.github/workflows/deploy-pages.yml` — CI test, build, and GitHub Pages deployment workflow.

## Development & Deployment

```bash
npm install
npm run dev        # Start local Vite dev server
npm test           # Run Vitest unit & roundtrip tests
npm run typecheck  # Run TypeScript check (tsc --noEmit)
npm run build      # Typecheck + build static bundle into dist/ (Vite base: "./")
```

Push to `main` to trigger `.github/workflows/deploy-pages.yml` (`npm ci`, `npm test`, `npm run build`, `actions/upload-pages-artifact`, and `actions/deploy-pages`). Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions**.

## License

MIT
