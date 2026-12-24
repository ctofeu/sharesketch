# SPECS.md — ShareSketch (V1 Prototype)

## 1. Ziel & Scope (V1)
Statischer, client-only Ausgleichs- und Szenario-Rechner (**ShareSketch**) für **GitHub Pages**, gebaut mit **Google Antigravity**.
Fokus von V1:
- Einfacher, genereller Rechner für ein Betrachtungsjahr (Netto-Gesamtjahresbetrag rein, Ausgleichs-Gesamtjahresbetrag raus).
- Gehalts-Prozentteil je Elternteil + Betreuungsschlüssel als Pflichteingaben.
- Sofort sichtbare Flussrichtung (wer zahlt an wen, oder ausgeglichen).
- Lokale Speicherung (pseudonymisiert, ohne Passwort-Pflicht im Standard-Flow).
- Testbares Teilen via **URL-Hash**, **QR-Code** und **JSON-Export/-Import**.
- Grundgerüst für Mehrsprachigkeit (i18n), spätere regionale Gliederungen und länderbezogene Rulesets (ohne `lang` im Share-Payload).

Explizit **nicht** Teil von V1:
- Landesrechtliche Feinheiten (AT/DE/CH/EU/US-Module), Transferleistungen (Familienbeihilfe, Staffeln, Absetzbeträge), Mehrjahresschnitte, Sonderbedarf, Deckelungen.
- Backend, Auth, OAuth/Google-Sheets-API-Sync, Live-P2P-Sync.

## 2. UX & UI Anforderungen
- **Niederschwellig & schnell:** 1-Screen-Layout (Eingaben links/oben, Ergebnis & Fluss-Visualisierung rechts/unten).
- **Pflichtfelder im Generellen Rechner:**
  - Betrachtungsjahr (z. B. `2026`).
  - Je Elternteil (`parent_a`, `parent_b`): Netto-Gesamtjahresbetrag (`>= 0`), Prozentteil für das Kind (`0..100 %`).
  - Betreuungsschlüssel:
    - Slider (ohne zweiten Verhältnissbalken darunter).
    - Permanente Verhältnis-/Prozent-Eingabefelder (`parent_a`, `parent_b`) mit symmetrischer Komplement-zu-100-Regel (Eingabe `>= 10` und `<= 100` ergänzt das andere Feld auf `100 - x`; unmittelbare Anpassung des zweiten Feldes unterdrückt die automatische Ergänzung).
    - Schnellwahl-Presets: `50 / 50`, `2 / 5`, `4 / 3`, `70 / 30`, `100 / 0`, `0 / 100`.
    - Mausrad-Steuerung (`wheel` mit `passive: false`) auf Zahlenfeldern, Altersgruppen-Auswahl und Slider (bei den Verhältnis-Feldern summenerhaltend).
- **Visuelle Flussrichtung (Kern-Feature):**
  - Eindeutige Zustände: `parent_a -> parent_b`, `parent_b -> parent_a`, `ausgeglichen (0 €)`.
  - Betrag als Gesamtjahresbetrag (optionaler Toggle auf `÷ 12` nur als sekundäre Anzeige, kein Pflichtfeld).
  - Klarer Hinweis: *Szenario-Entwurf (unverbindlich) — kein Rechtsrat, keine behördliche oder gerichtliche Berechnung.*
- **Share/Export-Leiste:**
  - `JSON exportieren` / `JSON importieren`
  - `URL-Link kopieren` (`#s=...`)
  - `QR-Code anzeigen` (inkl. Längenwarnung & Fallback auf JSON)
- **Spartanischer Taschenrechner (unterhalb der Share/Export-Leiste):**
  - Einzeilige Texteingabe für Grundrechenarten (`+`, `-`, `*`, `/`) und Klammern mit Ein- und Ausgabe im selben Feld (inkl. Dezimalkomma/`×`/`÷`/`−`, ohne `eval`).
  - Optionale Checkbox zum Laden der gesamten `generic_v1`-Ergebnis-Rechnung als **ein** Term (inkl. `/ 12` bei aktivem Monats-Toggle).

## 3. Generelles Rechenmodell (Test-Logik)
Für ein Kind im Betrachtungsjahr:
- `contributionA = netAnnualA * (pctA / 100)`
- `contributionB = netAnnualB * (pctB / 100)`
- `totalDemand = contributionA + contributionB`
- `expectedByCareA = totalDemand * careShareA`
- `expectedByCareB = totalDemand * careShareB`
- `deltaA = contributionA - expectedByCareA` (positiv: Beitrag von `parent_a` übersteigt Betreuungsanteil -> `parent_a` zahlt an `parent_b`; negativ: `parent_b` zahlt an `parent_a`; `0`: ausgeglichen).

