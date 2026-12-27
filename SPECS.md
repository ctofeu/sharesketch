# SPECS.md — ShareSketch (V2)

## 1. Ziel & Scope
Statischer, client-only Ausgleichs- und Szenario-Rechner (**ShareSketch**) für **GitHub Pages**, gebaut mit Vite + React + TypeScript.

### Kernumfang (`generic_v1`)
- Einfacher, genereller Rechner für ein Betrachtungsjahr (Netto-Gesamtjahresbetrag rein, Ausgleichs-Gesamtjahresbetrag raus).
- Gehalts-Prozentteil je Elternteil + Betreuungsschlüssel als Pflichteingaben.
- Sofort sichtbare Flussrichtung (wer zahlt an wen, oder ausgeglichen).
- Lokale Speicherung in `IndexedDB` (pseudonymisiert, mit In-Memory-Fallback, ohne Passwort-Pflicht).
- Teilen via **URL-Hash**, **QR-Code** und striktem **JSON-Export/-Import**.
- Mehrsprachigkeit (i18n) für alle **28** Amtssprachen der unterstützten Länder (**`de`, `en`, `fr`, `it`, `nl`, `lb`, `rm`, `es`, `da`, `sv`, `nb`, `fi`, `is`, `hr`, `bs`, `sr`, `sl`, `pl`, `cs`, `sk`, `hu`, `ro`, `bg`, `pt`, `el`, `et`, `lv`, `lt`**) via Header-`<select>` und Browser-Spracherkennung, lokale regionale Gliederung und länderbezogene Rulesets (strikt ohne `lang` oder `region` im Share-Payload).

