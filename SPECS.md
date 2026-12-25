# SPECS.md — ShareSketch (V1 / V2)

## 1. Ziel & Scope
Statischer, client-only Ausgleichs- und Szenario-Rechner (**ShareSketch**) für **GitHub Pages**, gebaut mit Vite + React + TypeScript.

### V1-Kernumfang (`generic_v1`)
- Einfacher, genereller Rechner für ein Betrachtungsjahr (Netto-Gesamtjahresbetrag rein, Ausgleichs-Gesamtjahresbetrag raus).
- Gehalts-Prozentteil je Elternteil + Betreuungsschlüssel als Pflichteingaben.
- Sofort sichtbare Flussrichtung (wer zahlt an wen, oder ausgeglichen).
- Lokale Speicherung in `IndexedDB` (pseudonymisiert, mit In-Memory-Fallback, ohne Passwort-Pflicht).
- Teilen via **URL-Hash**, **QR-Code** und striktem **JSON-Export/-Import**.
- Grundgerüst für Mehrsprachigkeit (i18n `de`/`en`), lokale regionale Gliederung und spätere länderbezogene Rulesets (ohne `lang` oder `region` im Share-Payload).

### Bereits umgesetzte V2-Erweiterungen (progressiv, abwärtskompatibel)
- `RulesetAdapter`-Schnittstelle (`src/domain/rulesetAdapter.ts`) inkl. `at_stub`-Platzhalter (`specs/v2-ruleset-adapter.md`).
- **Mehrere Kinder (`child_1..8`)**, **mehrere Elternteile (`parent_a..f`)** für Patchwork und 3+ Co-Parenting, **Verhältnismodus** mit `In % umrechnen`, beliebiges Entfernen mit automatischer Umnummerierung.
- **Direktzahlung an das Kind (`direct_to_child`)** ohne Verrechnung gegen Ehegattenunterhalt.
- **Mehrere Ehegattenunterhalts-Ansprüche (`spousal` + `extraSpousals[]`, bis zu 6)** als eigene Tabs für beliebige 2er-Paare, strikt paarweise getrennt.
- **Optionales Geburtsdatum (`YYYY`, `YYYY-MM`, `YYYY-MM-DD`)** alternativ zur Altersgruppe.
- **Lokale Entwürfe (`IndexedDB`-Slots, bis zu 10)** mit Variantenvergleich und RAM-Undo/Redo je Entwurf.
- **Vorlagenbibliothek & anonymisierter (Teil-)Import (`partial: true`)** (siehe Abschnitt 9).
- **Länderspezifische Planungs-Specs** für AT ([specs/v2-at-ruleset.md](specs/v2-at-ruleset.md)), DE ([specs/v2-de-ruleset.md](specs/v2-de-ruleset.md)) und CH ([specs/v2-ch-ruleset.md](specs/v2-ch-ruleset.md)) — Umsetzung der Adapter folgt in Schritt 5.

Explizit **nicht** Teil des aktuellen Stands:
- Landesrechtliche Berechnungsformeln (AT/DE/CH folgen in Schritt 5), Backend, Auth, OAuth/Google-Sheets-Sync, Live-P2P-Sync.

## 2. UX & UI Anforderungen
- **Niederschwellig & schnell:** 1-Screen-Layout (Eingaben links/oben, Ergebnis & Fluss-Visualisierung rechts/unten).
- **Neutrale Defaults & Reset:** Start und „Zurücksetzen“ verwenden durchweg neutrale Werte (`year`: aktuelles Jahr, `careShareA: 0.5`, `netAnnual: 0`, `pct: 0`, `diffPct: 0`).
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
  - `Vorlagen / Prompts`, `JSON exportieren`, `JSON importieren` (vollständig oder `partial: true`), `URL-Link kopieren` (`#s=...`), `QR-Code anzeigen`.
  - Getrenntes **lokales Store-Backup (JSON)** (inkl. lokaler Region/Bezeichnung, vom Share-Importer strikt abgelehnt).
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
- **Hosting-Hinweis (GitHub Pages):** Beim reinen Abruf der statischen Dateien verarbeitet der Hostinganbieter (GitHub) technisch bedingt übliche Server-Logs (z. B. IP-Adresse, Zeitstempel).
- **URL-Fragment (`#s=...`) — Chancen & Grenzen:** Nach RFC 3986 wird das Fragment (`#s=z....`) beim Browser-Request nicht an den Server übertragen. **Aber:** Geteilte Links verbleiben im Browser-Verlauf, in Messenger-/E-Mail-Verläufen und in Screenshots. Es gibt kein serverseitiges Zurückrufen geteilter Links.
- **Pseudonymisierung & strikte Allowlist:**
  - Keine Klarnamen, Adressen, VSNR/SVNR/AHV-Nummern, Steuernummern oder IBANs.
  - IDs nur als `parent_a..f`, `child_1..8`.
  - Der strikte JSON-/URL-Importer lehnt unbekannte Felder sowie `lang`, `region`, `fullName`, `iban` etc. ab.
