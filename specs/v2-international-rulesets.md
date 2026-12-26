# ShareSketch V2 — International Rulesets Specification

> **Status:** Implemented as non-binding orientation drafts (versioned `2025`/`2026` tables).
> **Disclaimer:** None of these adapters constitute legal or tax advice or replace official/court calculations.

## Overview

In addition to `generic_v1`, `at_stub`, and the DACH adapters (`at_v1`, `de_v1`, `ch_v1`), ShareSketch registers **24 international national-law orientation adapters** (**27 national models / 29 registered adapters total**), all loaded lazily on demand via `src/domain/rulesetRegistry.ts`.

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
| `es_v1` | ES | EUR | CGPJ *Tablas orientadoras* orientation, *mínimo vital* floor | — | IMV `Complemento de Ayuda para la Infancia` | `es_30` | `boe.es`, `poderjudicial.es`, `seg-social.es` |
| `nz_v1` | NZ | NZD | IRD Child Support Formula (living allowance, care-% → cost-% curve, `otherChildObligations`) | — | `Family Tax Credit` (IRD) | `nz_30` | `legislation.govt.nz`, `ird.govt.nz`, `workandincome.govt.nz` |
| `dk_v1` | DK | DKK | Familieretshuset *Normalbidrag* + income tiers (`7/7` = 0 DKK) | — | `Børne- og ungeydelse` | `dk_30` | `retsinformation.dk`, `familieretshuset.dk`, `borger.dk` |
| `se_v1` | SE | SEK | Försäkringskassan *schablonbelopp* & *förbehållsbelopp* | — | `Barnbidrag` | `se_30` | `riksdagen.se`, `forsakringskassan.se`, `domstol.se` |
| `no_v1` | NO | NOK | NAV *Kostnadsmodellen* & *bidragsevne* floor | — | `Barnetrygd` | `no_30` | `lovdata.no`, `nav.no` |
| `fi_v1` | FI | EUR | *Elatusapu* guidelines & *elatuskyky* reserve | — | Kela `Lapsilisä` | `fi_30` | `finlex.fi`, `oikeusministerio.fi`, `kela.fi` |
| `is_v1` | IS | ISK | Base *meðlag* + income-tiered *aukið meðlag* | — | `Barnabætur` | `is_30` | `althingi.is`, `island.is`, `tr.is` |
| `hr_v1` | HR | EUR | *Obiteljski zakon* minimal amounts (`17%/20%/22%` avg net wage, `otherChildObligations`) | — | `Doplatak za djecu` | `hr_30` | `zakon.hr`, `mrosp.gov.hr`, `mirovinsko.hr` |
| `ba_v1` | BA | BAM | *Porodični zakon* (`17%/20%/23%`, 50% cap) | `BA-BIH`, `BA-SRP`, `BA-BRC` | `Dječiji dodatak` | `ba_30` | `fbihvlada.gov.ba`, `narodnaskupstinars.net`, `fmrsp.gov.ba` |
| `rs_v1` | RS | RSD | *Porodični zakon RS* Art. 162 (`15–50%`, 50% cap) | — | `Dečiji dodatak` | `rs_30` | `paragraf.rs`, `minrzs.gov.rs`, `euprava.gov.rs` |
| `me_v1` | ME | EUR | *Porodični zakon CG* Art. 265 (`15–50%`, 50% cap) | — | `Dodatak za djecu` | `me_30` | `skupstina.me`, `gov.me` |
| `si_v1` | SI | EUR | *Družinski zakonik* proportional needs-and-resources sketch | — | `Otroški dodatek` | `si_30` | `pisrs.si`, `gov.si` |

## Shared Rules & Privacy Invariants

1. **Multi-parent fallback:** When a child has 3+ participating parents, all national adapters emit `multi_parent_national_fallback` and settle proportionally via `computeMultiParentFallbackChild`.
2. **`direct_to_child`:** Supported across all 24 international adapters; strictly separated from inter-parent and spousal flows.
3. **Other child obligations (`otherChildObligations`):** Preserved in privacy-scoped exports (`src/domain/scopedExport.ts`) for `at_v1`, `de_v1`, `li_v1`, `fr_v1`, `nl_v1`, `uk_v1`, `us_v1`, `ca_v1`, `au_v1`, `nz_v1`, and `hr_v1`.
4. **Local-only metadata:** Regional codes (`BE-WLG`, `IT-BZ`, `US-*`, `CA-*`, `AU-*`, `BA-*`), UI `lang`, draft `label`, and private Gross-to-Net records are **never** written into `#s=` URL hashes, QR codes, share JSON, or print QRs.
5. **Private Gross-to-Net engines (`src/domain/grossNet/`):** Native tax/contribution engines are available for **9 countries**: `AT` (`EUR`), `DE` (`EUR`), `CH` (`CHF`), `FR` (`EUR`), `NL` (`EUR`), `UK` (`GBP`), `US` (`USD`, editable `Head of Household`), `CA` (`CAD`), and `AU` (`AUD`); position currencies support all **13 currencies** (`EUR`, `CHF`, `GBP`, `USD`, `CAD`, `AUD`, `NZD`, `DKK`, `SEK`, `NOK`, `ISK`, `BAM`, `RSD`).
6. **Code splitting & locales:** Every adapter and table file lives under `src/domain/rulesets/` and is fetched strictly on demand via `loadV2RulesetAdapter(modelId)`. All **15 extra UI locales** (`fr`, `it`, `nl`, `lb`, `rm`, `es`, `da`, `sv`, `nb`, `fi`, `is`, `hr`, `bs`, `sr`, `sl`) are lazy-loaded via `src/i18n/localeLoader.ts`.
7. **Annual maintenance:** See [annual-table-updates.md](annual-table-updates.md).