### Aktueller Funktionsumfang (reine V2-Codebasis)
- `RulesetAdapter`-Schnittstelle (`src/domain/rulesetAdapter.ts`, `specs/v2-ruleset-adapter.md`).
- **Mehrere Kinder (`child_1..8`)**, **mehrere Elternteile (`parent_a..f`)** für Patchwork und 3+ Co-Parenting, **Verhältnismodus** mit `In % umrechnen`, beliebiges Entfernen mit automatischer Umnummerierung.
- **Direktzahlung an das Kind (`direct_to_child`)** ohne Verrechnung gegen Ehegattenunterhalt.
- **Mehrere Ehegattenunterhalts-Ansprüche (`spousal` + `extraSpousals[]`, bis zu 6)** als eigene Tabs für beliebige 2er-Paare, strikt paarweise getrennt.
- **Optionales Geburtsdatum (`YYYY`, `YYYY-MM`, `YYYY-MM-DD`)** alternativ zur Altersgruppe.
- **Lokale Entwürfe (`IndexedDB`-Slots, bis zu 10)** mit Variantenvergleich und RAM-Undo/Redo je Entwurf.
- **Vorlagenbibliothek & anonymisierter (Teil-)Import (`partial: true`)** (siehe Abschnitt 9).
- **Länder-Adapter (`39` nationale Modelle — 100 % EU `27/27`, `40` registrierte Adapter inkl. `generic_v1`) mit versionierten Tabellen (`2025–2027` u. a. für `AT`/`DE`/`CH`/`PL`/`CZ`/`SK`/`HU`/`PT`/`BG`/`EE`/`LV`/`LT`, `2025–2026` für die übrigen)** — zentral gepflegt in `src/domain/countryRegistry.ts` (davon 22 kompakte Modelle über `src/domain/rulesets/declarativeRuleset.ts`, 17 tiefe Modelle als dedizierte Rulesets):
  - **AT (`at_v1`, EUR):** Prozentmethode, `Regelbedarf`, `Luxusgrenze`, Konkurrenzabzüge, Kontakte/Wechselmodell, unterhaltsneutraler **Familienbonus Plus** (inkl. Hinweis ab 2027 zur Aufteilung ab 4 J.) & **Unterhaltsabsetzbetrag** (OGH), **Anspannungsgrundsatz**, **Sonderbedarf** & **Selbsterhaltungsfähigkeit (18+)**.
  - **DE (`de_v1`, EUR):** `Düsseldorfer Tabelle` (15 Gruppen, inkl. offizieller **2027**-Tabelle), `Kindergeld`, aktiver `Bedarfskontrollbetrag`-Step-down, `Mangelfall` nach **Einsatzbetrag-Methode & Rangfolge (§ 1609 BGB: Minderjährige vor 18+)**, **Erwerbsobliegenheit** & **Mehr-/Sonderbedarf**.
  - **CH (`ch_v1`, CHF):** Zweistufige Methode (`BGE 147 III 265`) mit expliziter Aufschlüsselung **`Barunterhalt` vs. `Betreuungsunterhalt` & `Überschussanteil`** (Ergebnisansicht & Druckblatt), `Manko`-Schutz, `Familienzulagen` (Bund + **14 Kantone:** `CH-ZH`, `CH-GE`, `CH-ZG`, `CH-VD`, `CH-BS`, `CH-BE`, `CH-AG`, `CH-LU`, `CH-SG`, `CH-TI`, `CH-BL`, `CH-VS`, `CH-TG`, `CH-FR`), **Schulstufenmodell** (hypothetisches Einkommen) & **Art. 286 Abs. 3 ZGB**.
  - **LI (`li_v1`, CHF):** Prozentmethode (`§ 140 ABGB FL`), Konkurrenzabzüge, `Luxusgrenze`, `Existenzminimum`-Hinweis & **AHV-IV-FAK Familienzulagen** (`290 / 340 CHF/Mo`).
  - **LU (`lu_v1`, EUR):** Bedarfs- und leistungsfähigkeitsproportionale Skizze (`Code civil LU`, keine starre Tabelle), Orientierungs-Selbstbehalt & **CAE *Allocation familiale*** (`299,86 / 323,38 / 358,58 €/Mo`).
  - **BE (`be_v1`, EUR):** Einkommensproportionale `Art. 203 CC`-/Methode-Renard-Skizze, Orientierungs-Selbstbehalt & nationales bzw. lokales **Ostbelgien-Kindergeld** (`BE-WLG` / `BE-DG`: `190 / 260 €/Mo`).
  - **IT (`it_v1`, EUR):** Proportionale `Art. 337-ter CC`-Skizze, Orientierungs-Selbstbehalt, indikativer INPS *Assegno Unico* (`130 / 65 €/Mo`) & lokales **Südtiroler Landeskindergeld (`IT-BZ`)** (`+70 €/Mo`).
  - **FR (`fr_v1`, EUR):** *Table de référence* (Justizministerium) auf Basis *revenu disponible* über `RSA socle` (`635 / 646 €/Mo`), Betreuungsstufen (`réduit`/`classique`/`alterné`), Konkurrenzkinder & **CAF *Allocations familiales*** (ab 2 Kindern).
  - **NL (`nl_v1`, EUR):** *Tremanormen*-Skizze (`behoefte`, `draagkracht` inkl. 30 % `woonbudget`, `zorgkorting`), *draagkracht*-Deckelung & **SVB *Kinderbijslag***.
  - **IE (`ie_v1`, EUR):** Proportionale Bedarfs-/Leistungsfähigkeitsskizze (ohne gesetzliche Tabelle), Orientierungs-Selbstbehalt & **DSP *Child Benefit*** (`140 €/Mo`, `< 19`).
  - **MT (`mt_v1`, EUR):** Proportionale Civil-Code-Skizze (ohne gesetzliche Tabelle), Orientierungs-Selbstbehalt & ***Children’s Allowance*** (`< 18`).
  - **UK (`uk_v1`, GBP):** **Child Maintenance Service (CMS)** Basic / Basic Plus / Flat-Rate (`£156.000/Jahr`-Deckel, Betreuungsabschläge, weitere Kinder) & **HMRC *Child Benefit***.
  - **US (`us_v1`, USD):** Allgemeine *Income Shares*-Skizze + lokale Bundesstaatsrichtlinien (`US-TX`, `US-NY`, `US-CA`, `US-FL`, `US-IL`, `US-WA`), Self-Support-Reserve & **IRS *Child Tax Credit*** (`< 17`).
  - **CA (`ca_v1`, CAD):** Orientierung an den *Federal Child Support Guidelines* (`> CAD 14.400/Jahr`), s. 9 Set-off (`≥ 40 %`), s. 7 Betreuungskosten & **CRA *Canada Child Benefit*** (`< 6` / `6–17`).
  - **AU (`au_v1`, AUD):** Services Australia 8-Step-Formula (Self-Support `AUD 29.841`/`30.800`, Care-%→Cost-%-Kurve, `< 13`/`13+`) & **FTB Part A** Basisrate (`< 18`).
  - **Nationale Ehegattenunterhalts-Skizzen (`at_v1`, `de_v1`, `ch_v1`, `li_v1`, `lu_v1`, `be_v1`, `it_v1`, `fr_v1`, `nl_v1`, `ie_v1`, `mt_v1`, `uk_v1`, `us_v1`, `ca_v1`, `au_v1`):** Automatischer Modus passt sich dem Landesmodell an — **AT/LI** `33 %` / `40 %`, **DE** `45 %` / `50 %`, **CH** zweistufig (`50/50`-Überschuss + `Manko`), **LU** `33 %`, **BE** `33 %` (max. `1/3` Netto, `Art. 301 CC`), **IT/FR/NL/IE/MT/UK/US/CA/AU** `30 %`; Anzeige in Formular, Ergebnisansicht und Druckblatt.
  - **On-Demand-Lazy-Loading:** Alle **39 Landesadapter** (`src/domain/rulesetRegistry.ts`), `childBenefits.ts` sowie alle **26 Zusatzsprachen** als eigenständige per-Language-Lazy-Bundles in `src/i18n/locales/*.ts` und `src/i18n/locales/eu3/*.ts` (**`28` Sprachen gesamt**, `src/i18n/localeLoader.ts`) werden erst bei Bedarf nachgeladen. Details zu den internationalen Modellen: [specs/v2-international-rulesets.md](specs/v2-international-rulesets.md); jährliche Tabellenpflege: [specs/annual-table-updates.md](specs/annual-table-updates.md).
