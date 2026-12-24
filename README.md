# ShareSketch

Client-only scenario sketch calculator for income shares, care splits, and non-binding flow checks. Built for static hosting on GitHub Pages with pseudonymized local storage and shareable URL-hash, QR-code, and JSON exports.

> **Disclaimer:** V1 is a non-binding scenario and UI test tool. It does not provide legal advice, tax calculation, or official maintenance/child-support rulings.

## Scope (V1)

- Single-screen calculator for one reference year (`netAnnual` inputs, salary percentage shares per parent, care-split ratio).
- Visual cash-flow direction (`parent_a -> parent_b`, `parent_b -> parent_a`, or balanced).
- Local persistence via `IndexedDB` (with in-memory fallback) using pseudonymized IDs (`parent_a`, `parent_b`, `child_1`) and no mandatory password workflow.
- Sharing via URL hash (`#s=z.<base64url(deflate-raw(json))>`), QR code (with length guard and JSON fallback), and strict JSON import/export.
- Separated UI i18n catalogs (`en`, `de`) and compact country-period hooks (`c`, `cp`) prepared for later jurisdiction modules.

Out of scope for V1: backend services, authentication, OAuth/Google Sheets API sync, live P2P sync, and jurisdiction-specific transfer or tax rules.

## Repository Layout

- `SPECS.md` — V1 specification and payload contract.
- `src/engine/` — Pure `generic_v1` calculation logic and unit tests.
- `src/storage/` — `IndexedDB` store, fallback, and country-period normalization.
- `src/share/` — URL-hash codec, QR rendering, and JSON validation.
- `src/i18n/` — UI message catalogs and legal-disclaimer separation.
- `src/ui/` — Calculator view, flow indicator, and export controls.

## Development & Deployment

- Configure Vite with `base: "./"` for relative asset paths on GitHub Pages.
- Run unit tests and production build before deploying (`npm ci`, test runner, `npm run build` -> `dist/`).
- Deploy via GitHub Actions (`actions/upload-pages-artifact` and `actions/deploy-pages`).

## License

MIT
