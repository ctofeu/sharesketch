import type { RulesetWarning } from '../domain/rulesetAdapter';
import { formatChildName, formatParentName } from './entityLabels';
import type { Locale } from './locale';

function str(params: Readonly<Record<string, string | number>> | undefined, key: string): string {
  const v = params?.[key];
  return v === undefined ? '' : String(v);
}

function fmtParentList(raw: string, locale: Locale): string {
  if (!raw) return '';
  return raw
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
    .map((id) => formatParentName(id, locale))
    .join(', ');
}

/**
 * Renders RulesetWarning & Gross-to-Net warning messages in DE or EN
 * using structured `warning.params` when available, falling back to `warning.message`.
 */
export function formatWarningParams(
  params: Readonly<Record<string, string | number>> | undefined,
  key: string,
): string {
  return str(params, key);
}

export function formatWarningParentList(raw: string, locale: Locale): string {
  return fmtParentList(raw, locale);
}

export function formatCoreRulesetWarning(warning: RulesetWarning, locale: 'de' | 'en'): string {
  const p = warning.params;
  const child = str(p, 'childId') ? formatChildName(str(p, 'childId'), locale) : '';
  const parent = str(p, 'parentId') ? formatParentName(str(p, 'parentId'), locale) : '';


  if (locale === 'de') {
    switch (warning.code) {
      case 'generic_non_binding':
        return 'Unverbindliches generisches Proportionsmodell (generic_v1).';
      case 'at_stub_placeholder':
        return 'Unverbindlicher AT-Platzhalter; es sind noch keine österreichischen Rechenregeln aktiv.';
      case 'local_region_not_exported':
        return str(p, 'region')
          ? `Region ${str(p, 'region')} bleibt strikt lokal und wird nicht in Share-Links exportiert.`
          : 'Die lokale Region wird nur lokal gespeichert und nicht in Share-Links exportiert.';
      case 'table_year_fallback':
        return `Für ${str(p, 'year')} liegt keine Tabelle vor; ersatzweise wird ${str(p, 'tableYear')} verwendet.`;
      case 'age_bracket_coarse_mapping':
        return child
          ? `${child}: Altersgruppe grob auf Stufe ${str(p, 'tier')} abgebildet — für exakte Einstufung Geburtsdatum eingeben.`
          : warning.message;
      case 'age_tier_mid_year_transition':
        return child
          ? `${child}: Altersstufenwechsel im Monat ${str(p, 'month')}/${str(p, 'year')} (monatsanteilig gewichtet).`
          : warning.message;
      case 'multi_parent_national_fallback':
        return child
          ? `${child}: Bei 3+ Elternteilen erfolgt ein proportionaler Ausgleich.`
          : warning.message;
      case 'at_existenzminimum_warning':
        return parent
          ? `${parent}: Resteinkommen nach Kindesunterhalt liegt unter dem AT-Existenzminimum-Richtwert (${str(p, 'floorMonthly')} €/Monat).`
          : warning.message;
      case 'at_familienbonus_plus_info':
        return `Steuerhinweis (laut OGH unterhaltsneutral): Familienbonus Plus bis ${str(p, 'total')} €/Jahr (${str(p, 'half')} €/Jahr je Elternteil bei 50/50 über L 1k) verändert den Kindesunterhalt nicht. Unterhaltsabsetzbetrag: ${str(p, 'uab1')} / ${str(p, 'uab2')} / ${str(p, 'uab3')} €/Monat (1./2./3.+ Kind).`;
      case 'at_anspannung_info':
        return str(p, 'triggered') === '1'
          ? `Hinweis Anspannung (${fmtParentList(str(p, 'parentIds'), locale)}): Bei 0 € oder sehr geringem Einkommen ohne triftigen Grund kann in Österreich ein fiktives Einkommen (zumutbare Erwerbstätigkeit) angesetzt werden.`
          : 'Vermerk Anspannung: Bei fehlendem oder nicht leistungsadäquatem Einkommen kann laut § 231 ABGB / OGH ein fiktives Einkommen angesetzt werden (hier nicht automatisch simuliert).';
      case 'at_sonderbedarf_info':
        return 'Vermerk Sonderbedarf: Außerordentliche Kosten (z. B. Zahnspange, Brille, Nachhilfe, Schikurs) sind nicht im Prozentunterhalt enthalten und werden separat (meist einkommensanteilig) aufgeteilt.';
      case 'at_adult_self_support_info':
        return 'Vermerk Volljährigkeit (18+): Laufender Unterhalt besteht nur bis zur Selbsterhaltungsfähigkeit; eigenes Einkommen, Lehrlingsentschädigung oder Studienbeihilfe können mindernd wirken.';
      case 'de_above_table_cap':
        return child
          ? `${child}: Einkommen liegt über Gruppe 15 der Düsseldorfer Tabelle (bei Gruppe 15 gedeckelt).`
          : warning.message;
      case 'de_bedarfskontrollbetrag_stepdown':
        return child
          ? `${child}: Bedarfskontrollbetrag griff — Einstufung von Gruppe ${str(p, 'fromGroup')} auf Gruppe ${str(p, 'toGroup')} abgesenkt.`
          : warning.message;
      case 'de_mangelfall_scaling':
        return parent
          ? `${parent}: Mangelfall — Ansprüche auf ${str(p, 'pct')} % gekürzt, um den Selbstbehalt (${str(p, 'sbMonthly')} €/Monat) zu schützen.`
          : warning.message;
      case 'de_spousal_selbstbehalt_info':
        return `Skizze Ehegattenunterhalt berührt den Ehegatten-Selbstbehalt (${str(p, 'sbMonthly')} €/Monat).`;
      case 'de_anspannung_info':
        return str(p, 'triggered') === '1'
          ? `Hinweis Anspannung / Erwerbsobliegenheit (${fmtParentList(str(p, 'parentIds'), locale)}): Gegenüber minderjährigen Kindern gilt eine gesteigerte Erwerbsobliegenheit — es kann fiktives Einkommen angesetzt werden.`
          : 'Vermerk Anspannung / Erwerbsobliegenheit: Bei nicht oder nur geringfügig genutzter Erwerbsfähigkeit kann laut § 1603 Abs. 2 BGB ein fiktives Einkommen zugerechnet werden (nicht automatisch simuliert).';
      case 'de_sonderbedarf_info':
        return 'Vermerk Mehr-/Sonderbedarf: Laufender Mehrbedarf (z. B. Kita) und Sonderbedarf (z. B. Zahnspange, Klassenfahrt) sind separat neben dem Tabellenunterhalt aufzuteilen.';
      case 'ch_default_living_costs_used':
        return `Geschätzte Wohn-/Krankenkassenkosten verwendet (${str(p, 'defaultMonthly')} CHF/Monat je Erwachsener). Für genauere Werte bitte tatsächliche Kosten eintragen.`;
      case 'ch_high_surplus_info':
        return child
          ? `${child}: Kinder-Überschuss liegt über ${str(p, 'threshold')} CHF/Monat (Sparquote / Begrenzung prüfen).`
          : warning.message;
      case 'ch_manko_detected':
        return child
          ? `${child}: Manko — Existenzminimum bleibt geschützt (Bar-Fehlbetrag ${str(p, 'barShortfall')} CHF/Monat, Betreuung-Fehlbetrag ${str(p, 'betreuungShortfall')} CHF/Monat).`
          : warning.message;
      case 'ch_cantonal_allowance_local':
        return `Kantonale Familienzulagen (${str(p, 'region')}) lokal angewandt; geteilte Links ohne Region nutzen das Bundesminimum.`;
      case 'ch_anspannung_schulstufen_info': {
        const age = str(p, 'youngestAge');
        const pct = str(p, 'expectedPct');
        return str(p, 'triggered') === '1'
          ? `Hinweis hypothetisches Einkommen (Schulstufenmodell, jüngstes Kind ca. ${age} J. → Richtwert ${pct} % Pensum): Bei Manko oder 0 CHF Einkommen prüft die Praxis ein zumutbares hypothetisches Einkommen.`
          : `Vermerk hypothetisches Einkommen (Schulstufenmodell, jüngstes Kind ca. ${age} J. → Richtwert ${pct} % Pensum): Zumutbare Erwerbstätigkeit nicht automatisch simuliert.`;
      }
      case 'ch_sonderbedarf_info':
        return 'Vermerk ausserordentliche Kinderkosten: Unvorhergesehene Mehrkosten (z. B. Zahnkorrektur, medizinische Spezialkosten) sind separat über Art. 286 Abs. 3 ZGB aufzuteilen.';
      case 'at_fabo_maintenance_neutral':
        return 'Familienbonus Plus erhöht nur das Kontonetto und wird beim unterhaltsrelevanten Netto nicht angerechnet (OGH).';
      case 'at_combined_sv_differenz':
        return 'Bei gleichzeitiger ASVG- und SVS-Pflicht kann eine Differenzvorschreibung (gedeckt durch HBGL) greifen — bei Bedarf eigene SV-Summe eintragen.';
      case 'benefit_progression_hint':
        return 'Lohnersatzleistungen neben steuerpflichtigem Einkommen können in der Jahresveranlagung einen Progressionsvorbehalt auslösen.';
      case 'de_tax_class_orientation':
        return `Steuerklasse ${str(p, 'taxClass')} dient nur als Orientierung; maßgeblich ist die Jahresveranlagung.`;
      case 'ch_tax_estimate_hint':
        return `Indikativer effektiver Steuersatz (${str(p, 'ratePct')} %) verwendet. Für mehr Genauigkeit eigenen Gemeindesatz eintragen.`;
      case 'gross_net_fx_applied': {
        const curs = str(p, 'currencies');
        if (curs && curs !== 'CHF') {
          return `Gemischte Positionswährungen (${curs}) wurden in ${str(p, 'currency')} umgerechnet.`;
        }
        return `Gemischte Positionswährungen wurden mit 1 CHF = ${str(p, 'fxRate')} EUR in ${str(p, 'currency')} umgerechnet.`;
      }
      case 'at_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (AT): 33 % bei Alleinverdiener bzw. 40 % des Gesamteinkommens abzüglich Eigeneinkommen (ohne Verschuldens- oder Sonderfaktoren).';
      case 'de_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (DE): Halbteilungsgrundsatz — 45 % (erwerbstätig, 9/20) bzw. 50 % (nicht erwerbstätig) der Differenz nach Kindesunterhalt.';
      case 'ch_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (CH, zweistufig): Deckt zuerst das Existenzminimum des empfangenden Teils und teilt den verbleibenden Überschuss 50/50 (Existenzminimum der zahlenden Person geschützt).';
      case 'ch_spousal_manko_info':
        return `Manko beim Ehegattenunterhalt (${parent}): Das Existenzminimum bleibt geschützt; das Defizit kann nicht vollständig gedeckt werden.`;
      case 'li_luxusgrenze_cap':
        return child
          ? `${child}: Anspruch bei der Liechtensteiner Luxusgrenze gedeckelt.`
          : warning.message;
      case 'li_wechselmodell_info':
        return child
          ? `${child}: Geteilte Betreuung (FL) — proportionaler Ausgleich zwischen den Elternteilen.`
          : warning.message;
      case 'li_existenzminimum_warning':
        return parent
          ? `${parent}: Resteinkommen nach Kindesunterhalt liegt unter dem FL-Existenzminimum-Richtwert (${str(p, 'floorMonthly')} CHF/Monat).`
          : warning.message;
      case 'li_anspannung_info':
        return str(p, 'triggered') === '1'
          ? `Hinweis Anspannung FL (${fmtParentList(str(p, 'parentIds'), locale)}): Bei 0 CHF oder sehr geringem Einkommen kann in Liechtenstein ein fiktives Einkommen angesetzt werden.`
          : 'Vermerk Anspannung FL: Zumutbare Erwerbstätigkeit (§ 140 ABGB FL) wird nicht automatisch simuliert.';
      case 'li_sonderbedarf_info':
        return 'Vermerk Sonderbedarf (FL): Außerordentliche Kosten sind nicht im Prozentunterhalt enthalten und werden separat aufgeteilt.';
      case 'li_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (LI): 33 % bei Alleinverdiener bzw. 40 % gesamt abzüglich Eigeneinkommen (ohne Einzelfall-/Verschuldensfaktoren).';
      case 'lu_case_by_case_info':
        return 'Hinweis Luxemburg: Es existiert keine starre Unterhaltstabelle — die Werte sind eine unverbindliche bedarfs- und leistungsfähigkeitsproportionale Skizze (Code civil LU).';
      case 'lu_subsistence_warning':
        return parent
          ? `${parent}: Zahlbetrag auf ${str(p, 'pct')} % begrenzt, um den Orientierungs-Selbstbehalt (${str(p, 'floorMonthly')} €/Monat) zu wahren.`
          : warning.message;
      case 'lu_sonderbedarf_info':
        return 'Vermerk Sonderbedarf (LU / frais extraordinaires): Außerordentliche Kosten werden separat neben dem laufenden Unterhalt aufgeteilt.';
      case 'lu_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (LU): 33 % der Einkommensdifferenz nach Kindesunterhalt (ohne individuelle Bedarfsprüfung).';
      case 'be_renard_info':
        return 'Hinweis Belgien: Es existiert keine verbindliche Unterhaltstabelle — die Werte folgen einer unverbindlichen Art.-203-CC-/Methode-Renard-Skizze.';
      case 'be_subsistence_warning':
        return parent
          ? `${parent}: Zahlbetrag auf ${str(p, 'pct')} % begrenzt, um den Orientierungs-Selbstbehalt (${str(p, 'floorMonthly')} €/Monat) zu wahren.`
          : warning.message;
      case 'be_regional_allowance_local':
        return `Ostbelgien-Kindergeld (DG, ${str(p, 'region')}) lokal angewandt; geteilte Links ohne Region nutzen den landesweiten Basisbetrag.`;
      case 'be_sonderbedarf_info':
        return 'Vermerk Sonderbedarf (BE / frais extraordinaires): Außerordentliche Kosten werden separat aufgeteilt (Art. 203bis CC).';
      case 'be_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (BE, Art. 301 CC): 33 % der Differenz nach Kindesunterhalt, gedeckelt bei 1/3 des Nettoeinkommens.';
      case 'it_case_by_case_info':
        return 'Hinweis Italien: Es existiert keine gesetzliche Unterhaltstabelle — die Werte sind eine unverbindliche Art.-337-ter-CC-Proportionsskizze.';
      case 'it_subsistence_warning':
        return parent
          ? `${parent}: Zahlbetrag auf ${str(p, 'pct')} % begrenzt, um den Orientierungs-Selbstbehalt (${str(p, 'floorMonthly')} €/Monat) zu wahren.`
          : warning.message;
      case 'it_bz_regional_allowance_local':
        return `Südtiroler Landeskindergeld (${str(p, 'region')}, +70 €/Monat) lokal angewandt; geteilte Links ohne Region zeigen nur den nationalen Assegno Unico.`;
      case 'it_sonderbedarf_info':
        return 'Vermerk Sonderbedarf (IT / spese straordinarie): Außerordentliche Kosten werden separat neben dem laufenden Unterhalt aufgeteilt.';
      case 'it_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (IT): 30 % der Differenz nach Kindesunterhalt (ohne individuelle Dauer-/Selbstständigkeitsfaktoren).';
      case 'fr_table_reference_info':
        return 'Hinweis Frankreich: Werte orientieren sich an der unverbindlichen Table de référence des Justizministeriums (revenu disponible über RSA socle).';
      case 'fr_caf_from_two_children_info':
        return 'Hinweis CAF: Reguläre Allocations familiales beginnen in Frankreich erst ab dem 2. unterhaltsberechtigten Kind (0 € bei Einzelkind).';
      case 'fr_subsistence_warning':
        return parent
          ? `${parent}: Zahlbetrag auf ${str(p, 'pct')} % begrenzt, um den RSA socle (${str(p, 'floorMonthly')} €/Monat) zu wahren.`
          : warning.message;
      case 'fr_sonderbedarf_info':
        return 'Vermerk Sonderbedarf (FR / frais exceptionnels): Außerordentliche Kosten werden separat aufgeteilt.';
      case 'fr_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (FR / prestation compensatoire): 30 % der Differenz nach Kindesunterhalt (ohne Dauer-/Vermögensfaktoren).';
      case 'nl_tremanormen_info':
        return 'Hinweis Niederlande: Werte folgen einer unverbindlichen Tremanormen-Skizze (behoefte, draagkracht inkl. 30 % woonbudget, zorgkorting).';
      case 'nl_draagkracht_shortfall':
        return child
          ? `${child}: Gemeinsame draagkracht deckt den Bedarf nur zu ${str(p, 'pct')} % (proportional gedeckelt).`
          : warning.message;
      case 'nl_sonderbedarf_info':
        return 'Vermerk Sonderbedarf (NL / buitengewone kosten): Außerordentliche Kosten werden separat aufgeteilt.';
      case 'nl_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (NL / partneralimentatie): 30 % der Differenz nach Kindesunterhalt (ohne gesetzliche Befristung).';
      case 'ie_case_by_case_info':
        return 'Hinweis Irland: Es existiert keine gesetzliche Unterhaltstabelle — die Werte sind eine unverbindliche bedarfs-/leistungsfähigkeitsproportionale Skizze.';
      case 'ie_subsistence_warning':
        return parent
          ? `${parent}: Zahlbetrag auf ${str(p, 'pct')} % begrenzt, um den Orientierungs-Selbstbehalt (${str(p, 'floorMonthly')} €/Monat) zu wahren.`
          : warning.message;
      case 'ie_sonderbedarf_info':
        return 'Vermerk Sonderbedarf (IE): Außerordentliche Kosten (Gesundheit, Schule, Betreuung) werden separat vereinbart.';
      case 'ie_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (IE): 30 % der Differenz nach Kindesunterhalt (ohne Einzelfallprüfung).';
      case 'mt_case_by_case_info':
        return 'Hinweis Malta: Es existiert keine gesetzliche Unterhaltstabelle — die Werte sind eine unverbindliche Civil-Code-Proportionsskizze.';
      case 'mt_subsistence_warning':
        return parent
          ? `${parent}: Zahlbetrag auf ${str(p, 'pct')} % begrenzt, um den Orientierungs-Selbstbehalt (${str(p, 'floorMonthly')} €/Monat) zu wahren.`
          : warning.message;
      case 'mt_sonderbedarf_info':
        return 'Vermerk Sonderbedarf (MT): Außerordentliche Kosten werden separat vom laufenden Unterhalt aufgeteilt.';
      case 'mt_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (MT): 30 % der Differenz nach Kindesunterhalt (ohne Einzelfallfaktoren).';
      case 'uk_cms_info':
        return 'Hinweis UK: Werte folgen der unverbindlichen CMS-Formel (Basic/Basic Plus; CMS nutzt formell das Bruttoeinkommen, gedeckelt bei £156.000/Jahr).';
      case 'uk_cms_cap_info':
        return 'Hinweis CMS-Deckel: Das Einkommen übersteigt £156.000/Jahr (£3.000/Woche) — Aufstockungen erfolgen nur per Vereinbarung oder Gericht.';
      case 'uk_sonderbedarf_info':
        return 'Vermerk Sonderbedarf (UK): Schulgebühren und außerordentliche Kosten sind nicht im CMS-Satz enthalten.';
      case 'uk_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (UK): 30 % der Differenz nach Kindesunterhalt (ohne Bedarfs-/Fairnessprüfung).';
      case 'us_state_law_info':
        return 'Hinweis USA: Kindesunterhalt ist Bundesstaatenrecht — Standard ist eine allgemeine Income-Shares-Skizze. Optional lokale Region (z. B. US-TX, US-NY, US-CA) setzen.';
      case 'us_state_guideline_local':
        return `US-Bundesstaatsrichtlinie (${str(p, 'region')}) lokal angewandt; geteilte Links ohne Region nutzen die allgemeine US-Skizze.`;
      case 'us_subsistence_warning':
        return parent
          ? `${parent}: Zahlbetrag auf ${str(p, 'pct')} % begrenzt, um den Self-Support-Reserve-Richtwert ($${str(p, 'floorMonthly')}/Monat) zu wahren.`
          : warning.message;
      case 'us_sonderbedarf_info':
        return 'Vermerk Sonderbedarf (US / add-on expenses): Medizinische Zusatzkosten, Aktivitäten und College-Kosten werden separat aufgeteilt.';
      case 'us_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (US / alimony): 30 % der Differenz nach Kindesunterhalt (variiert stark nach Bundesstaat).';
      case 'ca_guidelines_info':
        return 'Hinweis Kanada: Orientierung an den Federal Child Support Guidelines (line 15000 Bruttobasis; Provinzen/Québec weichen ab; s. 9 Set-off ab 40 % Betreuung).';
      case 'ca_subsistence_warning':
        return 'Hinweis Kanada: Ein Elterneinkommen liegt unter dem Richtwert der Federal Guidelines (CAD 14.400/Jahr).';
      case 'ca_sonderbedarf_info':
        return 'Vermerk s. 7 Zusatzkosten (CA): Außerordentliche Kosten (Gesundheit, Studium, Betreuung) werden einkommensproportional geteilt.';
      case 'ca_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (CA / SSAG): 30 % der Differenz nach Kindesunterhalt (SSAG nutzt individuelle Spannen).';
      case 'au_services_australia_info':
        return 'Hinweis Australien: Orientierung an der 8-Step Formula von Services Australia (ATI minus Self-Support-Betrag, Care-%→Cost-%-Kurve).';
      case 'au_self_support_warning':
        return 'Hinweis Australien: Ein Elterneinkommen liegt auf oder unter dem Self-Support-Betrag.';
      case 'au_sonderbedarf_info':
        return 'Vermerk Zusatzkosten (AU): Schulgebühren und außerordentliche Kosten erfordern eigene Vereinbarungen oder Gerichtsbeschlüsse.';
      case 'au_spousal_sketch_info':
        return 'Skizze Ehegattenunterhalt (AU): 30 % der Differenz nach Kindesunterhalt (ohne Bedarfs-/Leistungsfähigkeitsprüfung).';
      case 'uk_gn_orientation_hint':
        return 'UK PAYE/NI-Orientierung nutzt die Tarife für England/Wales/NI (Schottland weicht ab).';
      case 'us_gn_state_tax_hint':
        return 'Nur US-Bundessteuer (IRS) + FICA — Bundesstaats-/Kommunalsteuern sind nicht enthalten.';
      case 'fr_gn_quotient_hint':
        return `Frankreich-Orientierung mit Quotient familial (${str(p, 'parts')} Parts) und Pauschalsätzen (~22 % Salarié / ~30 % Indépendant).`;
      case 'nl_gn_korting_hint':
        return 'NL Box-1-Orientierung inkl. algemene heffingskorting, arbeidskorting sowie zelfstandigenaftrek/MKB-winstvrijstelling.';
      case 'ca_gn_provincial_hint':
        return 'Nur kanadische Bundessteuer (CRA) + CPP/EI — Provinzsteuern (inkl. Québec QPP) sind nicht enthalten.';
      case 'au_gn_orientation_hint':
        return 'ATO-Einkommensteuer + LITO + 2 % Medicare Levy (ohne Superannuation und HELP).';
      case 'es_cgpj_info':
        return 'Spanien-Hinweis: Unverbindliche Orientierung an den CGPJ Tablas orientadoras.';
      case 'es_subsistence_warning':
        return 'Spanien-Hinweis: Einkommen liegt auf oder unter dem mínimo vital.';
      case 'es_sonderbedarf_info':
        return 'Vermerk gastos extraordinarios (ES): Außerordentliche Kosten werden separat geteilt.';
      case 'es_spousal_sketch_info':
        return 'ES-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'nz_ird_info':
        return 'Neuseeland-Hinweis: Orientierung an der IRD Child Support Formula.';
      case 'nz_living_allowance_warning':
        return 'Neuseeland-Hinweis: Einkommen liegt auf oder unter der Living Allowance.';
      case 'nz_sonderbedarf_info':
        return 'Vermerk Zusatzkosten (NZ): Sonderkosten außerhalb der IRD-Basisformel.';
      case 'nz_spousal_sketch_info':
        return 'NZ-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'dk_familieretshuset_info':
        return 'Dänemark-Hinweis: Orientierung an Familieretshuset Normalbidrag (7/7 = 0 DKK).';
      case 'dk_subsistence_warning':
        return 'Dänemark-Hinweis: Einkommen liegt auf oder unter dem Richtwert.';
      case 'dk_sonderbedarf_info':
        return 'Vermerk særlige udgifter (DK): Konfirmation & Sonderkosten separat.';
      case 'dk_spousal_sketch_info':
        return 'DK-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'se_forsakringskassan_info':
        return 'Schweden-Hinweis: Orientierung an Försäkringskassan schablonbelopp.';
      case 'se_subsistence_warning':
        return 'Schweden-Hinweis: Einkommen liegt auf oder unter dem förbehållsbelopp.';
      case 'se_sonderbedarf_info':
        return 'Vermerk särskilda kostnader (SE): Sonderkosten werden separat geteilt.';
      case 'se_spousal_sketch_info':
        return 'SE-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'no_nav_info':
        return 'Norwegen-Hinweis: Orientierung an NAV Kostnadsmodellen.';
      case 'no_subsistence_warning':
        return 'Norwegen-Hinweis: Einkommen liegt auf oder unter bidragsevne.';
      case 'no_sonderbedarf_info':
        return 'Vermerk særtilskudd (NO): Außerordentliche Kosten separat.';
      case 'no_spousal_sketch_info':
        return 'NO-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'fi_elatusapu_info':
        return 'Finnland-Hinweis: Orientierung an elatusapu-Richtlinien (Justizministerium).';
      case 'fi_subsistence_warning':
        return 'Finnland-Hinweis: Einkommen liegt auf oder unter elatuskyky.';
      case 'fi_sonderbedarf_info':
        return 'Vermerk erityiset kustannukset (FI): Sonderkosten separat.';
      case 'fi_spousal_sketch_info':
        return 'FI-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'is_medlag_info':
        return 'Island-Hinweis: Basis-meðlag plus einkommensabhängige Skizze.';
      case 'is_subsistence_warning':
        return 'Island-Hinweis: Einkommen liegt auf oder unter dem Existenz-Richtwert.';
      case 'is_sonderbedarf_info':
        return 'Vermerk sérstakt framlag (IS): Sonderkosten separat.';
      case 'is_spousal_sketch_info':
        return 'IS-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'hr_obiteljski_info':
        return 'Kroatien-Hinweis: Obiteljski zakon Mindestsätze (17/20/22 %).';
      case 'hr_subsistence_warning':
        return 'Kroatien-Hinweis: Einkommen liegt auf oder unter dem Richtwert.';
      case 'hr_sonderbedarf_info':
        return 'Vermerk izvanredni troškovi (HR): Sonderkosten separat.';
      case 'hr_spousal_sketch_info':
        return 'HR-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'ba_porodicni_info':
        return 'Bosnien-Hinweis: Porodični zakon (FBiH/RS/Brčko, max. 50 %).';
      case 'ba_subsistence_warning':
        return 'Bosnien-Hinweis: Einkommen liegt auf oder unter dem Richtwert.';
      case 'ba_sonderbedarf_info':
        return 'Vermerk vanredni troškovi (BA): Sonderkosten separat.';
      case 'ba_spousal_sketch_info':
        return 'BA-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'rs_porodicni_info':
        return 'Serbien-Hinweis: Porodični zakon čl. 162 (15–50 %, max. 50 %).';
      case 'rs_subsistence_warning':
        return 'Serbien-Hinweis: Einkommen liegt auf oder unter dem Richtwert.';
      case 'rs_sonderbedarf_info':
        return 'Vermerk vanredni troškovi (RS): Sonderkosten separat.';
      case 'rs_spousal_sketch_info':
        return 'RS-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'me_porodicni_info':
        return 'Montenegro-Hinweis: Porodični zakon CG čl. 265 (max. 50 %).';
      case 'me_subsistence_warning':
        return 'Montenegro-Hinweis: Einkommen liegt auf oder unter dem Richtwert.';
      case 'me_sonderbedarf_info':
        return 'Vermerk vanredni troškovi (ME): Sonderkosten separat.';
      case 'me_spousal_sketch_info':
        return 'ME-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'si_druzinski_info':
        return 'Slowenien-Hinweis: Družinski zakonik Proportionsskizze.';
      case 'si_subsistence_warning':
        return 'Slowenien-Hinweis: Einkommen liegt auf oder unter dem Richtwert.';
      case 'si_sonderbedarf_info':
        return 'Vermerk izredni stroški (SI): Sonderkosten separat.';
      case 'si_spousal_sketch_info':
        return 'SI-Skizze Ehegattenunterhalt: 30 % der Differenz nach Kindesunterhalt.';
      case 'es_gn_irpf_hint':
        return 'Spanien-Orientierung: kombinierte IRPF-Tarife + Sozialversicherung / Autónomo-Pauschale.';
      case 'dk_gn_municipal_hint':
        return 'Dänemark-Orientierung: 8 % AM-bidrag, durchschnittliche Kommunalsteuer (~37,2 %) + Topskat (15 %).';
      case 'se_gn_municipal_hint':
        return 'Schweden-Orientierung: durchschnittliche Kommunalsteuer (~32,4 %), Staatssteuer (20 %) + Jobbskatteavdrag.';
      case 'no_gn_orientation_hint':
        return 'Norwegen-Orientierung: Trygdeavgift, Minstefradrag, 22 % Basissteuer + 5-stufige Trinnskatt.';
      case 'fi_gn_municipal_hint':
        return 'Finnland-Orientierung: Pension/UI (~7,95 %), Ø Kommunalsteuer (~7,5 %), Staatssteuer + Työtulovähennys.';
      case 'be_gn_municipal_hint':
        return 'Belgien-Orientierung: RSZ/ONSS (13,07 %) bzw. Selbständige (~20,5 %), Steuerfreibetrag, progressive Stufen + ~7 % Gemeindesteuer.';
      case 'it_gn_irpef_hint':
        return 'Italien-Orientierung: INPS (9,19 % / ~24 %), 3-stufige IRPEF (23/35/43 %), Arbeitnehmerabsetzbetrag + ~2 % Addizionali.';
      case 'lu_gn_class1_hint':
        return 'Luxemburg-Orientierung: Steuerklasse 1 (0–42 %), 7 % Solidaritätszuschlag + Sozialbeiträge bis Deckel.';
      case 'li_gn_orientation_hint':
        return 'Liechtenstein-Orientierung: AHV/IV/FAK/ALV (~5,35 %), BVG (~5 % über Koordinationsabzug) + Landes-/Gemeindesteuer.';
      case 'ie_gn_paye_usc_hint':
        return 'Irland-Orientierung: PAYE (20 %/40 %), Personal/Employee Credits (4.000 €), PRSI + USC-Stufen.';
      case 'nz_gn_paye_acc_hint':
        return 'Neuseeland-Orientierung: Progressive PAYE-Stufen (10,5–39 %) + ACC Earners’ Levy bis Deckel.';
      case 'mt_gn_orientation_hint':
        return 'Malta-Orientierung: Einzeltarif (0–35 %) + gedeckelte Sozialversicherung (Class 1/2).';
      case 'is_gn_orientation_hint':
        return 'Island-Orientierung: Pension (4 % / 12 %), 3-stufige Staats-/Gemeindesteuer + persönlicher Steuerkredit.';
      case 'hr_gn_orientation_hint':
        return 'Kroatien-Orientierung: 20 % MIO-Pension (gedeckelt), 7.200 € Freibetrag + 20 %/30 % Einkommensteuer.';
      case 'ba_gn_orientation_hint':
        return 'BiH-Orientierung (FBiH): 31 % Arbeitnehmerbeiträge (22 % SE), Freibetrag + 10 % Einkommensteuer.';
      case 'rs_gn_orientation_hint':
        return 'Serbien-Orientierung: 19,9 % Beiträge (gedeckelt), 10 % Lohnsteuer + jährliche Zusatzsteuer.';
      case 'me_gn_orientation_hint':
        return 'Montenegro-Orientierung (Evropa sad 2.0): 10 % PIO-Pension + 0 %/9 %/15 % Einkommensteuer.';
      case 'si_gn_orientation_hint':
        return 'Slowenien-Orientierung: 22,1 % Sozialbeiträge, allgemeiner Freibetrag + 5-stufige Dohodnina (16–50 %).';
      case 'eu_national_model_info':
        return `${str(p, 'country')}-Orientierung: ${str(p, 'basis')} (unverbindlich).`;
      case 'eu_subsistence_floor_warning':
        return `${str(p, 'country')}-Hinweis: Einkommen liegt auf oder unter dem Selbstbehalt-Richtwert (${str(p, 'floorMonthly')} ${str(p, 'currency')}/Monat).`;
      case 'eu_statutory_cap_applied':
        return parent
          ? `${parent}: Gesetzlicher Höchstsatz (${str(p, 'country')}, max. ${str(p, 'capPct')} % vom Netto) angewendet.`
          : `${str(p, 'country')}: Gesetzlicher Höchstsatz (${str(p, 'capPct')} %) angewendet.`;
      case 'eu_benefit_non_deductible_info':
        return `${str(p, 'country')}-Hinweis: ${str(p, 'benefitName')} wird nicht vom Elternunterhalt abgezogen.`;
      case 'eu_special_needs_info':
        return `Vermerk Sonderbedarf (${str(p, 'country')}): Außerordentliche Kosten werden separat aufgeteilt.`;
      case 'eu_spousal_sketch_info':
        return `${str(p, 'country')}-Skizze Ehegattenunterhalt: ${str(p, 'pct')} % der Differenz nach Kindesunterhalt.`;
      case 'eu_gn_orientation_hint':
        return `${str(p, 'country')}-Orientierung (Brutto→Netto): ${str(p, 'summary')}.`;
      default:
        return warning.message;
    }
  }

  // English localization
  switch (warning.code) {
    case 'generic_non_binding':
      return 'Non-binding generic proportional model (generic_v1).';
    case 'at_stub_placeholder':
      return 'Non-binding AT stub placeholder; no Austrian legal calculation rules are implemented yet.';
    case 'local_region_not_exported':
      return str(p, 'region')
        ? `Region ${str(p, 'region')} stays strictly local and is excluded from shared links.`
        : 'Local region is stored locally only and excluded from shared payloads.';
    case 'table_year_fallback':
      return `No reference table for ${str(p, 'year')}; using nearest available year ${str(p, 'tableYear')}.`;
    case 'age_bracket_coarse_mapping':
      return child
        ? `${child}: Age bracket mapped coarsely to tier ${str(p, 'tier')}; enter birth date for exact tier.`
        : warning.message;
    case 'age_tier_mid_year_transition':
      return child
        ? `${child}: Age tier changes in month ${str(p, 'month')}/${str(p, 'year')} (month-weighted).`
        : warning.message;
    case 'multi_parent_national_fallback':
      return child
        ? `${child}: 3+ parents use proportional fallback settlement.`
        : warning.message;
    case 'at_existenzminimum_warning':
      return parent
        ? `${parent}: Remaining net after child support falls below AT Existenzminimum sketch (€${str(p, 'floorMonthly')}/mo).`
        : warning.message;
    case 'at_familienbonus_plus_info':
      return `Tax note (maintenance-neutral per OGH): Familienbonus Plus up to €${str(p, 'total')}/yr (€${str(p, 'half')}/yr each at 50/50 via form L 1k) does NOT change child support. Unterhaltsabsetzbetrag: €${str(p, 'uab1')} / €${str(p, 'uab2')} / €${str(p, 'uab3')}/mo.`;
    case 'at_anspannung_info':
      return str(p, 'triggered') === '1'
        ? `Imputed-income note (${fmtParentList(str(p, 'parentIds'), locale)}): Under Austrian Anspannungsgrundsatz (§ 231 ABGB), imputed earning capacity may apply if actual income is zero or unreasonably low.`
        : 'Imputed-income note (Anspannungsgrundsatz, § 231 ABGB): Courts may impute reasonable earning capacity if income is voluntarily reduced (not simulated automatically).';
    case 'at_sonderbedarf_info':
      return 'Special-needs note (Sonderbedarf): Extraordinary expenses (braces, glasses, tutoring, school trips) are separate from percentage-based maintenance.';
    case 'at_adult_self_support_info':
      return 'Adult-child note (18+): Support continues only until self-sufficiency (Selbsterhaltungsfähigkeit); own earnings or grants may reduce claims.';
    case 'de_above_table_cap':
      return child
        ? `${child}: Income exceeds DE Düsseldorfer Tabelle Group 15 (capped at Group 15).`
        : warning.message;
    case 'de_bedarfskontrollbetrag_stepdown':
      return child
        ? `${child}: Bedarfskontrollbetrag triggered — stepped down from Group ${str(p, 'fromGroup')} to Group ${str(p, 'toGroup')}.`
        : warning.message;
    case 'de_mangelfall_scaling':
      return parent
        ? `${parent}: Shortfall (Mangelfall) — claims scaled to ${str(p, 'pct')}% to preserve Selbstbehalt (€${str(p, 'sbMonthly')}/mo).`
        : warning.message;
    case 'de_spousal_selbstbehalt_info':
      return `Spousal support sketch touches the Ehegatten-Selbstbehalt (€${str(p, 'sbMonthly')}/mo).`;
    case 'de_anspannung_info':
      return str(p, 'triggered') === '1'
        ? `Imputed-income note (${fmtParentList(str(p, 'parentIds'), locale)}): Enhanced duty to work applies for minor children (§ 1603(2) BGB) — imputed income may be assessed.`
        : 'Imputed-income note (Erwerbsobliegenheit, § 1603(2) BGB): Courts may impute reasonable earning capacity for minor children (not simulated automatically).';
    case 'de_sonderbedarf_info':
      return 'Additional/special needs note: Ongoing extra needs and extraordinary one-off expenses (e.g. braces, school trips) are shared separately.';
    case 'ch_default_living_costs_used':
      return `Default CH living cost estimate used (${str(p, 'defaultMonthly')} CHF/mo per adult). Enter actual costs for precision.`;
    case 'ch_high_surplus_info':
      return child
        ? `${child}: Child surplus exceeds ${str(p, 'threshold')} CHF/mo (review savings share / cap).`
        : warning.message;
    case 'ch_manko_detected':
      return child
        ? `${child}: Manko — Existenzminimum protected (cash shortfall ${str(p, 'barShortfall')} CHF/mo, care shortfall ${str(p, 'betreuungShortfall')} CHF/mo).`
        : warning.message;
    case 'ch_cantonal_allowance_local':
      return `Cantonal Familienzulagen (${str(p, 'region')}) applied locally; shared links without region default to the federal minimum.`;
    case 'ch_anspannung_schulstufen_info': {
      const age = str(p, 'youngestAge');
      const pct = str(p, 'expectedPct');
      return str(p, 'triggered') === '1'
        ? `Hypothetical income note (school-tier guideline, youngest child ~${age} yrs → ${pct}% workload): Courts may impute earning capacity on shortfall or zero income.`
        : `Hypothetical income note (school-tier guideline, youngest child ~${age} yrs → ${pct}% workload): Imputed capacity is not simulated automatically.`;
    }
    case 'ch_sonderbedarf_info':
      return 'Extraordinary child costs note (Art. 286(3) ZGB): Unforeseen major expenses (e.g. orthodontics) are split separately.';
    case 'at_fabo_maintenance_neutral':
      return 'Familienbonus Plus increases take-home Kontonetto only and is excluded from maintenance-relevant net (OGH).';
    case 'at_combined_sv_differenz':
      return 'Combined ASVG+SVS income may trigger a Differenzvorschreibung capped at HBGL; adjust custom SV if needed.';
    case 'benefit_progression_hint':
      return 'Wage-replacement benefits alongside taxable income may trigger progression effects (Progressionsvorbehalt) in the annual assessment.';
    case 'de_tax_class_orientation':
      return `Tax class ${str(p, 'taxClass')} is an orientation only; the final tax depends on annual assessment.`;
    case 'ch_tax_estimate_hint':
      return `Using indicative effective tax rate (${str(p, 'ratePct')}%). Enter your municipal rate to refine.`;
    case 'gross_net_fx_applied': {
      const curs = str(p, 'currencies');
      if (curs && curs !== 'CHF') {
        return `Mixed position currencies (${curs}) were converted into ${str(p, 'currency')}.`;
      }
      return `Mixed position currencies were converted into ${str(p, 'currency')} using 1 CHF = ${str(p, 'fxRate')} EUR.`;
    }
    case 'at_spousal_sketch_info':
      return 'Spousal support sketch (AT): 33% for single earner or 40% of combined income minus own income (fault and individual factors excluded).';
    case 'de_spousal_sketch_info':
      return 'Spousal support sketch (DE): 45% (employed, 9/20) or 50% (non-employed) of income difference after child support.';
    case 'ch_spousal_sketch_info':
      return 'Spousal support sketch (CH, two-stage): Covers recipient minimum need first, then splits remaining surplus 50/50 while protecting payer Existenzminimum.';
    case 'ch_spousal_manko_info':
      return `Spousal support Manko (${parent}): Payer Existenzminimum remains protected; deficit cannot be fully covered.`;
    case 'li_luxusgrenze_cap':
      return child
        ? `${child}: Claim capped at the Liechtenstein Luxusgrenze.`
        : warning.message;
    case 'li_wechselmodell_info':
      return child
        ? `${child}: Shared care (LI) settled via proportional offset between parents.`
        : warning.message;
    case 'li_existenzminimum_warning':
      return parent
        ? `${parent}: Remaining net after child support falls below the LI Existenzminimum sketch (${str(p, 'floorMonthly')} CHF/mo).`
        : warning.message;
    case 'li_anspannung_info':
      return str(p, 'triggered') === '1'
        ? `Imputed-income note LI (${fmtParentList(str(p, 'parentIds'), locale)}): Under § 140 ABGB FL, courts may impute earning capacity if income is zero or unreasonably low.`
        : 'Imputed-income note LI (§ 140 ABGB FL): Reasonable earning capacity is not simulated automatically.';
    case 'li_sonderbedarf_info':
      return 'Special-needs note (LI): Extraordinary expenses are separate from percentage-based maintenance.';
    case 'li_spousal_sketch_info':
      return 'Spousal support sketch (LI): 33% (single earner) or 40% combined minus own income (individual factors excluded).';
    case 'lu_case_by_case_info':
      return 'Luxembourg note: There is no statutory child-support table — figures use a non-binding needs-and-resources proportional sketch (Code civil LU).';
    case 'lu_subsistence_warning':
      return parent
        ? `${parent}: Outgoing support scaled to ${str(p, 'pct')}% to preserve the indicative subsistence floor (€${str(p, 'floorMonthly')}/mo).`
        : warning.message;
    case 'lu_sonderbedarf_info':
      return 'Extraordinary expenses note (LU / frais extraordinaires): Extraordinary child costs are split separately from ongoing support.';
    case 'lu_spousal_sketch_info':
      return 'Spousal support sketch (LU): 33% of income difference after child support (individual needs not modeled).';
    case 'be_renard_info':
      return 'Belgium note: There is no binding statutory table — figures follow a non-binding Art. 203 CC / Methode Renard orientation.';
    case 'be_subsistence_warning':
      return parent
        ? `${parent}: Outgoing support scaled to ${str(p, 'pct')}% to preserve the indicative subsistence floor (€${str(p, 'floorMonthly')}/mo).`
        : warning.message;
    case 'be_regional_allowance_local':
      return `Ostbelgien (DG) family allowance (${str(p, 'region')}) applied locally; shared links without region use the national base rate.`;
    case 'be_sonderbedarf_info':
      return 'Extraordinary costs note (BE / frais extraordinaires): Extraordinary child costs are split separately (Art. 203bis CC).';
    case 'be_spousal_sketch_info':
      return 'Spousal support sketch (BE, Art. 301 CC): 33% of post-child income difference, capped at 1/3 of payer net income.';
    case 'it_case_by_case_info':
      return 'Italy note: There is no statutory child-support table — figures use a non-binding Art. 337-ter Codice Civile proportional sketch.';
    case 'it_subsistence_warning':
      return parent
        ? `${parent}: Outgoing support scaled to ${str(p, 'pct')}% to preserve the indicative subsistence floor (€${str(p, 'floorMonthly')}/mo).`
        : warning.message;
    case 'it_bz_regional_allowance_local':
      return `South Tyrol Landeskindergeld (${str(p, 'region')}, +€70/mo) applied locally; shared links without region show only national Assegno Unico.`;
    case 'it_sonderbedarf_info':
      return 'Extraordinary expenses note (IT / spese straordinarie): Extraordinary child costs are shared separately from ongoing support.';
    case 'it_spousal_sketch_info':
      return 'Spousal support sketch (IT): 30% of post-child income difference (individual factors not modeled).';
    case 'fr_table_reference_info':
      return 'France note: Values follow the non-binding Ministère de la Justice reference table (revenu disponible above RSA socle).';
    case 'fr_caf_from_two_children_info':
      return 'CAF note: Base Allocations familiales in France start at 2 dependent children (€0 for a single child).';
    case 'fr_subsistence_warning':
      return parent
        ? `${parent}: Outgoing support scaled to ${str(p, 'pct')}% to preserve RSA socle (€${str(p, 'floorMonthly')}/mo).`
        : warning.message;
    case 'fr_sonderbedarf_info':
      return 'Extraordinary expenses note (FR / frais exceptionnels): Extraordinary child costs are split separately.';
    case 'fr_spousal_sketch_info':
      return 'Spousal support sketch (FR / prestation compensatoire): 30% of post-child difference (duration/asset factors excluded).';
    case 'nl_tremanormen_info':
      return 'Netherlands note: Values follow a non-binding Tremanormen sketch (behoefte, draagkracht with 30% woonbudget, zorgkorting).';
    case 'nl_draagkracht_shortfall':
      return child
        ? `${child}: Combined draagkracht covers ${str(p, 'pct')}% of child need (capped proportionally).`
        : warning.message;
    case 'nl_sonderbedarf_info':
      return 'Extraordinary expenses note (NL / buitengewone kosten): Extraordinary child costs are split separately.';
    case 'nl_spousal_sketch_info':
      return 'Spousal support sketch (NL / partneralimentatie): 30% of post-child difference (statutory duration limits excluded).';
    case 'ie_case_by_case_info':
      return 'Ireland note: No statutory child-maintenance table exists — figures follow a non-binding proportional sketch.';
    case 'ie_subsistence_warning':
      return parent
        ? `${parent}: Outgoing support scaled to ${str(p, 'pct')}% to preserve the indicative floor (€${str(p, 'floorMonthly')}/mo).`
        : warning.message;
    case 'ie_sonderbedarf_info':
      return 'Extraordinary expenses note (IE): Medical, educational, and childcare extras are typically agreed separately.';
    case 'ie_spousal_sketch_info':
      return 'Spousal maintenance sketch (IE): 30% of post-child difference (individual needs excluded).';
    case 'mt_case_by_case_info':
      return 'Malta note: No statutory child-maintenance table exists — figures follow a non-binding Civil Code proportional sketch.';
    case 'mt_subsistence_warning':
      return parent
        ? `${parent}: Outgoing support scaled to ${str(p, 'pct')}% to preserve the indicative floor (€${str(p, 'floorMonthly')}/mo).`
        : warning.message;
    case 'mt_sonderbedarf_info':
      return 'Extraordinary expenses note (MT): Extraordinary costs are split separately from periodic maintenance.';
    case 'mt_spousal_sketch_info':
      return 'Spousal maintenance sketch (MT): 30% of post-child difference (individual factors excluded).';
    case 'uk_cms_info':
      return 'UK note: Values follow the non-binding CMS Basic/Basic Plus formula orientation (CMS formally uses gross taxable income; £156,000/yr cap).';
    case 'uk_cms_cap_info':
      return 'CMS cap note: Income exceeds £156,000/yr (£3,000/wk) — top-ups require agreement or court order.';
    case 'uk_sonderbedarf_info':
      return 'Special expenses note (UK): School fees and major extraordinary expenses are separate from CMS rates.';
    case 'uk_spousal_sketch_info':
      return 'UK spousal maintenance sketch: 30% of post-child difference (needs/fairness not modeled).';
    case 'us_state_law_info':
      return 'US note: Child support is governed by state law — default uses a general Income Shares orientation. Set a local region (e.g. US-TX, US-NY, US-CA) for state guidance.';
    case 'us_state_guideline_local':
      return `US state guideline (${str(p, 'region')}) applied locally; shared links without region use the general US sketch.`;
    case 'us_subsistence_warning':
      return parent
        ? `${parent}: Outgoing support scaled to ${str(p, 'pct')}% to preserve the self-support reserve ($${str(p, 'floorMonthly')}/mo).`
        : warning.message;
    case 'us_sonderbedarf_info':
      return 'Add-on expenses note (US): Uninsured medical, extracurricular, and college costs are allocated separately.';
    case 'us_spousal_sketch_info':
      return 'US alimony sketch: 30% of post-child difference (varies substantially by state and marriage length).';
    case 'ca_guidelines_info':
      return 'Canada note: Orientation based on Federal Child Support Guidelines (line 15000 gross income basis; provincial tables & Quebec differ; s. 9 set-off at ≥40% care).';
    case 'ca_subsistence_warning':
      return 'Canada note: One parent income is at or below the Federal Guidelines low-income floor (CAD 14,400/yr).';
    case 'ca_sonderbedarf_info':
      return 'Section 7 expenses note (CA): Extraordinary expenses (medical, post-secondary, childcare) are shared proportionally to income.';
    case 'ca_spousal_sketch_info':
      return 'Canadian spousal support sketch (SSAG): 30% of post-child difference (SSAG uses individualized ranges).';
    case 'au_services_australia_info':
      return 'Australia note: Orientation based on Services Australia 8-step Child Support Formula (ATI minus self-support amount, care-% to cost-% curve).';
    case 'au_self_support_warning':
      return 'Australia note: One parent income is at or below the AU self-support amount.';
    case 'au_sonderbedarf_info':
      return 'Extraordinary expenses note (AU): School fees and major extras require binding agreements or court orders.';
    case 'au_spousal_sketch_info':
      return 'Australian spousal maintenance sketch: 30% of post-child difference (need and capacity factors excluded).';
    case 'uk_gn_orientation_hint':
      return 'UK PAYE/NI orientation uses England/Wales/NI bands (Scotland income tax bands differ).';
    case 'us_gn_state_tax_hint':
      return 'Federal IRS tax + FICA only — state and local income taxes are not modeled.';
    case 'fr_gn_quotient_hint':
      return `France orientation uses quotient familial (${str(p, 'parts')} parts) and flat cotisations (~22% employed / ~30% self-employed).`;
    case 'nl_gn_korting_hint':
      return 'NL Box 1 orientation includes algemene heffingskorting, arbeidskorting, and self-employed zelfstandigenaftrek/MKB-winstvrijstelling.';
    case 'ca_gn_provincial_hint':
      return 'Federal CRA tax + CPP/EI only — provincial/territorial taxes (incl. Quebec QPP) are not modeled.';
    case 'au_gn_orientation_hint':
      return 'ATO income tax + LITO + 2% Medicare Levy orientation (superannuation and HELP excluded).';
    case 'es_cgpj_info':
      return 'Spain note: Non-binding CGPJ Tablas orientadoras orientation.';
    case 'es_subsistence_warning':
      return 'Spain note: Income at or below the mínimo vital floor.';
    case 'es_sonderbedarf_info':
      return 'Extraordinary expenses note (ES): Gastos extraordinarios split separately.';
    case 'es_spousal_sketch_info':
      return 'ES spousal support sketch: 30% of post-child difference.';
    case 'nz_ird_info':
      return 'New Zealand note: IRD Child Support Formula orientation.';
    case 'nz_living_allowance_warning':
      return 'New Zealand note: Income at or below the living allowance.';
    case 'nz_sonderbedarf_info':
      return 'Special expenses note (NZ): Handled outside the IRD base formula.';
    case 'nz_spousal_sketch_info':
      return 'NZ spousal maintenance sketch: 30% of post-child difference.';
    case 'dk_familieretshuset_info':
      return 'Denmark note: Familieretshuset Normalbidrag orientation (7/7 = 0 DKK).';
    case 'dk_subsistence_warning':
      return 'Denmark note: Income at or below subsistence orientation.';
    case 'dk_sonderbedarf_info':
      return 'Special expenses note (DK): Separate applications for extras.';
    case 'dk_spousal_sketch_info':
      return 'DK ægtefællebidrag sketch: 30% of post-child difference.';
    case 'se_forsakringskassan_info':
      return 'Sweden note: Försäkringskassan schablonbelopp orientation.';
    case 'se_subsistence_warning':
      return 'Sweden note: Income at or below förbehållsbelopp.';
    case 'se_sonderbedarf_info':
      return 'Special expenses note (SE): Särskilda kostnader split separately.';
    case 'se_spousal_sketch_info':
      return 'SE spousal support sketch: 30% of post-child difference.';
    case 'no_nav_info':
      return 'Norway note: NAV Kostnadsmodellen orientation.';
    case 'no_subsistence_warning':
      return 'Norway note: Income at or below bidragsevne floor.';
    case 'no_sonderbedarf_info':
      return 'Special expenses note (NO): Handled separately via særtilskudd.';
    case 'no_spousal_sketch_info':
      return 'NO ektefellebidrag sketch: 30% of post-child difference.';
    case 'fi_elatusapu_info':
      return 'Finland note: Ministry of Justice elatusapu guidelines orientation.';
    case 'fi_subsistence_warning':
      return 'Finland note: Income at or below elatuskyky reserve.';
    case 'fi_sonderbedarf_info':
      return 'Special expenses note (FI): Handled separately in elatussopimus.';
    case 'fi_spousal_sketch_info':
      return 'FI puolison elatusapu sketch: 30% of post-child difference.';
    case 'is_medlag_info':
      return 'Iceland note: Base meðlag plus income-tiered sketch.';
    case 'is_subsistence_warning':
      return 'Iceland note: Income at or below subsistence floor.';
    case 'is_sonderbedarf_info':
      return 'Special expenses note (IS): Sérstakt framlag handled separately.';
    case 'is_spousal_sketch_info':
      return 'IS makalífeyrir sketch: 30% of post-child difference.';
    case 'hr_obiteljski_info':
      return 'Croatia note: Obiteljski zakon minimal amounts orientation (17%/20%/22%).';
    case 'hr_subsistence_warning':
      return 'Croatia note: Income at or below HR subsistence floor.';
    case 'hr_sonderbedarf_info':
      return 'Special expenses note (HR): Handled separately from statutory minimum.';
    case 'hr_spousal_sketch_info':
      return 'HR spousal support sketch: 30% of post-child difference.';
    case 'ba_porodicni_info':
      return 'Bosnia & Herzegovina note: Porodični zakon orientation (50% cap).';
    case 'ba_subsistence_warning':
      return 'Bosnia & Herzegovina note: Income at or below BA subsistence floor.';
    case 'ba_sonderbedarf_info':
      return 'Special expenses note (BA): Determined separately.';
    case 'ba_spousal_sketch_info':
      return 'BA spousal support sketch: 30% of post-child difference.';
    case 'rs_porodicni_info':
      return 'Serbia note: Porodični zakon Art. 162 orientation (50% cap).';
    case 'rs_subsistence_warning':
      return 'Serbia note: Income at or below RS subsistence reserve.';
    case 'rs_sonderbedarf_info':
      return 'Special expenses note (RS): Decided separately.';
    case 'rs_spousal_sketch_info':
      return 'RS spousal support sketch: 30% of post-child difference.';
    case 'me_porodicni_info':
      return 'Montenegro note: Porodični zakon CG Art. 265 orientation (50% cap).';
    case 'me_subsistence_warning':
      return 'Montenegro note: Income at or below ME subsistence reserve.';
    case 'me_sonderbedarf_info':
      return 'Special expenses note (ME): Handled separately.';
    case 'me_spousal_sketch_info':
      return 'ME spousal support sketch: 30% of post-child difference.';
    case 'si_druzinski_info':
      return 'Slovenia note: Družinski zakonik proportional sketch.';
    case 'si_subsistence_warning':
      return 'Slovenia note: Income at or below SI subsistence floor.';
    case 'si_sonderbedarf_info':
      return 'Special expenses note (SI): Split separately.';
    case 'si_spousal_sketch_info':
      return 'SI preživnina za zakonca sketch: 30% of post-child difference.';
    case 'es_gn_irpf_hint':
      return 'ES orientation combines national + indicative regional IRPF brackets and employee SS / autónomo flat rate.';
    case 'dk_gn_municipal_hint':
      return 'DK orientation uses 8% AM-bidrag, average municipal+base tax (~37.2%), and topskat (15%).';
    case 'se_gn_municipal_hint':
      return 'SE orientation uses average municipal tax (~32.4%), state tax (20%), and indicative jobbskatteavdrag.';
    case 'no_gn_orientation_hint':
      return 'NO orientation uses trygdeavgift, minstefradrag, 22% base tax, and 5-step trinnskatt.';
    case 'fi_gn_municipal_hint':
      return 'FI orientation uses employee pension+UI (~7.95%), average municipal tax (~7.5%), progressive state tax, and työtulovähennys.';
    case 'be_gn_municipal_hint':
      return 'BE orientation uses RSZ/ONSS (13.07%) or self-employed rate (~20.5%), tax-free allowance, progressive brackets, and ~7% municipal surtax.';
    case 'it_gn_irpef_hint':
      return 'IT orientation uses INPS (9.19% employed / ~24% self-employed), 3-tier IRPEF (23/35/43%), employment credit, and ~2% addizionali.';
    case 'lu_gn_class1_hint':
      return 'LU orientation uses Class 1 progressive brackets (0%–42%), 7% solidarity surcharge, and social contributions up to cap.';
    case 'li_gn_orientation_hint':
      return 'LI orientation uses AHV/IV/FAK/ALV (~5.35%) + indicative BVG (~5% above threshold) and state + municipal surcharge.';
    case 'ie_gn_paye_usc_hint':
      return 'IE orientation uses PAYE (20%/40%), Personal + Employee credits (€4,000), PRSI, and USC bands.';
    case 'nz_gn_paye_acc_hint':
      return 'NZ orientation uses progressive PAYE brackets (10.5%–39%) and ACC Earners’ Levy up to the annual cap.';
    case 'mt_gn_orientation_hint':
      return 'MT orientation uses single progressive tax bands (0%–35%) and capped Class 1/2 social security.';
    case 'is_gn_orientation_hint':
      return 'IS orientation uses pension contribution (4% / 12%), 3-tier combined state + municipal tax, and personal credit.';
    case 'hr_gn_orientation_hint':
      return 'HR orientation uses 20% MIO pension up to cap, €7,200 personal allowance, and 20%/30% income tax.';
    case 'ba_gn_orientation_hint':
      return 'BA orientation uses FBiH employee contributions (31% / 22% SE), personal allowance, and 10% flat income tax.';
    case 'rs_gn_orientation_hint':
      return 'RS orientation uses capped employee contributions (19.9%), 10% payroll tax, and annual income surtax.';
    case 'me_gn_orientation_hint':
      return 'ME orientation reflects Europe Now 2.0: 10% employee PIO pension and progressive 0%/9%/15% income tax.';
    case 'si_gn_orientation_hint':
      return 'SI orientation uses 22.1% employee social contributions, general allowance, and 5-tier dohodnina (16%–50%).';
    case 'eu_national_model_info':
      return `${str(p, 'country')} orientation: ${str(p, 'basis')} (non-binding).`;
    case 'eu_subsistence_floor_warning':
      return `${str(p, 'country')} note: Income at or below orientation subsistence floor (${str(p, 'floorMonthly')} ${str(p, 'currency')}/mo).`;
    case 'eu_statutory_cap_applied':
      return parent
        ? `${parent}: ${str(p, 'country')} statutory cap (${str(p, 'capPct')}% of net) applied.`
        : `${str(p, 'country')} statutory cap (${str(p, 'capPct')}%) applied.`;
    case 'eu_benefit_non_deductible_info':
      return `${str(p, 'country')} note: ${str(p, 'benefitName')} is not deducted from parent maintenance.`;
    case 'eu_special_needs_info':
      return `Special expenses note (${str(p, 'country')}): Extraordinary costs are split separately.`;
    case 'eu_spousal_sketch_info':
      return `${str(p, 'country')} spousal support sketch: ${str(p, 'pct')}% of post-child difference.`;
    case 'eu_gn_orientation_hint':
      return `${str(p, 'country')} orientation (Gross→Net): ${str(p, 'summary')}.`;
    default:
      return warning.message;
  }
}