- **Privater Brutto-Netto-Rechner (`Brutto→Netto`, rein lokal, 39 / 39 native Engines):** Positionenbasiertes Modell für **alle 39 nationalen Modelle (100 % EU `27/27` + 12 Non-EU) und alle 17 Währungen** (davon 23 Länder über `src/domain/grossNet/standardEngine.ts` mit `legacyStandardTables.ts` + `euStandardTables.ts`, 16 länderspezifische Engines in `engine.ts`; getrenntes `localOnly`-Export-/Import-Format `sharesketch_gross_net_private`). Alle Brutto-Positionen laufen bewusst über **ein** Steuerland je Person — mit 28-sprachigem Hinweis (`src/i18n/grossNetForeignHint.ts`), im Ausland versteuerte Einkünfte direkt als „Netto“ (in beliebiger Währung) einzutragen; siehe [specs/v2-gross-net-calculator.md](specs/v2-gross-net-calculator.md).
- **Saubere Währungstrennung & opt-in EZB-Wechselkurse (17 Währungen):** **`EUR`, `CHF`, `GBP`, `USD`, `CAD`, `AUD`, `NZD`, `DKK`, `SEK`, `NOK`, `ISK`, `BAM`, `RSD`, `PLN`, `CZK`, `HUF`, `RON`** mit Mismatch-Schutz im Variantenvergleich, Multi-Währungs-Positionen (`fxRatesToEur`) sowie strikt freiwilligem Abruf von EZB-Tages- und Jahresdurchschnittskursen (`src/services/ecbFxRates.ts`, `api.frankfurter.dev`, `no-referrer`, `credentials: 'omit'`).
- **Opt-in-Beispielszenarien (`src/domain/exampleScenarios.ts`):** Kompakte Auswahl *„Beispiel laden…“* (`Residenzmodell`, `Wechselmodell`, `Patchwork`, per Undo rücknehmbar). Startzustand und *Zurücksetzen* bleiben strikt neutral (`0 / 0 % / 50-50`).
- **Nächste Altersstufe-Vorschau (`src/domain/ageTransitions.ts`):** Bei eingetragenem Geburtsdatum (`birth`) zeigen Ergebnispanel und A4-Druckblatt automatisch den nächsten altersabhängigen Stufenwechsel des aktiven Landesmodells (Alter & Zeitpunkt/Jahr).
- **1-Seiten-A4-Druck-/PDF-Ansicht mit Share-QR (`src/components/PrintSummarySheet.tsx`):** Kompakte `@media print`-Übersicht (Eltern, Kinder, Ergebnisse, CH-Aufschlüsselung, Sonderbedarf, Leistungen/Kind-Pool, Ehegatten-Skizzen, lokalisierte Hinweise & Haftungsausschluss) inkl. lazy generiertem, scanbarem Share-QR-Code (`#s=z.…`, `qrExport` bleibt separat gechunkt; ohne `lang`, lokale `region`/`label` oder private Brutto-Netto-Daten).
- **Optionaler Sonderbedarf / Mehrbedarf (`src/domain/specialNeeds.ts`):** Optionales Feld `specialNeedsAnnual` je Kind (alle Modelle, V2-Share & Teil-Import); einkommensanteilige Aufteilung (Gleichverteilungs-Fallback bei 0 Einkommen) strikt getrennt vom laufenden Kindesunterhalt in Ergebnisansicht und Druckblatt.
- **Dark Mode, Barrierefreiheit & Offline-PWA:** System-/manueller Theme-Umschalter (`Hell` / `Dunkel`, System-Default, rein lokal in `src/i18n/theme.ts`), Skip-Link, Modal-Fokus-Trap & Fokus-Rücksprung (`src/hooks/useDialogFocus.ts`), klare `:focus-visible`-Rahmen, weiße QR-Hintergründe, erzwungenes helles Drucklayout sowie statische PWA-Assets (`public/manifest.webmanifest`, `public/icon.svg`, `public/sw.js` mit `sharesketch-static-v4` und getrennten Navigations-Cache-Keys für `./index.html` und `./impressum.html` — strikt same-origin, Cross-Origin-Requests wie `api.frankfurter.dev` werden nie gecacht).
- **Werte-Übernahme (`national → generic_v1`):** Beim Wechsel von `at_v1`, `de_v1` oder `ch_v1` auf `generic_v1` übernimmt `carryOverNationalToGeneric` die effektiven bzw. impliziten Prozentanteile, das Land und die Währung (`EUR`/`CHF`).
- **Leistungen fürs Kind & alternativer Kind-Pool (`src/domain/childBenefits.ts`):** Aufschlüsselung aller aktiven staatlichen/steuerlichen Maßnahmen (AT `Familienbeihilfe`, `Geschwisterstaffelung`, `Kinderabsetzbetrag`, `Schulstartgeld`, `Familienbonus Plus`, `Unterhaltsabsetzbetrag`; DE `Kindergeld`; CH `Familienzulagen`) mit Auszahlungsempfänger (`benefitRecipient`, `taxCreditRecipient`) und optionaler Checkbox `childBenefitsPoolMode` (werden bei `false`/Standard nicht in den Payload geschrieben → kompakter V2-Share-Link).
- **Modal-Code-Splitting:** `GrossNetModal`, `QrModal`, `JsonImportModal`, `PromptLibraryModal` und `PrivacyLegalModal` werden per `React.lazy` / `Suspense` erst bei Bedarf nachgeladen.

Explizit **nicht** Teil des aktuellen Stands:
- Backend, Auth, OAuth/Google-Sheets-Sync, Live-P2P-Sync, automatische externe Requests ohne Klick.

## 2. UX & UI Anforderungen
- **Niederschwellig & schnell:** 1-Screen-Layout (Eingaben links/oben, Ergebnis & Fluss-Visualisierung rechts/unten).
- **Neutrale Defaults & Reset:** Start und „Zurücksetzen“ verwenden durchweg neutrale Werte (`year`: aktuelles Jahr, `careShareA: 0.5`, `netAnnual: 0`, `pct: 0`, `diffPct: 0`, `generic_v1`). Die rein lokale Erkennung über IANA-Zeitzone + `navigator.languages` (`src/i18n/detectCountry.ts`, ohne Geolocation-Popup, ohne externe Requests, nie in `#s=`) wählt lediglich Ausgangsland/Währung vor und bietet eine wegklickbare 1-Klick-Empfehlung zum passenden Landesmodell (Variante A).
- **Pflichtfelder & Steuerung im Generellen Rechner:**
  - Betrachtungsjahr direkt inline in der Überschrift `Eingaben (2026)` (editierbar + Mausrad).
  - Folder-Tabs für **Entwürfe**, **Kinder (`Kind 1..N`)** und **Ehegattenunterhalt (`1..N`)** mit `+`-Schaltflächen und `×` zum Entfernen.
  - Je Elternteil (`parent_a..f`): Netto-Gesamtjahresbetrag (`>= 0`), Prozentteil für das Kind (`0..100 %`); bei >2 Eltern Participation-Checkbox links oben und automatisches Einklappen nicht beteiligter Elternkarten.
  - Betreuungsschlüssel (2 Eltern): Slider + permanente Verhältnis-/Prozent-Felder mit symmetrischer Komplement-zu-100-Regel (`>= 10` und `<= 100`, Unterdrückung beim zweiten Feld), Presets `50 / 50`, `2 / 5`, `4 / 3`, `70 / 30`, `100 / 0`, `0 / 100` und summenerhaltendem Mausrad-Scroll.
  - Betreuungsschlüssel (3+ Eltern): Verhältnismodus mit `In % umrechnen` und `Gleichmäßig`.
