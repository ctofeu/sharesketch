import { renderExtraLocalePrompt } from './locales/promptsExtra';
import type { Locale } from './locale';

export type PromptTemplateId =
  | 'income_doc'
  | 'divorce_agreement'
  | 'care_calendar'
  | 'full_scenario'
  | 'gross_net_private';

export interface PromptTemplateMeta {
  id: PromptTemplateId;
  kind: 'partial' | 'full' | 'private';
  supportsTargetParent?: boolean;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

export const PROMPT_TEMPLATES: readonly PromptTemplateMeta[] = [
  {
    id: 'income_doc',
    kind: 'partial',
    supportsTargetParent: true,
    title: {
      de: 'Steuerbescheid / Einkommen',
      en: 'Tax / Income statement',
      fr: 'Avis fiscal / Revenus',
      it: 'Dichiarazione / Redditi',
      nl: 'Belastingaangifte / Inkomen',
      lb: 'Steierbescheed / Akommes',
      rm: 'Attest da taglia / Entrada',
    },
    description: {
      de: 'Extrahiert Jahresnetto und Betrachtungsjahr für ein gewähltes Elternteil als Teil-Import.',
      en: 'Extracts net annual income and reference year for one target parent as a partial import.',
      fr: 'Extrait le revenu net annuel et l’année de référence pour un parent cible en import partiel.',
      it: 'Estrae il reddito netto annuo e l’anno di riferimento per un genitore in import parziale.',
      nl: 'Extraheert het netto jaarinkomen en referentiejaar voor één ouder als deelimport.',
      lb: 'Extrahéiert d’Joresnetto an d’Betrachtungsjoer fir een Elterendeel als Deel-Import.',
      rm: 'Extrahescha il netto annual e l’onn da referenza per in genitur sco import parzial.',
    },
  },
  {
    id: 'divorce_agreement',
    kind: 'partial',
    title: {
      de: 'Scheidungsurkunde / Vergleich',
      en: 'Divorce / Custody agreement',
      fr: 'Acte de divorce / Accord',
      it: 'Atto di divorzio / Accordo',
      nl: 'Echtscheidingsakte / Regeling',
      lb: 'Scheedungsurkunde / Verglach',
      rm: 'Convenziun da divorzi / Tgira',
    },
    description: {
      de: 'Extrahiert Kinder (anonymisiert), Betreuungsanteile und optionalen Ehegattenunterhalt.',
      en: 'Extracts anonymized children, care shares, and optional spousal support.',
      fr: 'Extrait les enfants (anonymisés), les parts de garde et la pension entre époux optionnelle.',
      it: 'Estrae i figli (anonimizzati), le quote di cura e l’eventuale assegno coniugale.',
      nl: 'Extraheert geanonimiseerde kinderen, zorgaandelen en optionele partneralimentatie.',
      lb: 'Extrahéiert Kanner (anonymiséiert), Betreiungsandeeler an optionalen Ehegattenunterhalt.',
      rm: 'Extrahescha uffants (anonimisads), quotas da tgira e mantegniment conjugal optional.',
    },
  },
  {
    id: 'care_calendar',
    kind: 'partial',
    title: {
      de: 'Betreuungskalender',
      en: 'Care calendar',
      fr: 'Calendrier de garde',
      it: 'Calendario di cura',
      nl: 'Zorgkalender',
      lb: 'Betreiungskalenner',
      rm: 'Chalender da tgira',
    },
    description: {
      de: 'Rechnet Betreuungstage oder -nächte in Anteile (0..1, Summe 1) für den Teil-Import um.',
      en: 'Converts care days or nights into normalized shares (0..1, summing to 1).',
      fr: 'Convertit les jours ou nuits de garde en parts normalisées (0..1, somme 1).',
      it: 'Converte giorni o notti di cura in quote normalizzate (0..1, somma 1).',
      nl: 'Zet zorgdagen of -nachten om in genormaliseerde aandelen (0..1, som 1).',
      lb: 'Rechne Betreiungsdeeg oder -nuechten an Anteiler (0..1, Zomm 1) ëm.',
      rm: 'Converta dis u notgs da tgira en quotas normalisadas (0..1, summa 1).',
    },
  },
  {
    id: 'full_scenario',
    kind: 'full',
    title: {
      de: 'Komplettes Szenario (v2)',
      en: 'Full scenario (v2)',
      fr: 'Scénario complet (v2)',
      it: 'Scenario completo (v2)',
      nl: 'Volledig scenario (v2)',
      lb: 'Komplett Szenario (v2)',
      rm: 'Scenari cumplet (v2)',
    },
    description: {
      de: 'Erstellt ein vollständiges, anonymisiertes ShareSketch-v2-JSON aus Freitext oder Unterlagen.',
      en: 'Builds a complete anonymized ShareSketch v2 JSON from free text or documents.',
      fr: 'Crée un JSON ShareSketch v2 complet et anonymisé à partir de texte libre ou de documents.',
      it: 'Crea un JSON ShareSketch v2 completo e anonimizzato da testo libero o documenti.',
      nl: 'Maakt een volledige, geanonimiseerde ShareSketch v2-JSON uit vrije tekst of documenten.',
      lb: 'Erstellt e kompletten, anonymiséierten ShareSketch-v2-JSON aus Fräitext oder Dokumenter.',
      rm: 'Crea in JSON ShareSketch v2 cumplet ed anonimisà da text liber u documents.',
    },
  },
  {
    id: 'gross_net_private',
    kind: 'private',
    title: {
      de: 'Privat: Brutto→Netto (lokal)',
      en: 'Private: Gross→Net (local)',
      fr: 'Privé : Brut→Net (local)',
      it: 'Privato: Lordo→Netto (locale)',
      nl: 'Privé: Bruto→Netto (lokaal)',
      lb: 'Privat: Brutto→Netto (lokal)',
      rm: 'Privat: Brut→Net (local)',
    },
    description: {
      de: 'Extrahiert Brutto, Gewinn, SV und Absetzbeträge für den privaten Brutto-Netto-Rechner eines Elternteils (nicht zum Teilen).',
      en: 'Extracts gross, profit, social security, and reliefs for one parent’s private Gross-to-Net calculator (not for sharing).',
      fr: 'Extrait brut, bénéfice, cotisations et déductions pour le calculateur privé Brut→Net d’un parent (non partagé).',
      it: 'Estrae lordo, utile, contributi e detrazioni per il calcolatore privato Lordo→Netto (non condiviso).',
      nl: 'Extraheert bruto, winst, sociale bijdragen en aftrekken voor de privé Bruto→Netto-rekenaar (niet gedeeld).',
      lb: 'Extrahéiert Brutto, Gewënn, SV an Ofsetzbeträg fir de private Brutto-Netto-Rechner (net fir ze deelen).',
      rm: 'Extrahescha brut, gudogn, segirezza sociala e deducziuns per il calculatur privat Brut→Net (betg cundividì).',
    },
  },
];

export function renderPromptTemplate(
  id: PromptTemplateId,
  locale: Locale,
  targetParentId = 'parent_a',
): string {
  const safeParent = /^parent_[a-f]$/.test(targetParentId) ? targetParentId : 'parent_a';

  if (locale !== 'de' && locale !== 'en') {
    return renderExtraLocalePrompt(id, locale, safeParent);
  }

  if (locale === 'de') {
    switch (id) {
      case 'income_doc':
        return [
          'Du bereitest anonymisierte JSON-Daten für den Szenario-Rechner "ShareSketch" vor.',
          'Analysiere den beigefügten Einkommensnachweis (z. B. Steuerbescheid, Lohnzettel, EÜR).',
          '',
          'STRIKTE DATENSCHUTZ-REGELN:',
          '- Übernimm KEINE Klarnamen, Adressen, Steuernummern, SVNR/AHV-Nummern, Arbeitgeber, IBANs oder Aktenzeichen.',
          '- Füge KEINE Felder "lang" oder "region" hinzu.',
          '- Gib AUSSCHLIESSLICH gültiges JSON ohne weiteren Begleittext aus.',
          '',
          'AUFGABE:',
          `- Ermittle das Betrachtungsjahr ("year") und den nachhaltigen Netto-Gesamtjahresbetrag ("netAnnual" in EUR/CHF als ganze Zahl >= 0, inkl. anteiliger Sonderzahlungen wie 13./14. Gehalt falls vorhanden) für "${safeParent}".`,
          '- Wenn der Nachweis unsicher ist, nutze eine konservative Schätzung und runde auf ganze Euro/Franken.',
          '',
          'ERWARTETES JSON-FORMAT (Teil-Import):',
          '{',
          '  "v": 2,',
          '  "partial": true,',
          '  "year": 2026,',
          '  "parents": {',
          `    "${safeParent}": { "netAnnual": 0 }`,
          '  }',
          '}',
        ].join('\n');

      case 'divorce_agreement':
        return [
          'Du bereitest anonymisierte JSON-Daten für den Szenario-Rechner "ShareSketch" vor.',
          'Analysiere die beigefügte Scheidungsurkunde, Vereinbarung oder den Vergleich.',
          '',
          'STRIKTE DATENSCHUTZ-REGELN:',
          '- Ersetze alle Personen vollständig durch Pseudonyme: "parent_a", "parent_b", "parent_c" ... und "child_1", "child_2" ...',
          '- Übernimm KEINE Klarnamen, Adressen, Gerichts-Aktenzeichen, IBANs oder Ausweis-/Steuernummern.',
          '- Geburtsdaten so sparsam wie möglich: bevorzugt "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") oder nur "YYYY" (optional "YYYY-MM").',
          '- Füge KEINE Felder "lang" oder "region" hinzu.',
          '- Gib AUSSCHLIESSLICH gültiges JSON ohne Begleittext aus.',
          '',
          'ERWARTETES JSON-FORMAT (Teil-Import):',
          '{',
          '  "v": 2,',
          '  "partial": true,',
          '  "year": 2026,',
          '  "children": [',
          '    {',
          '      "id": "child_1",',
          '      "birth": "2016",',
          '      "careShareA": 0.5,',
          '      "payoutMode": "between_parents"',
          '    }',
          '  ],',
          '  "spousals": [',
          '    {',
          '      "enabled": true,',
          '      "mode": "manual",',
          '      "manualAnnual": 0,',
          '      "manualPayer": "parent_a"',
          '    }',
          '  ]',
          '}',
          '',
          'HINWEIS:',
          '- Entferne "spousals", falls kein Ehegattenunterhalt vereinbart ist.',
          '- Bei Direktzahlung an ein volljähriges Kind nutze "payoutMode": "direct_to_child".',
          '- Bei Patchwork (> 2 Eltern) ergänze je Kind "parentShares" (z. B. { "parent_a": 0.5, "parent_c": 0.5 }).',
        ].join('\n');

      case 'care_calendar':
        return [
          'Du bereitest anonymisierte JSON-Daten für den Szenario-Rechner "ShareSketch" vor.',
          'Berechne aus dem beigefügten Betreuungskalender oder der Textbeschreibung die Betreuungsanteile (Summe = 1.0, gerundet auf 4 Nachkommastellen).',
          '',
          'STRIKTE DATENSCHUTZ-REGELN:',
          '- Keine Klarnamen, Orte, Schulnamen oder Termine mit Detailtext übernehmen.',
          '- Nur Pseudonyme "parent_a", "parent_b" (ggf. "parent_c") und "child_1", "child_2" ... verwenden.',
          '- Füge KEINE Felder "lang" oder "region" hinzu.',
          '- Gib AUSSCHLIESSLICH gültiges JSON ohne Begleittext aus.',
          '',
          'ERWARTETES JSON-FORMAT (Teil-Import, 2 Eltern):',
          '{',
          '  "v": 2,',
          '  "partial": true,',
          '  "children": [',
          '    { "id": "child_1", "careShareA": 0.5 }',
          '  ]',
          '}',
          '',
          'Bei 3+ Eltern oder Patchwork stattdessen "parentShares" setzen (Summe exakt 1.0), z. B. { "parent_a": 0.4, "parent_b": 0.4, "parent_c": 0.2 }.',
        ].join('\n');

      case 'full_scenario':
        return [
          'Du erstellst ein vollständiges, anonymisiertes Szenario-JSON für den Rechner "ShareSketch" (Schema v: 2).',
          '',
          'STRIKTE DATENSCHUTZ-REGELN:',
          '- KEINE Klarnamen, Adressen, Steuernummern, SVNR/AHV, IBANs oder Aktenzeichen.',
          '- KEINE Felder "lang", "region" oder "label".',
          '- Geburtsdaten sparsam: bevorzugt "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") oder "YYYY".',
          '- Gib AUSSCHLIESSLICH gültiges JSON ohne Begleittext aus.',
          '',
          'ERWARTETES JSON-FORMAT:',
          '{',
          '  "v": 2,',
          '  "modelId": "generic_v1",',
          '  "year": 2026,',
          '  "child": { "id": "child_1", "ageBracket": "3-9", "careShareA": 0.5 },',
          '  "parents": {',
          '    "a": { "netAnnual": 0, "pct": 20 },',
          '    "b": { "netAnnual": 0, "pct": 20 }',
          '  }',
          '}',
          '',
          'Optional bei Bedarf: "children": [...], "extraParents": [{ "id": "parent_c", "netAnnual": 0, "pct": 20 }], "spousal": { ... }, "extraSpousals": [...].',
        ].join('\n');

      case 'gross_net_private':
        return [
          'Du erstellst ein STRIKT LOKALES privates JSON für den Brutto-Netto-Rechner in "ShareSketch".',
          'Analysiere den beigefügten Lohnzettel, Steuerbescheid oder die EÜR / Einnahmen-Ausgaben-Rechnung.',
          '',
          'STRIKTE DATENSCHUTZ-REGELN:',
          '- Übernimm KEINE Klarnamen, Adressen, Steuernummern, SVNR/AHV-Nummern, IBANs oder Arbeitgebern.',
          '- Füge KEINE Felder "lang" oder "region" hinzu.',
          '- Diese Datei ist rein lokal (localOnly) und wird niemals geteilt.',
          '- Gib AUSSCHLIESSLICH gültiges JSON ohne Begleittext aus.',
          '',
          'ERWARTETES JSON-FORMAT (Brutto→Netto privat):',
          '{',
          '  "kind": "sharesketch_gross_net_private",',
          '  "v": 1,',
          '  "localOnly": true,',
          '  "input": {',
          '    "country": "AT",',
          '    "year": 2026,',
          '    "positions": [',
          '      { "id": "pos_1", "kind": "employed", "basis": "gross", "amount": 0, "multiplier": 14 }',
          '    ],',
          '    "extraTaxDeductibleAnnual": 0,',
          '    "extraTaxCreditAnnual": 0,',
          '    "customMaintenanceAdjustmentAnnual": 0',
          '  }',
          '}',
          '',
          'Mögliche "kind": "employed" | "self_employed" | "childcare_benefit" | "unemployment_benefit" | "other_taxable" | "other_net" ("basis": "gross" | "net").',
        ].join('\n');
    }
  }

  // English templates
  switch (id) {
    case 'income_doc':
      return [
        'You prepare anonymized JSON data for the scenario calculator "ShareSketch".',
        'Analyze the attached income document (e.g. tax assessment, payslip, annual statement).',
        '',
        'STRICT PRIVACY RULES:',
        '- Do NOT include real names, addresses, tax IDs, social security numbers, employers, IBANs, or case numbers.',
        '- Do NOT add "lang" or "region" fields.',
        '- Output ONLY valid JSON with no surrounding prose.',
        '',
        'TASK:',
        `- Extract the reference year ("year") and annual net income ("netAnnual" >= 0 as integer, including regular bonuses like 13th/14th salary if applicable) for "${safeParent}".`,
        '',
        'EXPECTED JSON FORMAT (partial import):',
        '{',
        '  "v": 2,',
        '  "partial": true,',
        '  "year": 2026,',
        '  "parents": {',
        `    "${safeParent}": { "netAnnual": 0 }`,
        '  }',
        '}',
      ].join('\n');

    case 'divorce_agreement':
      return [
        'You prepare anonymized JSON data for the scenario calculator "ShareSketch".',
        'Analyze the attached divorce decree, custody agreement, or settlement.',
        '',
        'STRICT PRIVACY RULES:',
        '- Replace all people with pseudonyms: "parent_a", "parent_b", "parent_c" ... and "child_1", "child_2" ...',
        '- Do NOT include real names, addresses, court file numbers, IBANs, or ID numbers.',
        '- Keep birth dates minimal: prefer "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") or "YYYY" only (optional "YYYY-MM").',
        '- Do NOT add "lang" or "region" fields.',
        '- Output ONLY valid JSON with no surrounding prose.',
        '',
        'EXPECTED JSON FORMAT (partial import):',
        '{',
        '  "v": 2,',
        '  "partial": true,',
        '  "year": 2026,',
        '  "children": [',
        '    {',
        '      "id": "child_1",',
        '      "birth": "2016",',
        '      "careShareA": 0.5,',
        '      "payoutMode": "between_parents"',
        '    }',
        '  ],',
        '  "spousals": [',
        '    {',
        '      "enabled": true,',
        '      "mode": "manual",',
        '      "manualAnnual": 0,',
        '      "manualPayer": "parent_a"',
        '    }',
        '  ]',
        '}',
        '',
        'NOTES:',
        '- Omit "spousals" if no spousal support is agreed.',
        '- Use "payoutMode": "direct_to_child" for direct payments to an adult child.',
        '- For patchwork (>2 parents), include "parentShares" per child (e.g. { "parent_a": 0.5, "parent_c": 0.5 }).',
      ].join('\n');

    case 'care_calendar':
      return [
        'You prepare anonymized JSON data for the scenario calculator "ShareSketch".',
        'Convert the attached care calendar or schedule description into normalized care shares (sum = 1.0, rounded to 4 decimals).',
        '',
        'STRICT PRIVACY RULES:',
        '- Do NOT include real names, locations, school names, or private event details.',
        '- Use only pseudonyms "parent_a", "parent_b" (and optionally "parent_c") and "child_1", "child_2" ...',
        '- Do NOT add "lang" or "region" fields.',
        '- Output ONLY valid JSON with no surrounding prose.',
        '',
        'EXPECTED JSON FORMAT (partial import, 2 parents):',
        '{',
        '  "v": 2,',
        '  "partial": true,',
        '  "children": [',
        '    { "id": "child_1", "careShareA": 0.5 }',
        '  ]',
        '}',
        '',
        'For 3+ parents or patchwork, use "parentShares" (summing to 1.0), e.g. { "parent_a": 0.4, "parent_b": 0.4, "parent_c": 0.2 }.',
      ].join('\n');

    case 'full_scenario':
      return [
        'You create a complete, anonymized scenario JSON for the calculator "ShareSketch" (schema v: 2).',
        '',
        'STRICT PRIVACY RULES:',
        '- NO real names, addresses, tax IDs, social security numbers, IBANs, or case numbers.',
        '- NO "lang", "region", or "label" fields.',
        '- Keep birth dates minimal: prefer "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") or "YYYY".',
        '- Output ONLY valid JSON with no surrounding prose.',
        '',
        'EXPECTED JSON FORMAT:',
        '{',
        '  "v": 2,',
        '  "modelId": "generic_v1",',
        '  "year": 2026,',
        '  "child": { "id": "child_1", "ageBracket": "3-9", "careShareA": 0.5 },',
        '  "parents": {',
        '    "a": { "netAnnual": 0, "pct": 20 },',
        '    "b": { "netAnnual": 0, "pct": 20 }',
        '  }',
        '}',
        '',
        'Optional if needed: "children": [...], "extraParents": [{ "id": "parent_c", "netAnnual": 0, "pct": 20 }], "spousal": { ... }, "extraSpousals": [...].',
      ].join('\n');

    case 'gross_net_private':
      return [
        'You prepare a STRICTLY LOCAL private JSON export for the "ShareSketch" Gross-to-Net calculator.',
        'Analyze the attached payslip, tax assessment, or profit-and-loss statement.',
        '',
        'STRICT PRIVACY RULES:',
        '- Do NOT include real names, addresses, tax IDs, social security numbers (SVNR/AHV/Steuer-ID), IBANs, or employer names.',
        '- Do NOT add "lang" or "region" fields.',
        '- This file is strictly localOnly and will NOT be put into share links.',
        '- Output ONLY valid JSON with no surrounding prose.',
        '',
        'EXPECTED JSON FORMAT (private Gross-to-Net):',
        '{',
        '  "kind": "sharesketch_gross_net_private",',
        '  "v": 1,',
        '  "localOnly": true,',
        '  "input": {',
        '    "country": "AT",',
        '    "year": 2026,',
        '    "positions": [',
        '      { "id": "pos_1", "kind": "employed", "basis": "gross", "amount": 0, "multiplier": 14 }',
        '    ],',
        '    "extraTaxDeductibleAnnual": 0,',
        '    "extraTaxCreditAnnual": 0,',
        '    "customMaintenanceAdjustmentAnnual": 0',
        '  }',
        '}',
        '',
        'Allowed "kind": "employed" | "self_employed" | "childcare_benefit" | "unemployment_benefit" | "other_taxable" | "other_net" ("basis": "gross" | "net").',
      ].join('\n');
  }
}
