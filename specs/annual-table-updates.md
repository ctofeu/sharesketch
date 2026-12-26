# Annual Table Updates Checklist (`2027`+)

ShareSketch keeps all reference parameters in versioned year tables (`2025`, `2026`, …) with nearest-year fallback warnings (`table_year_fallback`). This checklist covers every file to review each year.

## 1. Child & Spousal Support Tables (`src/domain/rulesets/tables/`)

| Country | Model | Table File | Key Parameters to Review | Primary Official Source |
| --- | --- | --- | --- | --- |
| AT | `at_v1` | `atTables.ts` | `Regelbedarf`, `Familienbeihilfe`, `Schulstartgeld`, `Familienbonus Plus`, `Unterhaltsabsetzbetrag` | `ris.bka.gv.at`, `oesterreich.gv.at` |
| DE | `de_v1` | `deTables.ts` | `Düsseldorfer Tabelle` (Groups 1–15), `Kindergeld`, `Bedarfskontrollbetrag`, `Selbstbehalt` | `olg-duesseldorf.nrw.de`, `gesetze-im-internet.de` |
| CH | `ch_v1` | `chTables.ts` | Federal & cantonal `Familienzulagen`, `Grundbetrag` | `fedlex.admin.ch`, `bsv.admin.ch` |
| LI | `li_v1` | `liTables.ts` | `Regelbedarf`, `Familienzulagen` | `gesetze.li`, `ahv.li` |
| LU | `lu_v1` | `luTables.ts` | Subsistence floor, CAE `Allocation familiale` | `legilux.public.lu`, `cae.public.lu` |
| BE | `be_v1` | `beTables.ts` | Subsistence floor, national & `BE-WLG`/`BE-DG` `Kindergeld` | `ejustice.just.fgov.be`, `ostbelgienfamilie.be` |
| IT | `it_v1` | `itTables.ts` | Subsistence floor, INPS `Assegno Unico`, `IT-BZ` supplement | `normattiva.it`, `inps.it`, `familia.provincia.bz.it` |
| FR | `fr_v1` | `frTables.ts` | `RSA socle`, *Table de référence* rates, CAF `Allocations familiales` | `service-public.fr`, `caf.fr` |
| NL | `nl_v1` | `nlTables.ts` | *Tremanormen* `draagkracht` formula, `Kinderbijslag` | `rechtspraak.nl`, `svb.nl` |
| IE | `ie_v1` | `ieTables.ts` | Subsistence floor, DSP `Child Benefit` | `gov.ie`, `citizensinformation.ie` |
| MT | `mt_v1` | `mtTables.ts` | Subsistence floor, `Children’s Allowance` | `socialsecurity.gov.mt` |
| GB | `uk_v1` | `ukTables.ts` | CMS caps & rates, HMRC `Child Benefit` | `gov.uk` |
| US | `us_v1` | `usTables.ts` | Self-support reserve, IRS `Child Tax Credit`, state overrides | `acf.hhs.gov`, `irs.gov` |
| CA | `ca_v1` | `caTables.ts` | Federal Guidelines floor/rates, CRA `Canada Child Benefit` | `laws-lois.justice.gc.ca`, `canada.ca` |
| AU | `au_v1` | `auTables.ts` | Self-support amount, `FTB Part A` base rate | `servicesaustralia.gov.au` |
| ES | `es_v1` | `esTables.ts` | *Mínimo vital*, CGPJ orientation, *Complemento Infancia* | `poderjudicial.es`, `seg-social.es` |
| NZ | `nz_v1` | `nzTables.ts` | IRD living allowance, `Family Tax Credit` | `ird.govt.nz` |
| DK | `dk_v1` | `dkTables.ts` | *Normalbidrag*, *Børne- og ungeydelse* | `familieretshuset.dk`, `borger.dk` |
| SE | `se_v1` | `seTables.ts` | *Schablonbelopp*, *förbehållsbelopp*, *barnbidrag* | `forsakringskassan.se` |
| NO | `no_v1` | `noTables.ts` | *Kostnadsmodellen* costs, *bidragsevne*, *barnetrygd* | `nav.no` |
| FI | `fi_v1` | `fiTables.ts` | *Elatusapu* orientation, *elatuskyky*, *lapsilisä* | `kela.fi`, `oikeusministerio.fi` |
| IS | `is_v1` | `isTables.ts` | *Meðlag* base rate, *barnabætur* | `island.is`, `tr.is` |
| HR | `hr_v1` | `hrTables.ts` | Average net wage, *doplatak za djecu* | `mrosp.gov.hr`, `mirovinsko.hr` |
| BA | `ba_v1` | `baTables.ts` | Subsistence floor, *dječiji dodatak* | `fmrsp.gov.ba` |
| RS | `rs_v1` | `rsTables.ts` | Subsistence reserve, *dečiji dodatak* | `minrzs.gov.rs` |
| ME | `me_v1` | `meTables.ts` | Subsistence reserve, *dodatak za djecu* | `gov.me` |
| SI | `si_v1` | `siTables.ts` | Needs tiers, subsistence floor, *otroški dodatek* | `gov.si` |
| PL | `pl_v1` | `plTables.ts` | Min wage, subsistence floor, *Rodzina 800+* (non-deductible) | `isap.sejm.gov.pl`, `gov.pl` |
| CZ | `cz_v1` | `czTables.ts` | MSp age/count matrix, *kontrolní částka*, *přídavek na dítě* | `vyzivne.justice.cz`, `zakonyprolidi.cz` |
| SK | `sk_v1` | `skTables.ts` | *Životné minimum* (100% floor from 2027), *prídavok na dieťa* | `slov-lex.sk`, `employment.gov.sk` |
| HU | `hu_v1` | `huTables.ts` | Ptk. 15–25%, 50% cap, *családi pótlék* | `njt.hu`, `kormany.hu` |
| PT | `pt_v1` | `ptTables.ts` | Min wage, subsistence floor, *Abono de Família* | `diariodarepublica.pt`, `seg-social.pt` |
| GR | `gr_v1` | `grTables.ts` | Subsistence floor, *A21* allowance | `gov.gr`, `efka.gov.gr` |
| CY | `cy_v1` | `cyTables.ts` | Subsistence floor, *Επίδομα Τέκνου* | `cylaw.org`, `gov.cy` |
| RO | `ro_v1` | `roTables.ts` | Codul Civil 1/4–1/3–1/2 caps, *Alocație de stat* (non-deductible) | `legislatie.just.ro`, `mmuncii.ro` |
| BG | `bg_v1` | `bgTables.ts` | Min wage (EUR from 2026), 25% statutory floor | `lex.bg`, `mlsp.government.bg` |
| EE | `ee_v1` | `eeTables.ts` | § 101 base + 3% avg wage, *Lapsetoetus* | `riigiteataja.ee`, `sotsiaalkindlustusamet.ee` |
| LV | `lv_v1` | `lvTables.ts` | Min wage (25%/30% floor), *Ģimenes valsts pabalsts* | `likumi.lv`, `ugf.gov.lv` |
| LT | `lt_v1` | `ltTables.ts` | MMA benchmark (½ min wage), *Vaiko pinigai* | `e-tar.lt`, `sodra.lt` |