- **Visuelle Flussrichtung:**
  - Eindeutige Zustände je Anspruch (`parent_x → parent_y`, `direct_to_child`, `ausgeglichen (0 €)`).
  - Gesamtjahresbetrag primär, optionaler Toggle auf `÷ 12` nur als sekundäre Anzeige.
  - Bei mehreren Kindern zeigen die Elternkarten unter **„Ausgleich (alle Kinder)“** die tatsächlichen Zahlungsflüsse (`zahlt` / `erhält`), nicht nur Brutto-Beiträge inkl. Naturalunterhalt.
- **Share/Export-Leiste & Backup:**
  - `Vorlagen / Prompts`, `JSON exportieren`, `JSON importieren` (vollständig oder `partial: true`), `URL-Link kopieren` (`#s=...`), `QR-Code anzeigen`, `Drucken / PDF` (1-Seiten-A4-Ansicht inkl. Share-QR).
  - **Optionaler Export-Fokus (`src/domain/scopedExport.ts`):** Erscheint nur bei Szenarien mit mehreren Kindern, Zusatz-Eltern oder Ehegattenunterhalt. Ermöglicht den gefilterten Export für **ein einzelnes Kind** (ohne andere Kinder, unbeteiligte Eltern und Ehegattenunterhalt) oder **ein Elternteil** (nur gemeinsame Kinder und direkte Ehegattenansprüche dieses Elternteils). IDs werden anonymisiert neu nummeriert (`parent_a..`, `child_1..`); gilt konsistent für JSON, URL, QR und A4-Druck (ohne Entwurfs-`label`). In `at_v1`/`de_v1`/`li_v1` fließen ausgeblendete Kinder anonym als Anzahl `otherChildObligations` ein.
  - Getrenntes **lokales Store-Backup (JSON)** (standardmäßig eingeklappt; stets vollständig inkl. lokaler Region/Bezeichnung, vom Share-Importer strikt abgelehnt).
- **Spartanischer Taschenrechner (unterhalb der Share/Export-Leiste):**
  - Einzeilige Texteingabe (`+`, `-`, `*`, `/`, Klammern, Dezimalkomma, `×`/`÷`/`−`, ohne `eval`), optionales Laden der aktuellen Ergebnis-Rechnung als ein Term.

## 3. Generelles Rechenmodell (`generic_v1`)
Für ein Kind im Betrachtungsjahr:
- `contributionA = netAnnualA * (pctA / 100)`
- `contributionB = netAnnualB * (pctB / 100)`
- `totalDemand = contributionA + contributionB`
- `expectedByCareA = totalDemand * careShareA`
- `expectedByCareB = totalDemand * careShareB`
- `deltaA = contributionA - expectedByCareA` (positiv: `parent_a` zahlt an `parent_b`; negativ: `parent_b` zahlt an `parent_a`; `0`: ausgeglichen).

Hinweis im UI: Das Modell dient nur zum Testen von Proportionen und UI/UX; Abweichungen durch Einkommensgefälle, Naturalunterhalt, Transferleistungen oder Landesrecht sind in `generic_v1` nicht abgebildet.

## 4. Datenschutz, Pseudonymisierung & technische Grenzen (DSGVO / revDSG)
- **Client-only ohne Tracking:** Keine Server-Übertragung von Szenariodaten, keine Cookies, keine Analytics/Telemetrie, keine externen Laufzeit-Skripte oder Webfonts. `<meta name="referrer" content="no-referrer" />` ist aktiv.
- **Optionaler EZB-Wechselkursabruf (Opt-in):** Ohne expliziten Klick erfolgt kein externer Request. Erst nach Klick auf *„EZB-Tageskurs laden“* bzw. *„EZB-Ø JJJJ“* ruft der Browser öffentliche EZB-Referenzkurse über `api.frankfurter.dev` ab (`referrerPolicy: 'no-referrer'`, `credentials: 'omit'`, keinerlei Einkommens- oder Szenariodaten).
- **Private Brutto-Netto-Daten strikt getrennt:** Im eigenen IndexedDB-Store `gross_net_private` (`DB_VERSION = 2`) gespeichert; niemals in `#s=`, QR-Codes, Share-JSON oder Standard-Backup enthalten. Share-Importer weisen `sharesketch_gross_net_private` strikt ab.
- **Hosting-Hinweis (GitHub Pages):** Beim reinen Abruf der statischen Dateien verarbeitet der Hostinganbieter (GitHub) technisch bedingt übliche Server-Logs (z. B. IP-Adresse, Zeitstempel).
- **URL-Fragment (`#s=...`) — Chancen & Grenzen:** Nach RFC 3986 wird das Fragment (`#s=z....`) beim Browser-Request nicht an den Server übertragen. **Aber:** Geteilte Links verbleiben im Browser-Verlauf, in Messenger-/E-Mail-Verläufen und in Screenshots. Es gibt kein serverseitiges Zurückrufen geteilter Links.
- **Pseudonymisierung & strikte Allowlist:**
  - Keine Klarnamen, Adressen, VSNR/SVNR/AHV-Nummern, Steuernummern oder IBANs.
  - IDs nur als `parent_a..f`, `child_1..8`.
  - Der strikte JSON-/URL-Importer lehnt unbekannte Felder sowie `lang`, `region`, `fullName`, `iban` etc. ab.