Hinweis im UI: Das Modell dient nur zum Testen von Proportionen und UI/UX; Abweichungen durch Einkommensgefälle, Naturalunterhalt oder Landesrecht sind in V1 nicht abgebildet.

## 4. Datenschutz, Pseudonymisierung & Länder-Vorbereitung
- **Keine Klarnamen, VSNR, Steuernummern, IBANs oder exakten Geburtsdaten.**
- IDs nur als `parent_a`, `parent_b`, `child_1` (optional `ageBracket` wie `3-9`).
- **Länder-/Zeitraum-Felder (vorbereitet, kompakt):**
  - Intern (`IndexedDB`): `CountryPeriod[]` als `[iso2, fromYYYYMM?, toYYYYMM?]`, optional `region` (z. B. `AT-9`, `DE-BY`, `CH-ZH`, `US-CA`) nur lokal.
  - Im URL/QR-Export: Default-Land weglassen oder nur `c: "AT"` speichern; `cp` nur bei tatsächlichem unterjährigem Wechsel; `region` in V1 weglassen.
- **Mehrsprachigkeit (i18n) & Ruleset-Trennung:**
  - UI-Kataloge getrennt von Rechts-/Disclaimer-Texten (`locale` + `jurisdiction` mit Originalbegriff-Kennzeichnung).
  - Kein `lang`-Feld im Share-Payload; die App nutzt beim Öffnen die lokale/Browser-Sprache.
  - `modelId: "generic_v1"` im Payload festlegen, damit spätere Landes-Adapter sauber andocken.

## 5. Datenformat & Export/Import
```ts
export type IsoCountry = string; // ISO-3166-1 alpha-2
export type CountryPeriod = [IsoCountry, string?, string?];

export interface V1ScenarioPayload {
  v: 1;
  modelId: "generic_v1";
  year: number;
  child: {
    id: string; // "child_1"
    ageBracket?: "0-2" | "3-9" | "10-18" | "19+";
    careShareA: number; // 0..1
    c?: IsoCountry;
    cp?: CountryPeriod[];
  };
  parents: {
    a: { netAnnual: number; pct: number }; // pct: 0..100
    b: { netAnnual: number; pct: number }; // pct: 0..100
  };
}

```

* **URL-Export:** `#s=z.<base64url(deflate-raw(json))>`, hartes Limit (z. B. `2500` Zeichen); bei Überschreitung `cp` kürzen oder auf JSON verweisen.
* **QR-Export:** Nutzt dieselbe URL wie der URL-Export (`errorCorrectionLevel: "L"`).
* **JSON-Import:** Strikte Schema-Validierung (`v === 1`, `modelId === "generic_v1"`, Zahlen endlich, `careShareA` in `[0, 1]`, Fehleranzeige ohne Crash).

## 6. Lokale Persistenz & GitHub Pages

* `IndexedDB` (mit Fallback auf In-Memory, falls blockiert).
* Statischer Build (`npm run build` -> `dist/`), Deployment via GitHub Actions auf GitHub Pages (relative Base-Path-Konfiguration).

## 7. Akzeptanzkriterien & Testfälle

* **Unit-Tests:** Gleiches Einkommen + `50/50` Betreuung -> `0 €`; ungleiches Einkommen + `50/50` -> Ausgleich vom Höherverdiener; `100/0`-Betreuung -> voller Betrag an betreuenden Teil.
* **Taschenrechner- & Ratio-Tests:** Parser (`+`, `-`, `*`, `/`, Klammern, Komma/Unicode, Fehlerbehandlung ohne `eval`), Szenario-Term entspricht exakt `deltaA` (bzw. `deltaA / 12`), symmetrische Komplement-Regel (`>= 10` mit Unterdrückung beim zweiten Feld) und summenerhaltendes Mausrad-Step.
* **Roundtrip-Tests:** Eingabe -> URL-Export -> Neuer Tab/Hash-Import -> identisches Ergebnis; ungültiges JSON wird sauber abgelehnt.
* **UX-Check:** Kontrast, Mobile-Darstellung des QR-Codes, kein Senden von Payloads an Server-Logs, UI-Sprachwechsel ohne Share-Payload-Abhängigkeit.