## 2. Private Gross-to-Net Tables (`src/domain/grossNet/tables.ts` & `euStandardTables.ts`)

Also update `EU_STANDARD_GROSS_NET_TABLES` in `src/domain/grossNet/euStandardTables.ts` for Wave 1–3 EU countries (`PL`, `CZ`, `SK`, `HU`, `PT`, `GR`, `CY`, `RO`, `BG`, `EE`, `LV`, `LT`), and keep `src/domain/countryRegistry.ts` synchronized for metadata/timezones/aliases.

Add a new year entry (e.g. `2027`) for each native engine:
- `AT_GROSS_NET_TABLES` (ESt brackets, ASVG/SVS HBGL, VAB/AVAB, Familienbonus Plus)
- `DE_GROSS_NET_TABLES` (EStG Grundfreibetrag & zones, BBG KV/PV/RV/AV, Zusatzbeitrag)
- `CH_GROSS_NET_TABLES` (AHV/ALV, BVG thresholds, Pillar 3a caps)
- `FR_GROSS_NET_TABLES` (IR brackets, 10% abattement cap, quotient familial ceiling)
- `NL_GROSS_NET_TABLES` (Box 1 brackets, AHK/AK, zelfstandigenaftrek)
- `UK_GROSS_NET_TABLES` (Personal Allowance, PAYE bands, Class 1/4 NI)
- `US_GROSS_NET_TABLES` (IRS brackets, Standard Deduction, SS wage base)
- `CA_GROSS_NET_TABLES` (Federal BPA & brackets, CPP YMPE, EI max insurable)
- `AU_GROSS_NET_TABLES` (ATO brackets, LITO, Medicare levy threshold)
- `ES_GROSS_NET_TABLES` (IRPF brackets, *mínimo personal*, employee SS & ceiling)
- `DK_GROSS_NET_TABLES` (AM-bidrag, personal allowance, bottom/top/middle tax)
- `SE_GROSS_NET_TABLES` (municipal/national tax, *grundavdrag*, *jobbskatteavdrag*, *brytpunkt*)
- `NO_GROSS_NET_TABLES` (*trygdeavgift*, *trinnskatt*, *minstefradrag*, *personfradrag*)
- `FI_GROSS_NET_TABLES` (national progressive tax, municipal average, TyEL/unemployment/health rates)
- `BE_GROSS_NET_TABLES` (RSZ/ONSS, tax-free allowance, progressive brackets, municipal surtax)
- `IT_GROSS_NET_TABLES` (INPS caps & rates, 3-tier IRPEF, employment credit, *addizionali*)
- `LU_GROSS_NET_TABLES` (social security cap, Class 1 progressive brackets, solidarity surcharge)
- `LI_GROSS_NET_TABLES` (AHV/IV/FAK/ALV, BVG coordination threshold, state + municipal surcharge)
- `IE_GROSS_NET_TABLES` (PAYE bands & credits, PRSI, USC brackets & exemption)
- `NZ_GROSS_NET_TABLES` (PAYE brackets, ACC Earners' Levy & cap)
- `MT_GROSS_NET_TABLES` (single progressive tax bands, Class 1/2 SSC cap)
- `IS_GROSS_NET_TABLES` (pension contribution, 3-tier combined state + municipal tax, personal credit)
- `HR_GROSS_NET_TABLES` (MIO pension cap, personal allowance, 2-tier income tax)
- `BA_GROSS_NET_TABLES` (FBiH employee/SE contributions, personal allowance, 10% flat tax)
- `RS_GROSS_NET_TABLES` (capped contributions, non-taxable allowance, payroll tax + annual surtax)
- `ME_GROSS_NET_TABLES` (Europe Now 2.0 PIO pension, 0%/9%/15% brackets)
- `SI_GROSS_NET_TABLES` (social contributions, general allowance, 5-tier *dohodnina*)

## 3. Update & Verification Procedure

1. Add the new year key (`2027`) to the affected table objects without removing historical years (`2025`, `2026`), so older shared scenarios stay reproducible.
2. Run unit tests, typecheck, and production build:
   ```powershell
   npm test
   if ($LASTEXITCODE -eq 0) { npm run build }
   ```
3. Run a quick security check:
   ```powershell
   npm audit
   ```
4. Bump `CACHE_NAME` in `public/sw.js` if asset caching strategy changes, and commit with a clear message (e.g. `data: add 2027 tax and child-support reference tables`).