- **Datensparsamkeit beim Geburtsdatum:** `ageBracket` (`0-2`, `3-9`, `10-18`, `19+`) oder reines Geburtsjahr (`YYYY`) genügen in den meisten Fällen. Monat/Tag (`YYYY-MM`, `YYYY-MM-DD`) werden im Share-Link mitübertragen und tragen bei kleinen Haushalten ein erhöhtes Re-Identifikationsrisiko; die UI zeigt dafür einen expliziten Hinweis.
- **Lokale Metadaten strikt getrennt:** `region` (z. B. `AT-9`, `DE-BY`, `CH-ZH`), Entwurfs-`label` und `lang` verlassen das Gerät in keinem Share-Link/QR/Share-JSON.
- **Löschrecht / 1-Klick-Bereinigung:** Im Dialog **„Datenschutz & Rechtliches“** können alle lokal gespeicherten Entwürfe, privaten Brutto-Netto-Daten und der lokale FX-Cache in einem Schritt gelöscht werden (`store.clear()`, `grossNetStore.clear()`, `clearFxRateCache()`).
- **Nutzung externer KI-/LLM-Dienste mit eigenen Dokumenten:** ShareSketch selbst lädt keine Dokumente hoch. Wer die Prompt-Vorlagen (Abschnitt 9) mit einem externen LLM nutzt, sollte Klarnamen, Adressen, Ausweis-/Steuernummern und Bankdaten **vor dem Hochladen schwärzen**.

## 5. Rechtliche Hinweise & Haftungsausschluss
- **Unverbindliche Szenario-Skizze:** *Szenario-Entwurf (unverbindlich) — kein Rechtsrat, keine behördliche oder gerichtliche Berechnung.*
- **Keine Rechtsberatung:** ShareSketch erbringt keine Rechts-, Steuer- oder Unternehmensberatung (kein Verstoß gegen RDG DE / RAO AT / BGFA CH).
- **Keine Gewähr:** Referenzwerte und Landesadapter (alle 39 nationalen Modelle) ersetzen weder Gesetzestext, noch behördliche/gerichtliche Einzelfallprüfung, noch anwaltliche Beratung.
- **Haftung:** Die Nutzung erfolgt auf eigenes Risiko; konkrete Unterhaltsansprüche hängen stets von Einzelfallumständen ab.
- **Impressum (`public/impressum.html`):** Statische Impressumsseite nach § 5 ECG / § 25 MedienG (AT) mit `<meta name="robots" content="noindex, nofollow, noarchive">`, im Footer und im Datenschutz-Dialog mit `rel="noopener noreferrer nofollow"` verlinkt. Betreiberdaten werden bewusst nicht in `index.html` oder JS-Bundles eingebunden.

## 6. Offizielle Gesetzgeber- & Behörden-Links (alle 39 Landesmodelle)
Diese offiziellen Quellen sind auch in der App (Ergebnis-Disclaimer und Dialog „Datenschutz & Rechtliches“) mit `target="_blank" rel="noopener noreferrer"` verlinkt:

