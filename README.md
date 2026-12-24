# ShareSketch

Client-only scenario sketch calculator for income shares, care splits, and non-binding flow checks. Built for static hosting on GitHub Pages with pseudonymized local storage and shareable URL-hash, QR-code, and JSON exports.

> **Disclaimer:** V1 is a non-binding scenario and UI test tool. It does not provide legal advice, tax calculation, or official maintenance/child-support rulings.

## Scope (V1)

- Single-screen calculator for one reference year (`netAnnual` inputs, salary percentage shares per parent, care-split ratio).
- Visual cash-flow direction (`parent_a -> parent_b`, `parent_b -> parent_a`, or balanced), shown as annual total with optional `÷ 12` secondary reference.
- Care-split slider and permanent ratio/percentage inputs with presets (`50 / 50`, `2 / 5`, `4 / 3`, `70 / 30`, `100 / 0`, `0 / 100`), symmetric `>= 10` complement-to-100 auto-fill (suppressed when immediately editing the second field), and sum-preserving mouse-wheel scrolling.
- Mouse-wheel stepping on numeric fields, age-bracket selector, and slider (`wheel` with `passive: false`; `Shift` + scroll steps net income by `±1000`).
- Spartan single-field text calculator below the share bar supporting `+`, `-`, `*`, `/` and parentheses (no `eval`, decimal comma and `×`/`÷`/`−` supported), with an optional toggle to load the full `generic_v1` calculation as one expression (including `/ 12` in monthly view).
- Local persistence via `IndexedDB` (with in-memory fallback) using pseudonymized IDs (`parent_a`, `parent_b`, `child_1`) and no mandatory password workflow.
- Sharing via URL hash (`#s=z.<base64url(deflate-raw(json))>`), QR code (`errorCorrectionLevel: "L"`, 2500-char length guard, and JSON fallback), and strict JSON import/export.
- Separated UI i18n catalogs (`de`, `en`) and legal/jurisdiction disclaimers, plus compact country-period hooks (`c`, `cp`) prepared for later jurisdiction modules (no `lang` or `region` in share payloads).

Out of scope for V1: backend services, authentication, OAuth/Google Sheets API sync, live P2P sync, and jurisdiction-specific transfer or tax rules.

## Repository Layout

- `specs.md` — V1 specification and payload contract.
- `src/domain/` — Pure `generic_v1` calculation engine, schema validation, country-period normalization, arithmetic parser, and unit tests.
- `src/storage/` — Pseudonymized `IndexedDB` store with automatic in-memory fallback and tests.
- `src/codec/` — URL-hash codec (`#s=z....`), 2500-char guard, SVG QR-code export (`errorCorrectionLevel: "L"`), strict JSON import/export, and roundtrip tests.
- `src/i18n/` — Separated UI catalogs (`de`, `en`) and legal/jurisdiction disclaimer catalogs.
- `src/components/` & `src/hooks/` — Single-screen React UI, flow indicator, share/QR/JSON modals, spartan calculator, and non-passive mouse-wheel hook.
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
