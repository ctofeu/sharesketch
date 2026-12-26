# ShareSketch V2 — International Rulesets Specification

> **Status:** Implemented as non-binding orientation drafts (versioned `2025`/`2026` tables).
> **Disclaimer:** None of these adapters constitute legal or tax advice or replace official/court calculations.

## Overview

In addition to `generic_v1`, `at_stub`, and the DACH adapters (`at_v1`, `de_v1`, `ch_v1`), ShareSketch registers **12 international national-law orientation adapters**, all loaded lazily on demand via `src/domain/rulesetRegistry.ts`.

| Model ID | Country | Currency | Core Child-Support Orientation | Local Region Overrides (never shared) | Child Benefit / Tax Measure | Spousal Sketch | Official Sources |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `li_v1` | LI | CHF | Percentage method (`§ 140 ABGB FL`), competing deductions, `Luxusgrenze`, `Existenzminimum` check | — | AHV-IV-FAK `Familienzulage` | `li_33` / `li_40` | `gesetze.li`, `ahv.li` |
| `lu_v1` | LU | EUR | Proportional needs-and-resources sketch (`Code civil LU`, no statutory table), subsistence floor | — | CAE `Allocation familiale` | `lu_33` | `legilux.public.lu`, `guichet.public.lu`, `cae.public.lu` |
| `be_v1` | BE | EUR | `Art. 203 CC` / *Methode Renard* orientation, subsistence floor | `BE-WLG` / `BE-DG` (Ostbelgien `Kindergeld`) | `Kindergeld` / `Allocations familiales` | `be_33` (max `1/3` net) | `ejustice.just.fgov.be`, `ostbelgienfamilie.be`, `famiwal.be` |
| `it_v1` | IT | EUR | Proportional `Art. 337-ter CC` sketch, subsistence floor | `IT-BZ` (South Tyrol `+70 EUR/mo` `Landeskindergeld`) | INPS `Assegno Unico` | `it_30` | `normattiva.it`, `inps.it`, `familia.provincia.bz.it` |
| `fr_v1` | FR | EUR | *Table de référence* (Ministère de la Justice) over *revenu disponible* above `RSA socle`, care tiers | — | CAF `Allocations familiales` (2+ kids) | `fr_30` | `legifrance.gouv.fr`, `service-public.fr`, `caf.fr` |
| `nl_v1` | NL | EUR | *Tremanormen* (`behoefte`, `draagkracht` w/ 30% `woonbudget`, `zorgkorting`) | — | SVB `Kinderbijslag` | `nl_30` | `wetten.overheid.nl`, `rechtspraak.nl`, `svb.nl` |
| `ie_v1` | IE | EUR | Proportional sketch (no statutory table), subsistence floor | — | DSP `Child Benefit` (`< 19`) | `ie_30` | `irishstatutebook.ie`, `citizensinformation.ie`, `gov.ie` |
| `mt_v1` | MT | EUR | Civil Code proportional sketch (no statutory table), subsistence floor | — | `Children’s Allowance` (`< 18`) | `mt_30` | `legislation.mt`, `socialsecurity.gov.mt`, `servizz.gov.mt` |
| `uk_v1` | GB | GBP | CMS Basic / Basic Plus / Flat-rate formula (`£156,000/yr` cap, shared-care bands, other children deduction) | — | HMRC `Child Benefit` | `uk_30` | `legislation.gov.uk`, `gov.uk` |
| `us_v1` | US | USD | State-law Income Shares default, self-support reserve | `US-CA`, `US-NY`, `US-TX`, `US-FL`, `US-IL`, `US-WA` | IRS `Child Tax Credit` (`< 17`) | `us_30` | `acf.hhs.gov`, `usa.gov`, `irs.gov` |
| `ca_v1` | CA | CAD | Federal Child Support Guidelines table orientation (`> CAD 14,400/yr`), s. 9 set-off (`≥ 40%` care), s. 7 childcare sharing | — | CRA `Canada Child Benefit` (`< 6` / `6–17`) | `ca_30` (SSAG sketch) | `laws-lois.justice.gc.ca`, `justice.gc.ca`, `canada.ca` |
| `au_v1` | AU | AUD | Services Australia 8-step formula (self-support `AUD 29,841` / `30,800`, care-% → cost-% curve, `< 13` / `13+`) | — | FTB Part A base rate (`< 18`) | `au_30` | `legislation.gov.au`, `servicesaustralia.gov.au` |

## Shared Rules & Privacy Invariants

1. **Multi-parent fallback:** When a child has 3+ participating parents, all national adapters emit `multi_parent_national_fallback` and settle proportionally via `computeMultiParentFallbackChild`.
2. **`direct_to_child`:** Supported across all 12 adapters; strictly separated from inter-parent and spousal flows.
3. **Other child obligations (`otherChildObligations`):** Preserved in privacy-scoped exports (`src/domain/scopedExport.ts`) for `at_v1`, `de_v1`, `li_v1`, `fr_v1`, `nl_v1`, `uk_v1`, `us_v1`, `ca_v1`, and `au_v1`.
4. **Local-only metadata:** Regional codes (`BE-WLG`, `IT-BZ`, `US-*`, `CA-*`, `AU-*`), UI `lang`, draft `label`, and private Gross-to-Net records are **never** written into `#s=` URL hashes, QR codes, share JSON, or print QRs.
5. **Private Gross-to-Net engines (`src/domain/grossNet/`):** Native tax/contribution engines are currently available for `AT` (`EUR`), `DE` (`EUR`), `CH` (`CHF`), `FR` (`EUR`), `NL` (`EUR`), `UK` (`GBP`), and `US` (`USD`); position currencies support `EUR`, `CHF`, `GBP`, `USD`, `CAD`, and `AUD`.
6. **Code splitting:** Every adapter and table file lives under `src/domain/rulesets/` and is fetched strictly on demand via `loadV2RulesetAdapter(modelId)`.