| Land | Thema / Norm | Offizielle Quelle |
| --- | --- | --- |
| **AT** | Kindesunterhalt (`ABGB § 231`) | [RIS — ABGB § 231](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001622&Paragraf=231) |
| **AT** | Ehegesetz (`EheG`) | [RIS — Ehegesetz](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001871) |
| **AT** | Bürgerinfo Unterhalt / Alimente | [oesterreich.gv.at — Unterhalt](https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html) |
| **DE** | Unterhaltspflicht (`BGB §§ 1601 ff.`) | [BMJ — BGB § 1601](https://www.gesetze-im-internet.de/bgb/__1601.html) |
| **DE** | Kindergeld-Anrechnung (`BGB § 1612b`) | [BMJ — BGB § 1612b](https://www.gesetze-im-internet.de/bgb/__1612b.html) |
| **DE** | Düsseldorfer Tabelle | [OLG Düsseldorf — Düsseldorfer Tabelle](https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/) |
| **CH** | Kindesunterhalt (`ZGB`, SR 210) | [Fedlex — ZGB (SR 210)](https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de) |
| **CH** | Familienzulagen (`FamZG`, SR 836.2) | [Fedlex — FamZG (SR 836.2)](https://www.fedlex.admin.ch/eli/cc/2008/756/de) |
| **CH** | Fachinfo Familienzulagen | [BSV — Familienzulagen](https://www.bsv.admin.ch/bsv/de/home/sozialversicherungen/famz.html) |
| **LI** | Kindesunterhalt (`ABGB FL`) | [gesetze.li — ABGB FL](https://www.gesetze.li/konso/1003.001) |
| **LI** | Ehegesetz (`EheG FL`) | [gesetze.li — EheG FL](https://www.gesetze.li/konso/1974.020) |
| **LI** | Familienzulagen (`AHV-IV-FAK`) | [ahv.li — Familienzulagen](https://www.ahv.li/fak/familienzulagen) |
| **LU** | Zivilgesetzbuch (`Code civil LU`) | [Legilux — Code civil LU](https://legilux.public.lu/eli/etat/leg/code/civil) |
| **LU** | Unterhalt / *Pension alimentaire* | [guichet.public.lu — Unterhalt](https://guichet.public.lu/de/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html) |
| **LU** | Familienzulage (`CAE`) | [CAE — Allocation familiale](https://cae.public.lu/de/allocations/allocation-familiale.html) |
| **BE** | Unterhaltsbeitrag (`Art. 203 CC`) | [eJustice — Code civil BE](https://www.ejustice.just.fgov.be/) |
| **BE** | Kindergeld Ostbelgien (`DG`) | [ostbelgienfamilie.be](https://ostbelgienfamilie.be/) |
| **BE** | Familienzulagen (`Famiwal`) | [famiwal.be](https://www.famiwal.be/) |
| **IT** | Zivilgesetzbuch (`Codice Civile`) | [Normattiva — Codice Civile](https://www.normattiva.it/) |
| **IT** | Familienleistung (`Assegno Unico`) | [INPS — Assegno Unico](https://www.inps.it/) |
| **IT** | Südtiroler Landeskindergeld (`IT-BZ`) | [Provinz Bozen — Familie](https://familia.provincia.bz.it/) |
| **FR** | Zivilgesetzbuch (`Code civil FR`) | [Légifrance — Code civil](https://www.legifrance.gouv.fr/) |
| **FR** | Unterhalt / *Table de référence* | [service-public.fr — Pension alimentaire](https://www.service-public.fr/particuliers/vosdroits/F991) |
| **FR** | Familienzulagen (`CAF`) | [caf.fr — Allocations familiales](https://www.caf.fr/) |
| **NL** | Zivilgesetzbuch (`BW Boek 1`) | [wetten.overheid.nl](https://wetten.overheid.nl/) |
| **NL** | Richtlinien (*Tremanormen*) | [rechtspraak.nl](https://www.rechtspraak.nl/) |
| **NL** | Kindergeld (`SVB Kinderbijslag`) | [svb.nl — Kinderbijslag](https://www.svb.nl/) |
| **IE** | Gesetze (`Irish Statute Book`) | [irishstatutebook.ie](https://www.irishstatutebook.ie/) |
| **IE** | Unterhaltsinfo (`Citizens Information`) | [citizensinformation.ie — Maintenance](https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/) |
| **IE** | Kindergeld (`DSP Child Benefit`) | [gov.ie — Child Benefit](https://www.gov.ie/en/service/f14140-child-benefit/) |
| **MT** | Gesetze (`Legislation Malta`) | [legislation.mt](https://legislation.mt/) |
| **MT** | Sozialleistungen (`Children’s Allowance`) | [socialsecurity.gov.mt](https://socialsecurity.gov.mt/) |
| **MT** | Bürgerportal (`servizz.gov.mt`) | [servizz.gov.mt](https://www.servizz.gov.mt/) |
| **GB** | Gesetze (`legislation.gov.uk`) | [legislation.gov.uk](https://www.legislation.gov.uk/) |
| **GB** | Kindesunterhalt (`CMS`) | [gov.uk — Child maintenance](https://www.gov.uk/calculate-child-maintenance) |
| **GB** | Kindergeld (`HMRC Child Benefit`) | [gov.uk — Child Benefit](https://www.gov.uk/child-benefit) |
| **US** | Bundesinfo (`ACF Child Support`) | [acf.hhs.gov/css](https://www.acf.hhs.gov/css) |
| **US** | Bürgerportal (`usa.gov`) | [usa.gov — Child support](https://www.usa.gov/child-support) |
| **US** | Steuergutschrift (`IRS Child Tax Credit`) | [irs.gov — Child Tax Credit](https://www.irs.gov/credits-deductions/individuals/child-tax-credit) |
| **CA** | Bundesrichtlinien (*Guidelines*) | [laws-lois.justice.gc.ca](https://laws-lois.justice.gc.ca/) |
| **CA** | Kindesunterhalt (`justice.gc.ca`) | [justice.gc.ca — Child support](https://www.justice.gc.ca/eng/fl-df/child-enfant/) |
| **CA** | Familienleistung (`CRA CCB`) | [canada.ca — Canada Child Benefit](https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html) |
| **AU** | Gesetze (`legislation.gov.au`) | [legislation.gov.au](https://www.legislation.gov.au/) |
| **AU** | Kindesunterhalt & `FTB Part A` | [servicesaustralia.gov.au — Child support](https://www.servicesaustralia.gov.au/child-support) |
| **ES** | Tablas orientadoras (`CGPJ`), `IMV` | [BOE (ES)](https://www.boe.es/) · [CGPJ: Tablas](https://www.poderjudicial.es/) · [Seguridad Social](https://www.seg-social.es/) |
| **NZ** | IRD Child Support Formula | [NZ Legislation](https://www.legislation.govt.nz/) · [IRD: Child support](https://www.ird.govt.nz/child-support) · [Work and Income](https://www.workandincome.govt.nz/) |
| **DK** | Normalbidrag / Børnebidrag | [Retsinformation](https://www.retsinformation.dk/) · [Familieretshuset](https://familieretshuset.dk/) · [borger.dk](https://www.borger.dk/) |
| **SE** | Underhållsbidrag & Barnbidrag | [Riksdagen](https://www.riksdagen.se/) · [Försäkringskassan](https://www.forsakringskassan.se/) · [Domstol.se](https://www.domstol.se/) |
| **NO** | Kostnadsmodellen & Barnetrygd | [Lovdata](https://lovdata.no/) · [NAV: Barnebidrag](https://www.nav.no/barnebidrag) |
| **FI** | Elatusapu & Kela Lapsilisä | [Finlex](https://www.finlex.fi/) · [Oikeusministeriö](https://oikeusministerio.fi/) · [Kela: Lapsilisä](https://www.kela.fi/lapsilisa) |
| **IS** | Meðlag & Barnabætur | [Alþingi](https://www.althingi.is/) · [Ísland.is](https://island.is/) · [Tryggingastofnun](https://www.tr.is/) |
| **HR** | Obiteljski zakon & Doplatak za djecu | [Zakon.hr](https://www.zakon.hr/) · [MROSP](https://mrosp.gov.hr/) · [HZMO](https://www.mirovinsko.hr/) |
| **BA** | Porodični zakon (FBiH/RS/Brčko) | [FBiH Government](https://fbihvlada.gov.ba/) · [RS Assembly](https://www.narodnaskupstinars.net/) · [FMRSP](https://fmrsp.gov.ba/) |
| **RS** | Porodični zakon (Art. 162) | [Paragraf.rs](https://www.paragraf.rs/) · [MinRZS](https://www.minrzs.gov.rs/) · [eUprava](https://euprava.gov.rs/) |
| **ME** | Porodični zakon CG (Art. 265) | [Skupština CG](https://www.skupstina.me/) · [Gov.me](https://www.gov.me/) |
| **SI** | Družinski zakonik | [PISRS](https://www.pisrs.si/) · [Gov.si](https://www.gov.si/) |
| **PL** | KRO Art. 133–135 & Rodzina 800+ | [ISAP Sejm](https://isap.sejm.gov.pl/) · [Gov.pl](https://www.gov.pl/) |
| **CZ** | Doporučující tabulka MSp | [MSp výživné](https://vyzivne.justice.cz/) · [Zákony](https://www.zakonyprolidi.cz/) |
| **SK** | Zákon o rodine | [Slov-Lex](https://www.slov-lex.sk/) · [MPSVR SR](https://www.employment.gov.sk/) |
| **HU** | Ptk. 4:218 § | [NJT](https://njt.hu/) · [Kormány.hu](https://kormany.hu/) |
| **PT** | Código Civil Art. 2003 & Abono | [DRE](https://diariodarepublica.pt/) · [Seg. Social](https://www.seg-social.pt/) |
| **GR** | ΑΚ 1485–1504 & A21 | [Gov.gr](https://www.gov.gr/) · [e-EFKA](https://www.efka.gov.gr/) |
| **CY** | N. 216/1990 & Επίδομα Τέκνου | [CyLaw](https://www.cylaw.org/) · [Gov.cy](https://www.gov.cy/) |
| **RO** | Codul Civil Art. 529 & Alocație | [Legislație](https://legislatie.just.ro/) · [MMSS](https://mmuncii.ro/) |
| **BG** | Family Code чл. 142 (EUR ab 2026) | [Lex.bg](https://lex.bg/) · [MLSP](https://www.mlsp.government.bg/) |
| **EE** | Perekonnaseadus § 101 | [Riigi Teataja](https://www.riigiteataja.ee/) · [Social Insurance Board](https://sotsiaalkindlustusamet.ee/) |
| **LV** | Civillikums 179. pants | [Likumi.lv](https://likumi.lv/) · [UGF](https://www.ugf.gov.lv/) |
| **LT** | Civilinis kodeksas 3.192 str. | [e-TAR](https://www.e-tar.lt/) · [Sodra](https://www.sodra.lt/) |

## 7. Datenformat & Export/Import
- **Reines V2-Format (`v: 2`):** Unterstützt `children[]`, `extraParents[]`, `birth`, `payoutMode`, `spousal` und `extraSpousals[]` (siehe `src/domain/v2Types.ts` und [specs/v2-ruleset-adapter.md](specs/v2-ruleset-adapter.md)); V1-Altlasten (`engine.ts`, `shareCodec.ts`, `V1ScenarioPayload`) wurden entfernt.
- **URL-Export (`src/codec/v2ShareCodec.ts`):** Eigenständiger V2-Codec mit `#s=z.<base64url(deflate-raw(json))>`, hartem Limit `2500` Zeichen; bei Überschreitung wird `cp` gekürzt bzw. auf JSON-Export verwiesen.
- **QR-Export:** Nutzt dieselbe URL (`errorCorrectionLevel: "L"`).
- **JSON-Import:** Strikte Schema-Validierung für `v: 2` und `partial: true` (inkl. automatischem Entfernen optionaler Markdown-Codefences).

## 8. Lokale Persistenz & GitHub Pages
- `IndexedDB` (`sharesketch_v1`, `DB_VERSION = 2` mit Object Stores `scenarios` und `gross_net_private`) mit automatischem In-Memory-Fallback.
- Statischer Build (`npm run build` -> `dist/`), relative Base-Path-Konfiguration (`./`), Deployment via GitHub Actions (`.github/workflows/deploy-pages.yml`).

## 9. Vorlagenbibliothek & anonymisierter (Teil-)Import (`partial: true`)
Nutzer können über den Button **„Vorlagen / Prompts“** geprüfte Prompt-Vorlagen in allen **28** unterstützten Sprachen kopieren, um eigene Dokumente (Steuerbescheid, Lohnzettel, Scheidungsurkunde/Vergleich, Betreuungskalender oder Freitext) in einem externen KI-Assistenten in **anonymisiertes, generalisiertes JSON** zu überführen:
1. **Einkommensnachweis → Elternteil (`income_doc`):** Erzeugt `partial: true` für das gewählte Ziel-Elternteil (`parent_a`, `parent_b`, `parent_c`, …).
2. **Scheidungsurkunde / Vergleich (`divorce_agreement`):** Erzeugt `partial: true` mit `children[]` und optional `spousals[]`.
3. **Betreuungskalender (`care_calendar`):** Erzeugt `partial: true` mit `careShareA` bzw. `parentShares`.
4. **Vollständiges Szenario (`full_scenario`):** Erzeugt ein komplettes `v: 2`-JSON.
5. **Privat: Brutto→Netto (`gross_net_private`):** Erzeugt ein strikt lokales `sharesketch_gross_net_private`-JSON (`positions[]`, `localOnly: true`) für ein einzelnes Elternteil — niemals zum Teilen.

### Teil-Import-Format (`V2PartialImportPayload`)
```json
{
  "v": 2,
  "partial": true,
  "year": 2026,
  "parents": { "parent_a": { "netAnnual": 48000 } },
  "children": [{ "id": "child_1", "birth": "2016-07", "careShareA": 0.5 }],
  "spousals": [{ "enabled": true, "mode": "manual", "manualAnnual": 2400, "manualPayer": "parent_a" }]
}
```
- **Strikte Merge-Validierung (`src/domain/partialImport.ts`):** Nur explizit erlaubte Schlüssel; PII-Felder (`name`, `fullName`, `iban`, `address`, `lang`, `region`) werden abgewiesen. Nach dem Zusammenführen mit dem aktiven Entwurf wird das Ergebnis erneut durch `validateV2ScenarioPayload` geprüft.

## 10. Akzeptanzkriterien & Testfälle
- **Transparenz & Quellcode-Nachprüfbarkeit:** Jede der **39** nationalen Jahrestabellen exportiert ein schlankes `TABLE_META` (`legalBasis`, `sourceUrl`, `status: 'orientation_estimate'`, `modelDepth: 'statutory_table' | 'guideline_formula' | 'proportional_heuristic'`, `asOf`, geprüft in `tableConsistency.test.ts` & `rulesetGoldenCases.test.ts`); Ergebnispanel und Brutto-Netto-Modal verlinken direkt auf die GitHub-Tabellendatei (`src/domain/rulesets/tableMeta.ts`). Alle **27 EU-Mitgliedstaaten (100 % EU)** besitzen ein eigenes Landesmodell (BG nutzt `EUR` ab `2026-01-01`). `coreReferenceCases.test.ts` prüft dokumentierte Beispielrechnungen für `AT`, `DE` und `CH` (inkl. `2027`).
- **Multi-Tab-Hinweis & statische Meta-Tags:** `src/storage/tabSync.ts` (`BroadcastChannel`) warnt offene Zweit-Tabs mit 1-Klick-*„Neu laden“* vor stillen IndexedDB-Überschreibungen; `index.html` enthält statische `description`/`og:*`-Meta-Tags ohne externe Requests; `public/sw.js` nutzt `sharesketch-static-v4` (inkl. `./impressum.html`-Precache & getrennter Navigations-Cache-Keys).
- **Datensparsame Hash-Kurzlinks (`src/codec/presetHash.ts`):** `#land` / `#modell` (`#at`, `#de`, `#ch/fr`, `#pl/pl`, `#cz/cs`, `#generic/en`, `#/fr` nur Sprache) nutzen Lesezeichen-Logik (letzten passenden Entwurf öffnen, sonst letzten leeren wiederverwenden, sonst neuen anlegen bis max. 10). Suffix `/new` (`#at/new`, `#ch/fr/new`, `#/new`) garantiert ein leeres Formular ohne doppelte Leer-Tabs. `#s=…` hat immer Vorrang; Fragmente werden nie an Server-Logs gesendet.
- **Unit-Tests & E2E/SSR-Smoke-Tests (`npm test`):** `generic_v1`, V2-Engine & **39 nationale Adapter** (100 % EU `27/27` + 12 Non-EU), Altersstufen-Vorschau (`ageTransitions.test.ts`), Tabellen-Konsistenz-Suite (`tableConsistency.test.ts`), Golden-Fixture-Runner (`rulesetGoldenCases.test.ts`), Praxisfall-Walkthroughs (`realWorldWalkthrough.test.tsx`), Lazy-Loader-Tests (`lazyLoaders.test.ts`), Opt-in-Beispielszenarien (`exampleScenarios.test.ts`), `specialNeeds.ts`, `scopedExport.ts`, privater positionenbasierter Brutto-Netto-Rechner (**39 / 39 Engines** inkl. **17 Währungen**), opt-in EZB-FX-Client (gemockt), V2-Validierung, Geburtsdatum, Mutationen, Taschenrechner, Teil-Import, Variantenvergleich, Roundtrips (`#s=z....` + QR), Hash-Kurzlinks (`presetHash.test.ts`), Store & Backup, **28 voll lokalisierte Amtssprachen inkl. Prompt-Bibliothek** (`62` Testdateien / `272` Tests, inkl. `WheelNumberInput.test.ts`, `countryRegistry.test.ts`, `grossNetParity.test.ts`, `legacyRulesetParity.test.ts`) sowie `src/__tests__/e2eSmoke.test.tsx`.
- **Browser-E2E-Smoke-Tests (`npm run test:e2e`, CI-integriert):** Playwright Chromium (`e2e/smoke.spec.ts` gegen `vite preview` / `dist/`, **20 Tests**) prüft u. a. neutralen Start + Beispiel + Undo, Lazy-Loading von Landesmodellen & Sprachen ohne `lang`/`region`-Leak im `#s=`-Hash, privaten Brutto-Netto-Rechner, Mobile (`320×640`) & Dark Mode, Scoped Export, Patchwork & Ehegattenunterhalt, QR & `@media print`, Fokus-Trap, Markdown-fenced Partial-JSON-Import, lokale Zeitzonen-Empfehlung, Clipboard-Fallback & Web Share API, Hash-Kurzlinks & isoliertes Undo, Multi-Tab-`BroadcastChannel`-Hinweis, automatischen `@axe-core/playwright`-WCAG-Scan (Hell & Dunkel) sowie Flow `20` (`#pl/pl`, `pl_v1`/`PLN`, `cz_v1`/`CZK`, `ee_v1`/`EUR`).
- **UX- & Privacy-Check:** Neutrale Defaults, klares Tab-Layout, Mobile-Ausrichtung `< 320px`, 1-Klick-Löschen aller lokalen Daten, keine externen Runtime-Tracker, kein `lang`/`region`/`label` in Share-Payloads.