- **Datensparsamkeit beim Geburtsdatum:** `ageBracket` (`0-2`, `3-9`, `10-18`, `19+`) oder reines Geburtsjahr (`YYYY`) genügen in den meisten Fällen. Monat/Tag (`YYYY-MM`, `YYYY-MM-DD`) werden im Share-Link mitübertragen und tragen bei kleinen Haushalten ein erhöhtes Re-Identifikationsrisiko; die UI zeigt dafür einen expliziten Hinweis.
- **Lokale Metadaten strikt getrennt:** `region` (z. B. `AT-9`, `DE-BY`, `CH-ZH`), Entwurfs-`label` und `lang` verlassen das Gerät in keinem Share-Link/QR/Share-JSON.
- **Löschrecht / 1-Klick-Bereinigung:** Im Dialog **„Datenschutz & Rechtliches“** können alle lokal gespeicherten Entwürfe und Einstellungen in einem Schritt gelöscht werden (`store.clear()`).
- **Nutzung externer KI-/LLM-Dienste mit eigenen Dokumenten:** ShareSketch selbst lädt keine Dokumente hoch. Wer die Prompt-Vorlagen (Abschnitt 9) mit einem externen LLM nutzt, sollte Klarnamen, Adressen, Ausweis-/Steuernummern und Bankdaten **vor dem Hochladen schwärzen**.

## 5. Rechtliche Hinweise & Haftungsausschluss
- **Unverbindliche Szenario-Skizze:** *Szenario-Entwurf (unverbindlich) — kein Rechtsrat, keine behördliche oder gerichtliche Berechnung.*
- **Keine Rechtsberatung:** ShareSketch erbringt keine Rechts-, Steuer- oder Unternehmensberatung (kein Verstoß gegen RDG DE / RAO AT / BGFA CH).
- **Keine Gewähr:** Referenzwerte und künftige Landesadapter (AT/DE/CH) ersetzen weder Gesetzestext, noch behördliche/gerichtliche Einzelfallprüfung, noch anwaltliche Beratung.
- **Haftung:** Die Nutzung erfolgt auf eigenes Risiko; konkrete Unterhaltsansprüche hängen stets von Einzelfallumständen ab.

## 6. Offizielle Gesetzgeber- & Behörden-Links (AT / DE / CH)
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

## 7. Datenformat & Export/Import
- **V1-Format (`v: 1`, Abwärtskompatibilität):** Wird weiter exportiert, solange keine V2-only-Features aktiv sind (`generic_v1`, 1 Kind, 2 Eltern, kein `birth`, kein `direct_to_child`, kein `spousal`).
- **V2-Format (`v: 2`):** Unterstützt `children[]`, `extraParents[]`, `birth`, `payoutMode`, `spousal` und `extraSpousals[]` (siehe `src/domain/v2Types.ts` und [specs/v2-ruleset-adapter.md](specs/v2-ruleset-adapter.md)).
- **URL-Export:** `#s=z.<base64url(deflate-raw(json))>`, hartes Limit `2500` Zeichen; bei Überschreitung wird `cp` gekürzt bzw. auf JSON-Export verwiesen.
- **QR-Export:** Nutzt dieselbe URL (`errorCorrectionLevel: "L"`).
- **JSON-Import:** Strikte Schema-Validierung für `v: 1`, `v: 2` und `partial: true` (inkl. automatischem Entfernen optionaler Markdown-Codefences).

## 8. Lokale Persistenz & GitHub Pages
- `IndexedDB` (`sharesketch_v1`) mit automatischem In-Memory-Fallback.
- Statischer Build (`npm run build` -> `dist/`), relative Base-Path-Konfiguration (`./`), Deployment via GitHub Actions (`.github/workflows/deploy-pages.yml`).

## 9. Vorlagenbibliothek & anonymisierter (Teil-)Import (`partial: true`)
Nutzer können über den Button **„Vorlagen / Prompts“** geprüfte, zweisprachige (`de`/`en`) Prompt-Vorlagen kopieren, um eigene Dokumente (Steuerbescheid, Lohnzettel, Scheidungsurkunde/Vergleich, Betreuungskalender oder Freitext) in einem externen KI-Assistenten in **anonymisiertes, generalisiertes JSON** zu überführen:
1. **Einkommensnachweis → Elternteil (`income_doc`):** Erzeugt `partial: true` für das gewählte Ziel-Elternteil (`parent_a`, `parent_b`, `parent_c`, …).
2. **Scheidungsurkunde / Vergleich (`divorce_agreement`):** Erzeugt `partial: true` mit `children[]` und optional `spousals[]`.
3. **Betreuungskalender (`care_calendar`):** Erzeugt `partial: true` mit `careShareA` bzw. `parentShares`.
4. **Vollständiges Szenario (`full_scenario`):** Erzeugt ein komplettes `v: 2`-JSON.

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
- **Unit-Tests (`npm test`):** `generic_v1` & V2-Engine (inkl. Multi-Kind, Patchwork, 3-Eltern-Zyklus, mehrere Ehegattenunterhalts-Ansprüche), Migration/Validierung, Geburtsdatum (inkl. Schaltjahre), Mutationen/Umnummerierung, Taschenrechner & Ratio-Regeln, Teil-Import (inkl. PII-Abweisung), Roundtrips (`#s=z....` + QR), Store & Backup, i18n inkl. offizieller Links & Prompt-Vorlagen.
- **UX- & Privacy-Check:** Neutrale Defaults, klares Tab-Layout, Mobile-Ausrichtung `< 320px`, 1-Klick-Löschen aller lokalen Daten, keine externen Runtime-Tracker, kein `lang`/`region`/`label` in Share-Payloads.
