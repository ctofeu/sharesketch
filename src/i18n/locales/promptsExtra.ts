import type { PromptTemplateId } from '../promptTemplates';
import type { ExtraLocale } from './legalExtra';

export function renderExtraLocalePrompt(
  id: PromptTemplateId,
  locale: ExtraLocale,
  safeParent: string,
): string {
  const schemaIncome = [
    '{',
    '  "v": 2,',
    '  "partial": true,',
    '  "year": 2026,',
    '  "parents": {',
    `    "${safeParent}": { "netAnnual": 0 }`,
    '  }',
    '}',
  ];

  const schemaDivorce = [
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
  ];

  const schemaCare = [
    '{',
    '  "v": 2,',
    '  "partial": true,',
    '  "children": [',
    '    { "id": "child_1", "careShareA": 0.5 }',
    '  ]',
    '}',
  ];

  const schemaFull = [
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
  ];

  const schemaGrossNet = [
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
  ];

  if (locale === 'fr') {
    switch (id) {
      case 'income_doc':
        return [
          'Vous préparez des données JSON anonymisées pour le calculateur de scénarios « ShareSketch ».',
          'Analysez le justificatif de revenus joint (avis d’imposition, fiche de paie, bilan annuel).',
          '',
          'RÈGLES STRICTES DE CONFIDENTIALITÉ :',
          '- N’incluez AUCUN nom réel, adresse, numéro fiscal/sécurité sociale, employeur, IBAN ou numéro de dossier.',
          '- N’ajoutez PAS les champs « lang » ou « region ».',
          '- Renvoyez UNIQUEMENT un JSON valide sans texte autour.',
          '',
          'TÂCHE :',
          `- Extrayez l’année de référence ("year") et le revenu net annuel ("netAnnual" >= 0 entier, primes régulières incluses) pour "${safeParent}".`,
          '',
          'FORMAT JSON ATTENDU (import partiel) :',
          ...schemaIncome,
        ].join('\n');
      case 'divorce_agreement':
        return [
          'Vous préparez des données JSON anonymisées pour le calculateur de scénarios « ShareSketch ».',
          'Analysez la convention de divorce, de garde ou l’accord joint.',
          '',
          'RÈGLES STRICTES DE CONFIDENTIALITÉ :',
          '- Remplacez toutes les personnes par des pseudonymes : "parent_a", "parent_b", "parent_c" ... et "child_1", "child_2" ...',
          '- N’incluez AUCUN nom réel, adresse, numéro de dossier, IBAN ou identifiant.',
          '- Limitez les dates de naissance : privilégiez "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") ou "YYYY" seul (optionnel "YYYY-MM").',
          '- N’ajoutez PAS les champs « lang » ou « region ».',
          '- Renvoyez UNIQUEMENT un JSON valide sans texte autour.',
          '',
          'FORMAT JSON ATTENDU (import partiel) :',
          ...schemaDivorce,
          '',
          'REMARQUES :',
          '- Supprimez "spousals" s’il n’y a pas de pension entre époux.',
          '- Utilisez "payoutMode": "direct_to_child" pour un versement direct à un enfant majeur.',
          '- Pour une famille recomposée (>2 parents), utilisez "parentShares" (somme = 1.0).',
        ].join('\n');
      case 'care_calendar':
        return [
          'Vous préparez des données JSON anonymisées pour le calculateur « ShareSketch ».',
          'Convertissez le calendrier de garde en parts normalisées (somme = 1.0, arrondies à 4 décimales).',
          '',
          'RÈGLES STRICTES DE CONFIDENTIALITÉ :',
          '- Aucun nom réel, lieu, école ou détail privé.',
          '- Utilisez uniquement "parent_a", "parent_b" (et "parent_c") et "child_1", "child_2" ...',
          '- N’ajoutez PAS les champs « lang » ou « region ».',
          '- Renvoyez UNIQUEMENT un JSON valide sans texte autour.',
          '',
          'FORMAT JSON ATTENDU (import partiel, 2 parents) :',
          ...schemaCare,
          '',
          'À partir de 3 parents, utilisez "parentShares" (somme exactement 1.0).',
        ].join('\n');
      case 'full_scenario':
        return [
          'Vous créez un JSON de scénario complet et anonymisé pour « ShareSketch » (schéma v: 2).',
          '',
          'RÈGLES STRICTES DE CONFIDENTIALITÉ :',
          '- AUCUN nom réel, adresse, numéro fiscal/social, IBAN ou numéro de dossier.',
          '- AUCUN champ "lang", "region" ou "label".',
          '- Privilégiez "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") ou "YYYY".',
          '- Renvoyez UNIQUEMENT un JSON valide sans texte autour.',
          '',
          'FORMAT JSON ATTENDU :',
          ...schemaFull,
          '',
          'Optionnel : "children", "extraParents", "spousal", "extraSpousals".',
        ].join('\n');
      case 'gross_net_private':
        return [
          'Vous préparez un JSON privé STRICTEMENT LOCAL pour le calculateur Brut→Net de « ShareSketch ».',
          'Analysez la fiche de paie, l’avis d’imposition ou le compte de résultat joint.',
          '',
          'RÈGLES STRICTES DE CONFIDENTIALITÉ :',
          '- N’incluez AUCUN nom réel, adresse, numéro fiscal/social, IBAN ou employeur.',
          '- N’ajoutez PAS les champs « lang » ou « region ».',
          '- Ce fichier est localOnly et ne sera jamais partagé.',
          '- Renvoyez UNIQUEMENT un JSON valide sans texte autour.',
          '',
          'FORMAT JSON ATTENDU (Brut→Net privé) :',
          ...schemaGrossNet,
          '',
          'Valeurs autorisées pour "kind" : "employed" | "self_employed" | "childcare_benefit" | "unemployment_benefit" | "other_taxable" | "other_net" ("basis": "gross" | "net").',
        ].join('\n');
    }
  }

  if (locale === 'it') {
    switch (id) {
      case 'income_doc':
        return [
          'Stai preparando dati JSON anonimizzati per il calcolatore «ShareSketch».',
          'Analizza il documento di reddito allegato (dichiarazione dei redditi, busta paga, bilancio).',
          '',
          'REGOLE RIGOROSE DI PRIVACY:',
          '- NON includere nomi reali, indirizzi, codici fiscali/previdenziali, datori di lavoro, IBAN o numeri di pratica.',
          '- NON aggiungere i campi "lang" o "region".',
          '- Restituisci ESCLUSIVAMENTE JSON valido senza testo aggiuntivo.',
          '',
          'COMPITO:',
          `- Estrai l’anno di riferimento ("year") e il reddito netto annuo ("netAnnual" >= 0 intero, incluse mensilità aggiuntive regolari) per "${safeParent}".`,
          '',
          'FORMATO JSON ATTESO (import parziale):',
          ...schemaIncome,
        ].join('\n');
      case 'divorce_agreement':
        return [
          'Stai preparando dati JSON anonimizzati per il calcolatore «ShareSketch».',
          'Analizza la sentenza di divorzio, l’accordo di affidamento o la conciliazione allegata.',
          '',
          'REGOLE RIGOROSE DI PRIVACY:',
          '- Sostituisci tutte le persone con pseudonimi: "parent_a", "parent_b", "parent_c" ... e "child_1", "child_2" ...',
          '- NON includere nomi reali, indirizzi, numeri di fascicolo, IBAN o documenti.',
          '- Minimizza le date di nascita: preferisci "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") o solo "YYYY" (opzionale "YYYY-MM").',
          '- NON aggiungere i campi "lang" o "region".',
          '- Restituisci ESCLUSIVAMENTE JSON valido senza testo aggiuntivo.',
          '',
          'FORMATO JSON ATTESO (import parziale):',
          ...schemaDivorce,
          '',
          'NOTE:',
          '- Rimuovi "spousals" se non è previsto un assegno coniugale.',
          '- Usa "payoutMode": "direct_to_child" per pagamenti diretti a un figlio maggiorenne.',
          '- Per famiglie allargate (>2 genitori), usa "parentShares" (somma = 1.0).',
        ].join('\n');
      case 'care_calendar':
        return [
          'Stai preparando dati JSON anonimizzati per il calcolatore «ShareSketch».',
          'Converti il calendario di cura in quote normalizzate (somma = 1.0, arrotondate a 4 decimali).',
          '',
          'REGOLE RIGOROSE DI PRIVACY:',
          '- Nessun nome reale, luogo, scuola o dettaglio privato.',
          '- Usa solo "parent_a", "parent_b" (ed eventualmente "parent_c") e "child_1", "child_2" ...',
          '- NON aggiungere i campi "lang" o "region".',
          '- Restituisci ESCLUSIVAMENTE JSON valido senza testo aggiuntivo.',
          '',
          'FORMATO JSON ATTESO (import parziale, 2 genitori):',
          ...schemaCare,
          '',
          'Con 3+ genitori usa "parentShares" (somma esattamente 1.0).',
        ].join('\n');
      case 'full_scenario':
        return [
          'Crea un JSON di scenario completo e anonimizzato per «ShareSketch» (schema v: 2).',
          '',
          'REGOLE RIGOROSE DI PRIVACY:',
          '- NESSUN nome reale, indirizzo, codice fiscale/previdenziale, IBAN o numero di pratica.',
          '- NESSUN campo "lang", "region" o "label".',
          '- Preferisci "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") o "YYYY".',
          '- Restituisci ESCLUSIVAMENTE JSON valido senza testo aggiuntivo.',
          '',
          'FORMATO JSON ATTESO:',
          ...schemaFull,
          '',
          'Opzionali: "children", "extraParents", "spousal", "extraSpousals".',
        ].join('\n');
      case 'gross_net_private':
        return [
          'Prepara un JSON privato STRETTAMENTE LOCALE per il calcolatore Lordo→Netto di «ShareSketch».',
          'Analizza la busta paga, dichiarazione fiscale o conto economico allegato.',
          '',
          'REGOLE RIGOROSE DI PRIVACY:',
          '- NON includere nomi reali, indirizzi, codici fiscali/previdenziali, IBAN o datori di lavoro.',
          '- NON aggiungere i campi "lang" o "region".',
          '- Questo file è localOnly e non verrà mai condiviso.',
          '- Restituisci ESCLUSIVAMENTE JSON valido senza testo aggiuntivo.',
          '',
          'FORMATO JSON ATTESO (Lordo→Netto privato):',
          ...schemaGrossNet,
          '',
          'Valori ammessi per "kind": "employed" | "self_employed" | "childcare_benefit" | "unemployment_benefit" | "other_taxable" | "other_net" ("basis": "gross" | "net").',
        ].join('\n');
    }
  }

  if (locale === 'nl') {
    switch (id) {
      case 'income_doc':
        return [
          'U bereidt geanonimiseerde JSON-gegevens voor de scenariorekenaar "ShareSketch" voor.',
          'Analyseer het bijgevoegde inkomensdocument (belastingaangifte, loonfiche, jaarrekening).',
          '',
          'STRIKTE PRIVACYREGELS:',
          '- Neem GEEN echte namen, adressen, rijksregister-/belastingnummers, werkgevers, IBAN’s of dossiernummers op.',
          '- Voeg GEEN velden "lang" of "region" toe.',
          '- Geef UITSLUITEND geldige JSON terug zonder begeleidende tekst.',
          '',
          'OPDRACHT:',
          `- Extraheer het referentiejaar ("year") en het netto jaarinkomen ("netAnnual" >= 0 geheel getal, incl. vaste eindejaarspremie/vakantiegeld indien van toepassing) voor "${safeParent}".`,
          '',
          'VERWACHT JSON-FORMAAT (deelimport):',
          ...schemaIncome,
        ].join('\n');
      case 'divorce_agreement':
        return [
          'U bereidt geanonimiseerde JSON-gegevens voor "ShareSketch" voor.',
          'Analyseer de bijgevoegde echtscheidingsakte, ouderschapsregeling of overeenkomst.',
          '',
          'STRIKTE PRIVACYREGELS:',
          '- Vervang alle personen door pseudoniemen: "parent_a", "parent_b", "parent_c" ... en "child_1", "child_2" ...',
          '- Neem GEEN echte namen, adressen, zaaknummers, IBAN’s of identificatienummers op.',
          '- Houd geboortedata minimaal: bij voorkeur "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") of enkel "YYYY" (optioneel "YYYY-MM").',
          '- Voeg GEEN velden "lang" of "region" toe.',
          '- Geef UITSLUITEND geldige JSON terug zonder extra tekst.',
          '',
          'VERWACHT JSON-FORMAAT (deelimport):',
          ...schemaDivorce,
          '',
          'OPMERKINGEN:',
          '- Verwijder "spousals" indien er geen partneralimentatie is.',
          '- Gebruik "payoutMode": "direct_to_child" voor rechtstreekse betaling aan een meerderjarig kind.',
          '- Gebruik bij nieuw samengestelde gezinnen (>2 ouders) "parentShares" (som = 1.0).',
        ].join('\n');
      case 'care_calendar':
        return [
          'U bereidt geanonimiseerde JSON-gegevens voor "ShareSketch" voor.',
          'Zet de zorgkalender om in genormaliseerde aandelen (som = 1.0, afgerond op 4 decimalen).',
          '',
          'STRIKTE PRIVACYREGELS:',
          '- Geen echte namen, plaatsen, scholen of privédetails.',
          '- Gebruik enkel "parent_a", "parent_b" (evt. "parent_c") en "child_1", "child_2" ...',
          '- Voeg GEEN velden "lang" of "region" toe.',
          '- Geef UITSLUITEND geldige JSON terug zonder extra tekst.',
          '',
          'VERWACHT JSON-FORMAAT (deelimport, 2 ouders):',
          ...schemaCare,
          '',
          'Bij 3+ ouders gebruikt u "parentShares" (som exact 1.0).',
        ].join('\n');
      case 'full_scenario':
        return [
          'U maakt een volledige, geanonimiseerde scenario-JSON voor "ShareSketch" (schema v: 2).',
          '',
          'STRIKTE PRIVACYREGELS:',
          '- GEEN echte namen, adressen, belasting-/rijksregisternummers, IBAN’s of dossiernummers.',
          '- GEEN velden "lang", "region" of "label".',
          '- Gebruik bij voorkeur "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") of "YYYY".',
          '- Geef UITSLUITEND geldige JSON terug zonder extra tekst.',
          '',
          'VERWACHT JSON-FORMAAT:',
          ...schemaFull,
          '',
          'Optioneel: "children", "extraParents", "spousal", "extraSpousals".',
        ].join('\n');
      case 'gross_net_private':
        return [
          'U bereidt een STRIKT LOKALE privé-JSON voor de Bruto→Netto-rekenaar in "ShareSketch" voor.',
          'Analyseer de bijgevoegde loonfiche, belastingaangifte of winst-en-verliesrekening.',
          '',
          'STRIKTE PRIVACYREGELS:',
          '- Neem GEEN echte namen, adressen, belasting-/rijksregisternummers, IBAN’s of werkgevers op.',
          '- Voeg GEEN velden "lang" of "region" toe.',
          '- Dit bestand is localOnly en wordt nooit gedeeld.',
          '- Geef UITSLUITEND geldige JSON terug zonder extra tekst.',
          '',
          'VERWACHT JSON-FORMAAT (Bruto→Netto privé):',
          ...schemaGrossNet,
          '',
          'Toegestane waarden voor "kind": "employed" | "self_employed" | "childcare_benefit" | "unemployment_benefit" | "other_taxable" | "other_net" ("basis": "gross" | "net").',
        ].join('\n');
    }
  }

  if (locale === 'lb') {
    switch (id) {
      case 'income_doc':
        return [
          'Du bereeds anonymiséiert JSON-Date fir de Szenario-Rechner "ShareSketch" vir.',
          'Analyséier de bäigefüügte Akommesnoweis (Steierbescheed, Lounziedel, Joresofrechnung).',
          '',
          'STRIKT DATESCHUTZ-REEGELEN:',
          '- Iwwerhuel KENG Klarnimm, Adressen, Steier-/Matriculenummeren, Patronen, IBANen oder Aktenzeechen.',
          '- Füg KENG Felder "lang" oder "region" derbäi.',
          '- Gëff AUSSCHLIESSLECH gültege JSON ouni Begleettext aus.',
          '',
          'OPGAB:',
          `- Ermëttel d’Betrachtungsjoer ("year") an den nohaltege Netto-Joresbetrag ("netAnnual" >= 0 als ganz Zuel) fir "${safeParent}".`,
          '',
          'ERWAARTE JSON-FORMAT (Deel-Import):',
          ...schemaIncome,
        ].join('\n');
      case 'divorce_agreement':
        return [
          'Du bereeds anonymiséiert JSON-Date fir de Szenario-Rechner "ShareSketch" vir.',
          'Analyséier d’Scheedungsurkunde oder d’Vereinbarung.',
          '',
          'STRIKT DATESCHUTZ-REEGELEN:',
          '- Ersetz all Persounen duerch Pseudonymmen: "parent_a", "parent_b", "parent_c" ... an "child_1", "child_2" ...',
          '- KENG Klarnimm, Adressen, Aktenzeechen, IBANen oder Identifikatiounsnummeren.',
          '- Gebuertsdate sou spuersam wéi méiglech: léiwer "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") oder "YYYY".',
          '- Füg KENG Felder "lang" oder "region" derbäi.',
          '- Gëff AUSSCHLIESSLECH gültege JSON ouni Begleettext aus.',
          '',
          'ERWAARTE JSON-FORMAT (Deel-Import):',
          ...schemaDivorce,
        ].join('\n');
      case 'care_calendar':
        return [
          'Du bereeds anonymiséiert JSON-Date fir de Rechner "ShareSketch" vir.',
          'Rechne de Betreiungskalenner an Anteiler ëm (Zomm = 1.0, op 4 Kommastelle gerënnt).',
          '',
          'STRIKT DATESCHUTZ-REEGELEN:',
          '- Keng Klarnimm, Uertschaften, Schoulen oder privat Detailer.',
          '- Just "parent_a", "parent_b" (evtl. "parent_c") an "child_1", "child_2" ...',
          '- Füg KENG Felder "lang" oder "region" derbäi.',
          '- Gëff AUSSCHLIESSLECH gültege JSON ouni Begleettext aus.',
          '',
          'ERWAARTE JSON-FORMAT (Deel-Import, 2 Elteren):',
          ...schemaCare,
        ].join('\n');
      case 'full_scenario':
        return [
          'Du erstellst e kompletten, anonymiséierten Szenario-JSON fir "ShareSketch" (Schema v: 2).',
          '',
          'STRIKT DATESCHUTZ-REEGELEN:',
          '- KENG Klarnimm, Adressen, Steier-/Matriculenummeren, IBANen oder Aktenzeechen.',
          '- KENG Felder "lang", "region" oder "label".',
          '- Gëff AUSSCHLIESSLECH gültege JSON ouni Begleettext aus.',
          '',
          'ERWAARTE JSON-FORMAT:',
          ...schemaFull,
        ].join('\n');
      case 'gross_net_private':
        return [
          'Du erstellst e STRIKT LOKALE private JSON fir de Brutto→Netto-Rechner an "ShareSketch".',
          'Analyséier de bäigefüügte Lounziedel, Steierbescheed oder d’Einnahmen-Ausgaben-Rechnung.',
          '',
          'STRIKT DATESCHUTZ-REEGELEN:',
          '- KENG Klarnimm, Adressen, Steier-/Matriculenummeren, IBANen oder Patronen.',
          '- Füg KENG Felder "lang" oder "region" derbäi.',
          '- Dës Datei ass localOnly a gëtt ni gedeelt.',
          '- Gëff AUSSCHLIESSLECH gültege JSON ouni Begleettext aus.',
          '',
          'ERWAARTE JSON-FORMAT (Brutto→Netto privat):',
          ...schemaGrossNet,
        ].join('\n');
    }
  }

  // Romansh (rm)
  switch (id) {
    case 'income_doc':
      return [
        'Ti preparas datas JSON anonimisadas per il calculatur "ShareSketch".',
        'Analisescha il document d’entrada agiuntà (attest da taglia, quito da paja, bilantscha).',
        '',
        'REGLAS STRICTAS DA PROTECZIUN DA DATAS:',
        '- NA includa NAGINS nums reals, adressas, numers fiscals/AVS, patruns, IBAN u numers d’acta.',
        '- NA agiunta NAGINS champs "lang" u "region".',
        '- Renda sulettamain JSON valaivel senza text supplementar.',
        '',
        'INCUMBENSA:',
        `- Evalitgia l’onn da referenza ("year") e l’entrada netta annuala ("netAnnual" >= 0 entir) per "${safeParent}".`,
        '',
        'FORMAT JSON SPETGÀ (import parzial):',
        ...schemaIncome,
      ].join('\n');
    case 'divorce_agreement':
      return [
        'Ti preparas datas JSON anonimisadas per il calculatur "ShareSketch".',
        'Analisescha la convenziun da divorzi u da tgira agiuntada.',
        '',
        'REGLAS STRICTAS DA PROTECZIUN DA DATAS:',
        '- Remplazza tut las persunas cun pseudonims: "parent_a", "parent_b", "parent_c" ... ed "child_1", "child_2" ...',
        '- NAGINS nums reals, adressas, numers d’acta, IBAN u documents.',
        '- Preferescha "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") u mo "YYYY".',
        '- NA agiunta NAGINS champs "lang" u "region".',
        '- Renda sulettamain JSON valaivel senza text supplementar.',
        '',
        'FORMAT JSON SPETGÀ (import parzial):',
        ...schemaDivorce,
      ].join('\n');
    case 'care_calendar':
      return [
        'Ti preparas datas JSON anonimisadas per il calculatur "ShareSketch".',
        'Converta il chalender da tgira en quotas normalisadas (summa = 1.0, rundà a 4 decimalas).',
        '',
        'REGLAS STRICTAS DA PROTECZIUN DA DATAS:',
        '- Nagins nums reals, lieus, scolas u detagls privats.',
        '- Dovra mo "parent_a", "parent_b" (evtl. "parent_c") ed "child_1", "child_2" ...',
        '- NA agiunta NAGINS champs "lang" u "region".',
        '- Renda sulettamain JSON valaivel senza text supplementar.',
        '',
        'FORMAT JSON SPETGÀ (import parzial, 2 geniturs):',
        ...schemaCare,
      ].join('\n');
    case 'full_scenario':
      return [
        'Ti crees in JSON da scenari cumplet ed anonimisà per "ShareSketch" (schema v: 2).',
        '',
        'REGLAS STRICTAS DA PROTECZIUN DA DATAS:',
        '- NAGINS nums reals, adressas, numers fiscals/AVS, IBAN u numers d’acta.',
        '- NAGINS champs "lang", "region" u "label".',
        '- Renda sulettamain JSON valaivel senza text supplementar.',
        '',
        'FORMAT JSON SPETGÀ:',
        ...schemaFull,
      ].join('\n');
    case 'gross_net_private':
      return [
        'Ti preparas in JSON privat STRICTAMAIN LOCAL per il calculatur Brut→Net en "ShareSketch".',
        'Analisescha il quito da paja, l’attest da taglia u la bilantscha.',
        '',
        'REGLAS STRICTAS DA PROTECZIUN DA DATAS:',
        '- NAGINS nums reals, adressas, numers fiscals/AVS, IBAN u patruns.',
        '- NA agiunta NAGINS champs "lang" u "region".',
        '- Questa datoteca è localOnly e na vegn mai cundividida.',
        '- Renda sulettamain JSON valaivel senza text supplementar.',
        '',
        'FORMAT JSON SPETGÀ (Brut→Net privat):',
        ...schemaGrossNet,
      ].join('\n');
  }
}
