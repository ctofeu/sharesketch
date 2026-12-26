import type { LegalCatalog } from '../legalCatalog';

export type ExtraLocale = 'fr' | 'it' | 'nl' | 'lb' | 'rm';

export const LEGAL_EXTRA: Readonly<Record<ExtraLocale, LegalCatalog>> = {
  fr: {
    nonBindingDisclaimer:
      'Ébauche de scénario (sans engagement) — ne constitue pas un conseil juridique ni un calcul officiel ou judiciaire.',
    modelScopeNote:
      'Le modèle generic_v1 sert uniquement à tester les proportions et l’ergonomie ; les écarts liés aux différences de revenus, à la prise en charge en nature, aux prestations publiques ou au droit national ne sont pas modélisés dans generic_v1.',
    legalScopeNote:
      'ShareSketch ne fournit aucun conseil juridique ou fiscal (RDG DE / RAO AT / BGFA CH). Toutes les valeurs, notes et liens sont fournis à titre indicatif, sans garantie.',
    privacyTitle: 'Confidentialité & limites techniques (RGPD / nLPD)',
    privacyClientOnly:
      'Tous les calculs et brouillons restent localement dans votre navigateur (IndexedDB / mémoire vive). Aucun cookie, aucun suivi, aucune analyse, aucun script externe à l’exécution.',
    privacyHostingNote:
      'Lors du chargement de la page statique via GitHub Pages, l’hébergeur traite des journaux serveur techniques usuels (p. ex. adresse IP, horodatage). La politique de référent est fixée à no-referrer.',
    privacyFragmentCaveat:
      'Les liens partagés utilisent le fragment d’URL (#s=...), qui n’est pas transmis au serveur. Toutefois, ils restent dans l’historique du navigateur, les messageries, les e-mails et les captures d’écran et ne peuvent pas être révoqués.',
    privacyBirthDateNote:
      'Pour une minimisation maximale des données, privilégiez la tranche d’âge ou l’année de naissance seule (YYYY). Le mois/jour (YYYY-MM / YYYY-MM-DD) sont inclus dans les liens partagés.',
    privacyLlmRedaction:
      'ShareSketch ne téléverse jamais vos documents. Si vous utilisez les modèles de prompts avec un service d’IA externe, masquez impérativement les noms, adresses, numéros fiscaux/sécurité sociale et IBAN avant l’envoi.',
    privacyFxNote:
      'Récupération optionnelle des taux de change : ce n’est qu’après un clic explicite sur « Charger le taux BCE du jour » que le navigateur interroge api.frankfurter.dev (adresse IP transmise sans référent ; aucune donnée de revenu ou de scénario). Sans clic, aucune requête externe n’est émise.',
    jurisdictions: {
      generic: {
        label: 'Modèle générique',
        originalTerm: 'generic_v1',
        note: 'Modèle proportionnel neutre sans règles juridiques nationales.',
        officialLinks: [],
      },
      AT: {
        label: 'Autriche (ABGB / méthode des pourcentages)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Ébauche AT sans engagement (méthode des pourcentages, Regelbedarf, Luxusgrenze, pas de déduction des allocations familiales).',
        officialLinks: [
          {
            label: 'RIS : ABGB § 231',
            url: 'https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001622&Paragraf=231',
          },
          {
            label: 'RIS : Ehegesetz',
            url: 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001871',
          },
          {
            label: 'oesterreich.gv.at : Pension alimentaire',
            url: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html',
          },
        ],
      },
      DE: {
        label: 'Allemagne (Barème de Düsseldorf)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Ébauche DE sans engagement (Düsseldorfer Tabelle, Kindergeld, Selbstbehalt / Mangelfall).',
        officialLinks: [
          {
            label: 'BMJ : BGB § 1601',
            url: 'https://www.gesetze-im-internet.de/bgb/__1601.html',
          },
          {
            label: 'BMJ : BGB § 1612b (Kindergeld)',
            url: 'https://www.gesetze-im-internet.de/bgb/__1612b.html',
          },
          {
            label: 'OLG Düsseldorf : Düsseldorfer Tabelle',
            url: 'https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/',
          },
        ],
      },
      CH: {
        label: 'Suisse (méthode en deux étapes)',
        originalTerm: 'Entretien de l’enfant (convenable / prise en charge)',
        note: 'Ébauche CH sans engagement (ATF 147 III 265, allocations familiales, protection contre le manco).',
        officialLinks: [
          {
            label: 'Fedlex : Code civil (RS 210)',
            url: 'https://www.fedlex.admin.ch/eli/cc/24/233_245_233/fr',
          },
          {
            label: 'Fedlex : LAFam (RS 836.2)',
            url: 'https://www.fedlex.admin.ch/eli/cc/2008/756/fr',
          },
          {
            label: 'OFAS : Allocations familiales',
            url: 'https://www.bsv.admin.ch/bsv/fr/home/assurances-sociales/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / méthode des pourcentages)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Ébauche LI sans engagement (§ 140 ABGB FL, méthode des pourcentages, Luxusgrenze, allocations familiales AHV-IV-FAK).',
        officialLinks: [
          {
            label: 'gesetze.li : ABGB FL',
            url: 'https://www.gesetze.li/konso/1003.001',
          },
          {
            label: 'gesetze.li : EheG FL',
            url: 'https://www.gesetze.li/konso/1974.020',
          },
          {
            label: 'AHV-IV-FAK : Allocations familiales',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Luxembourg (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Ébauche LU sans engagement (proportionnelle aux besoins et aux ressources, sans barème légal, allocation familiale CAE).',
        officialLinks: [
          {
            label: 'Legilux : Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu : Pension alimentaire',
            url: 'https://guichet.public.lu/fr/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE : Allocation familiale',
            url: 'https://cae.public.lu/fr/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'Belgique (Code civil BE / méthode Renard)',
        originalTerm: 'Contribution alimentaire (Art. 203 CC)',
        note: 'Ébauche BE sans engagement (orientation proportionnelle méthode Renard, allocation locale Communauté germanophone pour BE-WLG/BE-DG).',
        officialLinks: [
          {
            label: 'eJustice : Code civil (Art. 203)',
            url: 'https://www.ejustice.just.fgov.be/',
          },
          {
            label: 'Ostbelgien : Kindergeld (DG)',
            url: 'https://ostbelgienfamilie.be/',
          },
          {
            label: 'Famiwal : Allocations familiales',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italie (Codice Civile / Tyrol du Sud IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Ébauche IT sans engagement (sans barème légal, Assegno Unico INPS & allocation régionale locale IT-BZ).',
        officialLinks: [
          {
            label: 'Normattiva : Codice Civile',
            url: 'https://www.normattiva.it/',
          },
          {
            label: 'INPS : Assegno Unico',
            url: 'https://www.inps.it/',
          },
          {
            label: 'Province de Bolzano : Landeskindergeld',
            url: 'https://familia.provincia.bz.it/',
          },
        ],
      },
      FR: {
        label: 'France (Code civil / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Ébauche FR sans engagement (Table de référence Ministère de la Justice, RSA socle, CAF dès 2 enfants).',
        officialLinks: [
          { label: 'Légifrance : Code civil', url: 'https://www.legifrance.gouv.fr/' },
          { label: 'service-public.fr : Pension alimentaire', url: 'https://www.service-public.fr/particuliers/vosdroits/F991' },
          { label: 'CAF : Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Pays-Bas (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Ébauche NL sans engagement (behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl : BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl : Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB : Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Irlande (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Ébauche IE sans engagement (sans barème légal, proportionnelle, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          { label: 'Citizens Information : Maintenance', url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/' },
          { label: 'gov.ie : Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malte (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Ébauche MT sans engagement (sans barème légal, proportionnelle, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'Royaume-Uni (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Ébauche UK sans engagement (CMS Basic / Basic Plus / Flat-rate, plafond £156 000/an, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK : Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK : Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'États-Unis (Income Shares / droit des États)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Ébauche US sans engagement (droit des États ; défaut Income Shares ; local US-TX/NY/CA/FL/IL/WA ; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF : Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov : Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS : Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Canada (Lignes directrices fédérales)',
        originalTerm: 'Federal Child Support Guidelines (CA)',
        note: 'Ébauche CA sans engagement (seuil CAD 14 400/an, compensation art. 9 dès 40 %, frais art. 7, ACE/CCB).',
        officialLinks: [
          { label: 'Justice Laws : Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca : Pension alimentaire', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'ARC : Allocation canadienne pour enfants', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australie (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Ébauche AU sans engagement (formule en 8 étapes, self-support amount, courbe care-% → cost-%, FTB Part A).',
        officialLinks: [
          { label: 'Federal Register of Legislation', url: 'https://www.legislation.gov.au/' },
          { label: 'Services Australia : Child support', url: 'https://www.servicesaustralia.gov.au/child-support' },
          { label: 'Services Australia : FTB Part A', url: 'https://www.servicesaustralia.gov.au/family-tax-benefit' },
        ],
      },
      ES: { label: 'Spain (CGPJ Tablas orientadoras)', originalTerm: 'Tablas orientadoras CGPJ (ES)', note: 'Non-binding ES orientation (mínimo vital, IMV Complemento Infancia).', officialLinks: [{ label: 'BOE (ES)', url: 'https://www.boe.es/' }, { label: 'CGPJ: Tablas', url: 'https://www.poderjudicial.es/' }, { label: 'Seguridad Social', url: 'https://www.seg-social.es/' }] },
      NZ: { label: 'New Zealand (IRD Child Support Formula)', originalTerm: 'IRD Child Support Formula (NZ)', note: 'Non-binding NZ orientation (living allowance, Family Tax Credit).', officialLinks: [{ label: 'NZ Legislation', url: 'https://www.legislation.govt.nz/' }, { label: 'IRD: Child support', url: 'https://www.ird.govt.nz/child-support' }, { label: 'Work and Income', url: 'https://www.workandincome.govt.nz/' }] },
      DK: { label: 'Denmark (Familieretshuset)', originalTerm: 'Normalbidrag / Børnebidrag (DK)', note: 'Non-binding DK orientation (Normalbidrag, Børne- og ungeydelse).', officialLinks: [{ label: 'Retsinformation', url: 'https://www.retsinformation.dk/' }, { label: 'Familieretshuset', url: 'https://familieretshuset.dk/' }, { label: 'borger.dk', url: 'https://www.borger.dk/' }] },
      SE: { label: 'Sweden (Försäkringskassan)', originalTerm: 'Underhållsbidrag (SE)', note: 'Non-binding SE orientation (schablonbelopp, förbehållsbelopp, barnbidrag).', officialLinks: [{ label: 'Riksdagen', url: 'https://www.riksdagen.se/' }, { label: 'Försäkringskassan', url: 'https://www.forsakringskassan.se/' }, { label: 'Domstol.se', url: 'https://www.domstol.se/' }] },
      NO: { label: 'Norway (NAV Kostnadsmodellen)', originalTerm: 'Kostnadsmodellen (NO)', note: 'Non-binding NO orientation (bidragsevne floor, barnetrygd).', officialLinks: [{ label: 'Lovdata', url: 'https://lovdata.no/' }, { label: 'NAV: Barnebidrag', url: 'https://www.nav.no/barnebidrag' }] },
      FI: { label: 'Finland (Elatusapu guidelines)', originalTerm: 'Elatusapu (FI)', note: 'Non-binding FI orientation (elatuskyky reserve, Kela lapsilisä).', officialLinks: [{ label: 'Finlex', url: 'https://www.finlex.fi/' }, { label: 'Oikeusministeriö', url: 'https://oikeusministerio.fi/' }, { label: 'Kela: Lapsilisä', url: 'https://www.kela.fi/lapsilisa' }] },
      IS: { label: 'Iceland (Meðlag / Sýslumaður)', originalTerm: 'Meðlag (IS)', note: 'Non-binding IS orientation (base meðlag + aukið meðlag, barnabætur).', officialLinks: [{ label: 'Alþingi', url: 'https://www.althingi.is/' }, { label: 'Ísland.is', url: 'https://island.is/' }, { label: 'Tryggingastofnun', url: 'https://www.tr.is/' }] },
      HR: { label: 'Croatia (Obiteljski zakon)', originalTerm: 'Obiteljski zakon (HR)', note: 'Non-binding HR orientation (17%/20%/22% of avg net wage, doplatak za djecu).', officialLinks: [{ label: 'Zakon.hr', url: 'https://www.zakon.hr/' }, { label: 'MROSP', url: 'https://mrosp.gov.hr/' }, { label: 'HZMO', url: 'https://www.mirovinsko.hr/' }] },
      BA: { label: 'Bosnia & Herzegovina (Porodični zakon)', originalTerm: 'Porodični zakon (BA)', note: 'Non-binding BA orientation (FBiH/RS/Brčko: 17%/20%/23%, 50% cap).', officialLinks: [{ label: 'FBiH Government', url: 'https://fbihvlada.gov.ba/' }, { label: 'RS Assembly', url: 'https://www.narodnaskupstinars.net/' }, { label: 'FMRSP', url: 'https://fmrsp.gov.ba/' }] },
      RS: { label: 'Serbia (Porodični zakon Art. 162)', originalTerm: 'Porodični zakon (RS)', note: 'Non-binding RS orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Paragraf.rs', url: 'https://www.paragraf.rs/' }, { label: 'MinRZS', url: 'https://www.minrzs.gov.rs/' }, { label: 'eUprava', url: 'https://euprava.gov.rs/' }] },
      ME: { label: 'Montenegro (Porodični zakon CG Art. 265)', originalTerm: 'Porodični zakon CG (ME)', note: 'Non-binding ME orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Skupština CG', url: 'https://www.skupstina.me/' }, { label: 'Gov.me', url: 'https://www.gov.me/' }] },
      SI: { label: 'Slovenia (Družinski zakonik)', originalTerm: 'Družinski zakonik (SI)', note: 'Non-binding SI proportional needs-and-resources orientation.', officialLinks: [{ label: 'PISRS', url: 'https://www.pisrs.si/' }, { label: 'Gov.si', url: 'https://www.gov.si/' }] },
    },
  },
  it: {
    nonBindingDisclaimer:
      'Bozza di scenario (non vincolante) — non costituisce consulenza legale né un calcolo ufficiale o giudiziario.',
    modelScopeNote:
      'Il modello generic_v1 serve esclusivamente a testare proporzioni e usabilità; scostamenti dovuti a divari di reddito, mantenimento in natura, prestazioni pubbliche o diritto nazionale non sono modellati in generic_v1.',
    legalScopeNote:
      'ShareSketch non fornisce consulenza legale o fiscale (RDG DE / RAO AT / BGFA CH). Tutti i valori, le note e i link sono indicazioni non vincolanti senza garanzia.',
    privacyTitle: 'Privacy & limiti tecnici (GDPR / nLPD)',
    privacyClientOnly:
      'Tutti i calcoli e le bozze restano localmente nel browser (IndexedDB / memoria). Nessun cookie, nessun tracciamento, nessuna analisi, nessuno script esterno a runtime.',
    privacyHostingNote:
      'Caricando la pagina statica tramite GitHub Pages, l’hosting elabora i normali log tecnici del server (es. indirizzo IP, timestamp). La policy referrer è impostata su no-referrer.',
    privacyFragmentCaveat:
      'I link condivisi usano il frammento URL (#s=...), che non viene trasmesso al server. Restano però nella cronologia del browser, nelle chat, nelle e-mail e negli screenshot e non possono essere revocati.',
    privacyBirthDateNote:
      'Per la massima minimizzazione dei dati, usa la fascia d’età o il solo anno di nascita (YYYY). Mese/giorno (YYYY-MM / YYYY-MM-DD) sono inclusi nei link condivisi.',
    privacyLlmRedaction:
      'ShareSketch non carica mai documenti. Se usi i template di prompt con un servizio IA esterno, oscura nomi reali, indirizzi, codici fiscali/previdenziali e IBAN prima del caricamento.',
    privacyFxNote:
      'Recupero opzionale dei cambi: solo dopo un clic esplicito su «Carica cambio giornaliero BCE» il browser interroga api.frankfurter.dev (indirizzo IP senza referrer; nessun dato di reddito o scenario). Senza clic non avviene alcuna richiesta esterna.',
    jurisdictions: {
      generic: {
        label: 'Modello generico',
        originalTerm: 'generic_v1',
        note: 'Modello proporzionale neutro privo di regole giuridiche nazionali.',
        officialLinks: [],
      },
      AT: {
        label: 'Austria (ABGB / metodo percentuale)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Bozza AT non vincolante (metodo percentuale, Regelbedarf, Luxusgrenze, nessuna detrazione degli assegni familiari).',
        officialLinks: [
          {
            label: 'RIS: ABGB § 231',
            url: 'https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001622&Paragraf=231',
          },
          {
            label: 'RIS: Ehegesetz',
            url: 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001871',
          },
          {
            label: 'oesterreich.gv.at: Mantenimento',
            url: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html',
          },
        ],
      },
      DE: {
        label: 'Germania (Tabella di Düsseldorf)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Bozza DE non vincolante (Düsseldorfer Tabelle, Kindergeld, Selbstbehalt / Mangelfall).',
        officialLinks: [
          {
            label: 'BMJ: BGB § 1601',
            url: 'https://www.gesetze-im-internet.de/bgb/__1601.html',
          },
          {
            label: 'BMJ: BGB § 1612b (Kindergeld)',
            url: 'https://www.gesetze-im-internet.de/bgb/__1612b.html',
          },
          {
            label: 'OLG Düsseldorf: Düsseldorfer Tabelle',
            url: 'https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/',
          },
        ],
      },
      CH: {
        label: 'Svizzera (metodo in due fasi)',
        originalTerm: 'Mantenimento dei figli (diretto / di cura)',
        note: 'Bozza CH non vincolante (DTF 147 III 265, assegni familiari, tutela contro l’ammanco).',
        officialLinks: [
          {
            label: 'Fedlex: Codice civile (RS 210)',
            url: 'https://www.fedlex.admin.ch/eli/cc/24/233_245_233/it',
          },
          {
            label: 'Fedlex: LAFam (RS 836.2)',
            url: 'https://www.fedlex.admin.ch/eli/cc/2008/756/it',
          },
          {
            label: 'UFAS: Assegni familiari',
            url: 'https://www.bsv.admin.ch/bsv/it/home/assicurazioni-sociali/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / metodo percentuale)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Bozza LI non vincolante (§ 140 ABGB FL, metodo percentuale, Luxusgrenze, assegni familiari AHV-IV-FAK).',
        officialLinks: [
          {
            label: 'gesetze.li: ABGB FL',
            url: 'https://www.gesetze.li/konso/1003.001',
          },
          {
            label: 'gesetze.li: EheG FL',
            url: 'https://www.gesetze.li/konso/1974.020',
          },
          {
            label: 'AHV-IV-FAK: Assegni familiari',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Lussemburgo (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Bozza LU non vincolante (proporzionale a bisogni e risorse, senza tabella fissa, assegno familiare CAE).',
        officialLinks: [
          {
            label: 'Legilux: Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu: Assegno alimentare',
            url: 'https://guichet.public.lu/fr/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE: Allocation familiale',
            url: 'https://cae.public.lu/fr/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'Belgio (Code civil BE / metodo Renard)',
        originalTerm: 'Contribution alimentaire (Art. 203 CC)',
        note: 'Bozza BE non vincolante (orientamento proporzionale metodo Renard, assegno locale Ostbelgien DG per BE-WLG/BE-DG).',
        officialLinks: [
          {
            label: 'eJustice: Code civil (Art. 203)',
            url: 'https://www.ejustice.just.fgov.be/',
          },
          {
            label: 'Ostbelgien: Kindergeld (DG)',
            url: 'https://ostbelgienfamilie.be/',
          },
          {
            label: 'Famiwal: Assegni familiari',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italia (Codice Civile / Alto Adige IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Bozza IT non vincolante (nessuna tabella vincolante, Assegno Unico INPS & assegno provinciale Alto Adige IT-BZ).',
        officialLinks: [
          {
            label: 'Normattiva: Codice Civile',
            url: 'https://www.normattiva.it/',
          },
          {
            label: 'INPS: Assegno Unico',
            url: 'https://www.inps.it/',
          },
          {
            label: 'Provincia di Bolzano: Assegno provinciale',
            url: 'https://familia.provincia.bz.it/',
          },
        ],
      },
      FR: {
        label: 'Francia (Code civil / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Bozza FR non vincolante (Table de référence, RSA socle, CAF da 2 figli).',
        officialLinks: [
          { label: 'Légifrance: Code civil', url: 'https://www.legifrance.gouv.fr/' },
          { label: 'service-public.fr: Pension alimentaire', url: 'https://www.service-public.fr/particuliers/vosdroits/F991' },
          { label: 'CAF: Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Paesi Bassi (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Bozza NL non vincolante (behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl: BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl: Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB: Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Irlanda (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Bozza IE non vincolante (nessuna tabella fissa, proporzionale, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          { label: 'Citizens Information: Maintenance', url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/' },
          { label: 'gov.ie: Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malta (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Bozza MT non vincolante (nessuna tabella fissa, proporzionale, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'Regno Unito (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Bozza UK non vincolante (CMS Basic / Basic Plus / Flat-rate, tetto £156.000/anno, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK: Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK: Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'Stati Uniti (Income Shares / diritto statale)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Bozza US non vincolante (diritto statale; base Income Shares; locale US-TX/NY/CA/FL/IL/WA; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF: Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov: Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Canada (Federal Child Support Guidelines)',
        originalTerm: 'Child Support Guidelines (CA)',
        note: 'Bozza CA non vincolante (soglia CAD 14.400/anno, compensazione s. 9 da 40 %, spese s. 7, CRA CCB).',
        officialLinks: [
          { label: 'Justice Laws: Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca: Child support', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'CRA: Canada Child Benefit', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australia (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Bozza AU non vincolante (formula in 8 passi, self-support amount, curva care-% → cost-%, FTB Part A).',
        officialLinks: [
          { label: 'Federal Register of Legislation', url: 'https://www.legislation.gov.au/' },
          { label: 'Services Australia: Child support', url: 'https://www.servicesaustralia.gov.au/child-support' },
          { label: 'Services Australia: FTB Part A', url: 'https://www.servicesaustralia.gov.au/family-tax-benefit' },
        ],
      },
      ES: {
        label: 'Spain (CGPJ Tablas orientadoras)',
        originalTerm: 'Tablas orientadoras CGPJ (ES)',
        note: 'Non-binding ES orientation (mínimo vital, IMV Complemento Infancia).',
        officialLinks: [
          { label: 'BOE (ES)', url: 'https://www.boe.es/' },
          { label: 'CGPJ: Tablas', url: 'https://www.poderjudicial.es/' },
          { label: 'Seguridad Social', url: 'https://www.seg-social.es/' },
        ],
      },
      NZ: {
        label: 'New Zealand (IRD Child Support Formula)',
        originalTerm: 'IRD Child Support Formula (NZ)',
        note: 'Non-binding NZ orientation (living allowance, care-% to cost-% curve, Family Tax Credit).',
        officialLinks: [
          { label: 'NZ Legislation', url: 'https://www.legislation.govt.nz/' },
          { label: 'IRD: Child support', url: 'https://www.ird.govt.nz/child-support' },
          { label: 'Work and Income', url: 'https://www.workandincome.govt.nz/' },
        ],
      },
      DK: {
        label: 'Denmark (Familieretshuset Børnebidrag)',
        originalTerm: 'Normalbidrag / Børnebidrag (DK)',
        note: 'Non-binding DK orientation (Normalbidrag + income tiers, Børne- og ungeydelse).',
        officialLinks: [
          { label: 'Retsinformation', url: 'https://www.retsinformation.dk/' },
          { label: 'Familieretshuset', url: 'https://familieretshuset.dk/' },
          { label: 'borger.dk', url: 'https://www.borger.dk/' },
        ],
      },
      SE: {
        label: 'Sweden (Försäkringskassan Underhållsbidrag)',
        originalTerm: 'Underhållsbidrag (SE)',
        note: 'Non-binding SE orientation (schablonbelopp, förbehållsbelopp, barnbidrag).',
        officialLinks: [
          { label: 'Riksdagen', url: 'https://www.riksdagen.se/' },
          { label: 'Försäkringskassan', url: 'https://www.forsakringskassan.se/' },
          { label: 'Domstol.se', url: 'https://www.domstol.se/' },
        ],
      },
      NO: {
        label: 'Norway (NAV Kostnadsmodellen)',
        originalTerm: 'Kostnadsmodellen (NO)',
        note: 'Non-binding NO orientation (bidragsevne floor, barnetrygd).',
        officialLinks: [
          { label: 'Lovdata', url: 'https://lovdata.no/' },
          { label: 'NAV: Barnebidrag', url: 'https://www.nav.no/barnebidrag' },
        ],
      },
      FI: {
        label: 'Finland (Elatusapu guidelines)',
        originalTerm: 'Elatusapu (FI)',
        note: 'Non-binding FI orientation (elatuskyky reserve, Kela lapsilisä).',
        officialLinks: [
          { label: 'Finlex', url: 'https://www.finlex.fi/' },
          { label: 'Oikeusministeriö', url: 'https://oikeusministerio.fi/' },
          { label: 'Kela: Lapsilisä', url: 'https://www.kela.fi/lapsilisa' },
        ],
      },
      IS: {
        label: 'Iceland (Meðlag / Sýslumaður)',
        originalTerm: 'Meðlag (IS)',
        note: 'Non-binding IS orientation (base meðlag + aukið meðlag, barnabætur).',
        officialLinks: [
          { label: 'Alþingi', url: 'https://www.althingi.is/' },
          { label: 'Ísland.is', url: 'https://island.is/' },
          { label: 'Tryggingastofnun', url: 'https://www.tr.is/' },
        ],
      },
      HR: { label: 'Croatia (Obiteljski zakon)', originalTerm: 'Obiteljski zakon (HR)', note: 'Non-binding HR orientation (17%/20%/22% of avg net wage, doplatak za djecu).', officialLinks: [{ label: 'Zakon.hr', url: 'https://www.zakon.hr/' }, { label: 'MROSP', url: 'https://mrosp.gov.hr/' }, { label: 'HZMO', url: 'https://www.mirovinsko.hr/' }] },
      BA: { label: 'Bosnia & Herzegovina (Porodični zakon)', originalTerm: 'Porodični zakon (BA)', note: 'Non-binding BA orientation (FBiH/RS/Brčko: 17%/20%/23%, 50% cap).', officialLinks: [{ label: 'FBiH Government', url: 'https://fbihvlada.gov.ba/' }, { label: 'RS Assembly', url: 'https://www.narodnaskupstinars.net/' }, { label: 'FMRSP', url: 'https://fmrsp.gov.ba/' }] },
      RS: { label: 'Serbia (Porodični zakon Art. 162)', originalTerm: 'Porodični zakon (RS)', note: 'Non-binding RS orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Paragraf.rs', url: 'https://www.paragraf.rs/' }, { label: 'MinRZS', url: 'https://www.minrzs.gov.rs/' }, { label: 'eUprava', url: 'https://euprava.gov.rs/' }] },
      ME: { label: 'Montenegro (Porodični zakon CG Art. 265)', originalTerm: 'Porodični zakon CG (ME)', note: 'Non-binding ME orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Skupština CG', url: 'https://www.skupstina.me/' }, { label: 'Gov.me', url: 'https://www.gov.me/' }] },
      SI: { label: 'Slovenia (Družinski zakonik)', originalTerm: 'Družinski zakonik (SI)', note: 'Non-binding SI proportional needs-and-resources orientation.', officialLinks: [{ label: 'PISRS', url: 'https://www.pisrs.si/' }, { label: 'Gov.si', url: 'https://www.gov.si/' }] },
    },
  },
  nl: {
    nonBindingDisclaimer:
      'Scenario-ontwerp (vrijblijvend) — geen juridisch advies, geen officiële of gerechtelijke berekening.',
    modelScopeNote:
      'Het model generic_v1 dient uitsluitend om verhoudingen en UI/UX te testen; afwijkingen door inkomensverschillen, zorg in natura, overheidsuitkeringen of nationaal recht zijn in generic_v1 niet opgenomen.',
    legalScopeNote:
      'ShareSketch geeft geen juridisch of fiscaal advies (RDG DE / RAO AT / BGFA CH). Alle waarden, aanwijzingen en links zijn vrijblijvende richtlijnen zonder garantie.',
    privacyTitle: 'Privacy & technische grenzen (AVG / revDSG)',
    privacyClientOnly:
      'Alle berekeningen en ontwerpen blijven lokaal in uw browser (IndexedDB / geheugen). Geen cookies, geen tracking, geen analytics, geen externe runtime-scripts.',
    privacyHostingNote:
      'Bij het laden van de statische pagina via GitHub Pages verwerkt de hostingprovider gangbare technische serverlogs (bv. IP-adres, tijdstip). Referrer-policy staat op no-referrer.',
    privacyFragmentCaveat:
      'Gedeelde links gebruiken het URL-fragment (#s=...), dat niet naar de server wordt verzonden. Ze blijven wel achter in browsergeschiedenis, chatapps, e-mails en schermafbeeldingen en kunnen niet worden ingetrokken.',
    privacyBirthDateNote:
      'Gebruik voor maximale dataminimalisatie bij voorkeur de leeftijdsgroep of enkel het geboortejaar (YYYY). Maand/dag (YYYY-MM / YYYY-MM-DD) worden meegegeven in de deellink.',
    privacyLlmRedaction:
      'ShareSketch uploadt nooit documenten. Gebruikt u de prompt-sjablonen bij een externe AI-dienst, verwijder dan eerst echte namen, adressen, rijksregister-/belastingnummers en IBAN’s.',
    privacyFxNote:
      'Optionele wisselkoers: pas na een expliciete klik op „ECB-dagkoers laden” vraagt de browser de publieke koers op via api.frankfurter.dev (IP-adres zonder referrer; geen inkomens- of scenariodata). Zonder klik gebeurt er geen extern verzoek.',
    jurisdictions: {
      generic: {
        label: 'Generiek model',
        originalTerm: 'generic_v1',
        note: 'Neutraal proportioneel model zonder nationale rechtsregels.',
        officialLinks: [],
      },
      AT: {
        label: 'Oostenrijk (ABGB / percentagemethode)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Vrijblijvende AT-schets (percentagemethode, Regelbedarf, Luxusgrenze, geen aftrek kinderbijslag).',
        officialLinks: [
          {
            label: 'RIS: ABGB § 231',
            url: 'https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001622&Paragraf=231',
          },
          {
            label: 'RIS: Ehegesetz',
            url: 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001871',
          },
          {
            label: 'oesterreich.gv.at: Alimentatie',
            url: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html',
          },
        ],
      },
      DE: {
        label: 'Duitsland (Düsseldorfer Tabelle)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Vrijblijvende DE-schets (Düsseldorfer Tabelle, Kindergeld, Selbstbehalt / Mangelfall).',
        officialLinks: [
          {
            label: 'BMJ: BGB § 1601',
            url: 'https://www.gesetze-im-internet.de/bgb/__1601.html',
          },
          {
            label: 'BMJ: BGB § 1612b (Kindergeld)',
            url: 'https://www.gesetze-im-internet.de/bgb/__1612b.html',
          },
          {
            label: 'OLG Düsseldorf: Düsseldorfer Tabelle',
            url: 'https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/',
          },
        ],
      },
      CH: {
        label: 'Zwitserland (tweetrapsmethode)',
        originalTerm: 'Kindesunterhalt (Bar- & Betreuungsunterhalt)',
        note: 'Vrijblijvende CH-schets (BGE 147 III 265, gezinstoelagen, Manko-bescherming).',
        officialLinks: [
          {
            label: 'Fedlex: ZGB (SR 210)',
            url: 'https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de',
          },
          {
            label: 'Fedlex: FamZG (SR 836.2)',
            url: 'https://www.fedlex.admin.ch/eli/cc/2008/756/de',
          },
          {
            label: 'BSV: Gezinstoelagen',
            url: 'https://www.bsv.admin.ch/bsv/de/home/sozialversicherungen/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / percentagemethode)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Vrijblijvende LI-schets (§ 140 ABGB FL, percentagemethode, Luxusgrenze, AHV-IV-FAK gezinstoelagen).',
        officialLinks: [
          {
            label: 'gesetze.li: ABGB FL',
            url: 'https://www.gesetze.li/konso/1003.001',
          },
          {
            label: 'gesetze.li: EheG FL',
            url: 'https://www.gesetze.li/konso/1974.020',
          },
          {
            label: 'AHV-IV-FAK: Gezinstoelagen',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Luxemburg (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Vrijblijvende LU-schets (proportioneel naar behoefte en draagkracht, geen wettelijke tabel, CAE-kinderbijslag).',
        officialLinks: [
          {
            label: 'Legilux: Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu: Alimentatie',
            url: 'https://guichet.public.lu/fr/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE: Allocation familiale',
            url: 'https://cae.public.lu/fr/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'België (Burgerlijk Wetboek BE / methode Renard)',
        originalTerm: 'Onderhoudsbijdrage / Contribution alimentaire (Art. 203 BW)',
        note: 'Vrijblijvende BE-schets (proportionele oriëntatie methode Renard, lokaal Kindergeld Ostbelgien DG bij BE-WLG/BE-DG).',
        officialLinks: [
          {
            label: 'eJustice: Burgerlijk Wetboek (Art. 203)',
            url: 'https://www.ejustice.just.fgov.be/',
          },
          {
            label: 'Ostbelgien: Kindergeld (DG)',
            url: 'https://ostbelgienfamilie.be/',
          },
          {
            label: 'Famiwal: Kinderbijslag',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italië (Codice Civile / Zuid-Tirol IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Vrijblijvende IT-schets (geen vaste tabel, INPS Assegno Unico & lokale toeslag Zuid-Tirol IT-BZ).',
        officialLinks: [
          {
            label: 'Normattiva: Codice Civile',
            url: 'https://www.normattiva.it/',
          },
          {
            label: 'INPS: Assegno Unico',
            url: 'https://www.inps.it/',
          },
          {
            label: 'Provincie Bozen: Landeskindergeld',
            url: 'https://familia.provincia.bz.it/',
          },
        ],
      },
      FR: {
        label: 'Frankrijk (Code civil / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Vrijblijvende FR-schets (Table de référence, RSA socle, CAF vanaf 2 kinderen).',
        officialLinks: [
          { label: 'Légifrance: Code civil', url: 'https://www.legifrance.gouv.fr/' },
          { label: 'service-public.fr: Pension alimentaire', url: 'https://www.service-public.fr/particuliers/vosdroits/F991' },
          { label: 'CAF: Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Nederland (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Vrijblijvende NL-schets (behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl: BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl: Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB: Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Ierland (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Vrijblijvende IE-schets (geen wettelijke tabel, proportioneel, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          { label: 'Citizens Information: Maintenance', url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/' },
          { label: 'gov.ie: Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malta (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Vrijblijvende MT-schets (geen wettelijke tabel, proportioneel, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'Verenigd Koninkrijk (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Vrijblijvende UK-schets (CMS Basic / Basic Plus / Flat-rate, plafond £156.000/jaar, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK: Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK: Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'Verenigde Staten (Income Shares / staatsrecht)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Vrijblijvende VS-schets (staatsrecht; standaard Income Shares; lokaal US-TX/NY/CA/FL/IL/WA; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF: Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov: Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Canada (Federal Child Support Guidelines)',
        originalTerm: 'Child Support Guidelines (CA)',
        note: 'Vrijblijvende CA-schets (drempel CAD 14.400/jaar, s. 9 verrekening vanaf 40 %, s. 7 kosten, CRA CCB).',
        officialLinks: [
          { label: 'Justice Laws: Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca: Child support', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'CRA: Canada Child Benefit', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australië (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Vrijblijvende AU-schets (8-stappenformule, self-support amount, zorg-% → kosten-% curve, FTB Part A).',
        officialLinks: [
          { label: 'Federal Register of Legislation', url: 'https://www.legislation.gov.au/' },
          { label: 'Services Australia: Child support', url: 'https://www.servicesaustralia.gov.au/child-support' },
          { label: 'Services Australia: FTB Part A', url: 'https://www.servicesaustralia.gov.au/family-tax-benefit' },
        ],
      },
      ES: {
        label: 'Spain (CGPJ Tablas orientadoras)',
        originalTerm: 'Tablas orientadoras CGPJ (ES)',
        note: 'Non-binding ES orientation (mínimo vital, IMV Complemento Infancia).',
        officialLinks: [
          { label: 'BOE (ES)', url: 'https://www.boe.es/' },
          { label: 'CGPJ: Tablas', url: 'https://www.poderjudicial.es/' },
          { label: 'Seguridad Social', url: 'https://www.seg-social.es/' },
        ],
      },
      NZ: {
        label: 'New Zealand (IRD Child Support Formula)',
        originalTerm: 'IRD Child Support Formula (NZ)',
        note: 'Non-binding NZ orientation (living allowance, care-% to cost-% curve, Family Tax Credit).',
        officialLinks: [
          { label: 'NZ Legislation', url: 'https://www.legislation.govt.nz/' },
          { label: 'IRD: Child support', url: 'https://www.ird.govt.nz/child-support' },
          { label: 'Work and Income', url: 'https://www.workandincome.govt.nz/' },
        ],
      },
      DK: {
        label: 'Denmark (Familieretshuset Børnebidrag)',
        originalTerm: 'Normalbidrag / Børnebidrag (DK)',
        note: 'Non-binding DK orientation (Normalbidrag + income tiers, Børne- og ungeydelse).',
        officialLinks: [
          { label: 'Retsinformation', url: 'https://www.retsinformation.dk/' },
          { label: 'Familieretshuset', url: 'https://familieretshuset.dk/' },
          { label: 'borger.dk', url: 'https://www.borger.dk/' },
        ],
      },
      SE: {
        label: 'Sweden (Försäkringskassan Underhållsbidrag)',
        originalTerm: 'Underhållsbidrag (SE)',
        note: 'Non-binding SE orientation (schablonbelopp, förbehållsbelopp, barnbidrag).',
        officialLinks: [
          { label: 'Riksdagen', url: 'https://www.riksdagen.se/' },
          { label: 'Försäkringskassan', url: 'https://www.forsakringskassan.se/' },
          { label: 'Domstol.se', url: 'https://www.domstol.se/' },
        ],
      },
      NO: {
        label: 'Norway (NAV Kostnadsmodellen)',
        originalTerm: 'Kostnadsmodellen (NO)',
        note: 'Non-binding NO orientation (bidragsevne floor, barnetrygd).',
        officialLinks: [
          { label: 'Lovdata', url: 'https://lovdata.no/' },
          { label: 'NAV: Barnebidrag', url: 'https://www.nav.no/barnebidrag' },
        ],
      },
      FI: {
        label: 'Finland (Elatusapu guidelines)',
        originalTerm: 'Elatusapu (FI)',
        note: 'Non-binding FI orientation (elatuskyky reserve, Kela lapsilisä).',
        officialLinks: [
          { label: 'Finlex', url: 'https://www.finlex.fi/' },
          { label: 'Oikeusministeriö', url: 'https://oikeusministerio.fi/' },
          { label: 'Kela: Lapsilisä', url: 'https://www.kela.fi/lapsilisa' },
        ],
      },
      IS: {
        label: 'Iceland (Meðlag / Sýslumaður)',
        originalTerm: 'Meðlag (IS)',
        note: 'Non-binding IS orientation (base meðlag + aukið meðlag, barnabætur).',
        officialLinks: [
          { label: 'Alþingi', url: 'https://www.althingi.is/' },
          { label: 'Ísland.is', url: 'https://island.is/' },
          { label: 'Tryggingastofnun', url: 'https://www.tr.is/' },
        ],
      },
      HR: { label: 'Croatia (Obiteljski zakon)', originalTerm: 'Obiteljski zakon (HR)', note: 'Non-binding HR orientation (17%/20%/22% of avg net wage, doplatak za djecu).', officialLinks: [{ label: 'Zakon.hr', url: 'https://www.zakon.hr/' }, { label: 'MROSP', url: 'https://mrosp.gov.hr/' }, { label: 'HZMO', url: 'https://www.mirovinsko.hr/' }] },
      BA: { label: 'Bosnia & Herzegovina (Porodični zakon)', originalTerm: 'Porodični zakon (BA)', note: 'Non-binding BA orientation (FBiH/RS/Brčko: 17%/20%/23%, 50% cap).', officialLinks: [{ label: 'FBiH Government', url: 'https://fbihvlada.gov.ba/' }, { label: 'RS Assembly', url: 'https://www.narodnaskupstinars.net/' }, { label: 'FMRSP', url: 'https://fmrsp.gov.ba/' }] },
      RS: { label: 'Serbia (Porodični zakon Art. 162)', originalTerm: 'Porodični zakon (RS)', note: 'Non-binding RS orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Paragraf.rs', url: 'https://www.paragraf.rs/' }, { label: 'MinRZS', url: 'https://www.minrzs.gov.rs/' }, { label: 'eUprava', url: 'https://euprava.gov.rs/' }] },
      ME: { label: 'Montenegro (Porodični zakon CG Art. 265)', originalTerm: 'Porodični zakon CG (ME)', note: 'Non-binding ME orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Skupština CG', url: 'https://www.skupstina.me/' }, { label: 'Gov.me', url: 'https://www.gov.me/' }] },
      SI: { label: 'Slovenia (Družinski zakonik)', originalTerm: 'Družinski zakonik (SI)', note: 'Non-binding SI proportional needs-and-resources orientation.', officialLinks: [{ label: 'PISRS', url: 'https://www.pisrs.si/' }, { label: 'Gov.si', url: 'https://www.gov.si/' }] },
    },
  },
  lb: {
    nonBindingDisclaimer:
      'Szenario-Entworf (onverbindlech) — keng Rechtsberodung, keng offiziell oder geriichtlech Berechnung.',
    modelScopeNote:
      'De Modell generic_v1 déngt just fir Proportiounen an UI/UX ze testen; Ënnerscheeder duerch Akommesënnerscheeder, Naturalënnerhalt, Transferleeschtungen oder nationalt Recht sinn an generic_v1 net ofgebilt.',
    legalScopeNote:
      'ShareSketch liwwert keng Rechts- oder Steierberodung (RDG DE / RAO AT / BGFA CH). All Wäerter, Hiweiser a Linke sinn onverbindlech Orientéierungshëllefen ouni Garantie.',
    privacyTitle: 'Dateschutz & technesch Grenzen (RGPD / revDSG)',
    privacyClientOnly:
      'All Berechnungen an Entwërf bleiwe lokal am Browser (IndexedDB / Aarbechtsspäicher). Keng Cookien, kee Tracking, keng Analytics, keng extern Lafzäit-Skripten.',
    privacyHostingNote:
      'Beim Luede vun der statescher Säit iwwer GitHub Pages verschafft den Hosting-Ubidder technesch üblech Server-Loggen (z. B. IP-Adress, Zäitstempel). Et gëllt no-referrer.',
    privacyFragmentCaveat:
      'Gedeelt Linken notzen den URL-Fragment (#s=...), deen technesch net un de Server geschéckt gëtt. Si bleiwen awer am Browser-Verlaf, a Messengeren, E-Mailen a Screenshots a kënnen net zeréckgezunn ginn.',
    privacyBirthDateNote:
      'Fir maximal Datespuerkärung gi Altersgrupp oder Gebuertsjoer (YYYY) duer. Mount/Dag (YYYY-MM / YYYY-MM-DD) ginn am Share-Link mat iwwerdroen.',
    privacyLlmRedaction:
      'ShareSketch luet selwer keng Dokumenter erop. Wann s de Prompt-Virlage mat engem externe KI-Déngscht benotz, schwäerz onbedéngt Klarnimm, Adressen, Steier-/Matriculenummeren an IBANen.',
    privacyFxNote:
      'Optionalen Wiesselkurs-Ofruff: Eréischt no explizitem Klick op „EZB-Dageskurs lueden“ freet de Browser den ëffentlechen EZB-Referenzkurs iwwer api.frankfurter.dev of (IP-Adress ouni Referrer; keng Akommes- oder Szenariodaten). Ouni Klick geschitt keen externen Ofruff.',
    jurisdictions: {
      generic: {
        label: 'Generesche Modell',
        originalTerm: 'generic_v1',
        note: 'Neutrale Proportiounsmodell ouni national Rechtsreegelen.',
        officialLinks: [],
      },
      AT: {
        label: 'Éisträich (ABGB / Prozentmethod)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Onverbindlech AT-Skizz (Prozentmethod, Regelbedarf, Luxusgrenze, keng Urechnung vun der Familljebäihëllef).',
        officialLinks: [
          {
            label: 'RIS: ABGB § 231',
            url: 'https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001622&Paragraf=231',
          },
          {
            label: 'RIS: Ehegesetz',
            url: 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001871',
          },
          {
            label: 'oesterreich.gv.at: Unterhalt',
            url: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html',
          },
        ],
      },
      DE: {
        label: 'Däitschland (Düsseldorfer Tabelle)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Onverbindlech DE-Skizz (Düsseldorfer Tabelle, Kindergeld, Selbstbehalt / Mangelfall).',
        officialLinks: [
          {
            label: 'BMJ: BGB § 1601',
            url: 'https://www.gesetze-im-internet.de/bgb/__1601.html',
          },
          {
            label: 'BMJ: BGB § 1612b (Kindergeld)',
            url: 'https://www.gesetze-im-internet.de/bgb/__1612b.html',
          },
          {
            label: 'OLG Düsseldorf: Düsseldorfer Tabelle',
            url: 'https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/',
          },
        ],
      },
      CH: {
        label: 'Schwäiz (Zweestufeg Method)',
        originalTerm: 'Kindesunterhalt (Bar- & Betreuungsunterhalt)',
        note: 'Onverbindlech CH-Skizz (BGE 147 III 265, Familljenzoulagen, Manko-Schutz).',
        officialLinks: [
          {
            label: 'Fedlex: ZGB (SR 210)',
            url: 'https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de',
          },
          {
            label: 'Fedlex: FamZG (SR 836.2)',
            url: 'https://www.fedlex.admin.ch/eli/cc/2008/756/de',
          },
          {
            label: 'BSV: Familljenzoulagen',
            url: 'https://www.bsv.admin.ch/bsv/de/home/sozialversicherungen/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / Prozentmethod)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Onverbindlech LI-Skizz (§ 140 ABGB FL, Prozentmethod, Luxusgrenze, AHV-IV-FAK Familljenzoulagen).',
        officialLinks: [
          {
            label: 'gesetze.li: ABGB FL',
            url: 'https://www.gesetze.li/konso/1003.001',
          },
          {
            label: 'gesetze.li: EheG FL',
            url: 'https://www.gesetze.li/konso/1974.020',
          },
          {
            label: 'AHV-IV-FAK: Familljenzoulagen',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Lëtzebuerg (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Onverbindlech LU-Skizz (proportional no Besoin a Leeschtungsfäegkeet, keng fest Tabell, CAE Allocation familiale).',
        officialLinks: [
          {
            label: 'Legilux: Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu: Pension alimentaire',
            url: 'https://guichet.public.lu/fr/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE: Allocation familiale',
            url: 'https://cae.public.lu/fr/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'Belsch (Code civil BE / Method Renard)',
        originalTerm: 'Contribution alimentaire (Art. 203 CC)',
        note: 'Onverbindlech BE-Skizz (proportional no Method Renard, lokalt Kindergeld Ostbelgien DG bei BE-WLG/BE-DG).',
        officialLinks: [
          {
            label: 'eJustice: Code civil (Art. 203)',
            url: 'https://www.ejustice.just.fgov.be/',
          },
          {
            label: 'Ostbelgien: Kindergeld (DG)',
            url: 'https://ostbelgienfamilie.be/',
          },
          {
            label: 'Famiwal: Familljenzoulagen',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italien (Codice Civile / Südtirol IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Onverbindlech IT-Skizz (keng fest Tabell, Assegno Unico INPS & lokalt Südtiroler Landeskindergeld bei IT-BZ).',
        officialLinks: [
          {
            label: 'Normattiva: Codice Civile',
            url: 'https://www.normattiva.it/',
          },
          {
            label: 'INPS: Assegno Unico',
            url: 'https://www.inps.it/',
          },
          {
            label: 'Provinz Bozen: Landeskindergeld',
            url: 'https://familia.provincia.bz.it/',
          },
        ],
      },
      FR: {
        label: 'Frankräich (Code civil / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Onverbindlech FR-Skizz (Table de référence, RSA socle, CAF ab 2 Kanner).',
        officialLinks: [
          { label: 'Légifrance: Code civil', url: 'https://www.legifrance.gouv.fr/' },
          { label: 'service-public.fr: Pension alimentaire', url: 'https://www.service-public.fr/particuliers/vosdroits/F991' },
          { label: 'CAF: Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Holland (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Onverbindlech NL-Skizz (behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl: BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl: Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB: Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Irland (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Onverbindlech IE-Skizz (keng fest Tabell, proportional, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          { label: 'Citizens Information: Maintenance', url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/' },
          { label: 'gov.ie: Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malta (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Onverbindlech MT-Skizz (keng fest Tabell, proportional, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'Groussbritannien (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Onverbindlech UK-Skizz (CMS Basic / Basic Plus / Flat-rate, Plafong £156.000/Joer, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK: Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK: Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'USA (Income Shares / Bundesstaatenrecht)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Onverbindlech US-Skizz (Bundesstaatenrecht; Standard Income Shares; lokal US-TX/NY/CA/FL/IL/WA; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF: Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov: Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Kanada (Federal Child Support Guidelines)',
        originalTerm: 'Child Support Guidelines (CA)',
        note: 'Onverbindlech CA-Skizz (CAD 14.400/Joer, s. 9 Set-off ab 40 %, s. 7 Käschten, CRA CCB).',
        officialLinks: [
          { label: 'Justice Laws: Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca: Child support', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'CRA: Canada Child Benefit', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australien (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Onverbindlech AU-Skizz (8-Step Formula, Self-Support-Betrag, Care-% → Cost-% Kurv, FTB Part A).',
        officialLinks: [
          { label: 'Federal Register of Legislation', url: 'https://www.legislation.gov.au/' },
          { label: 'Services Australia: Child support', url: 'https://www.servicesaustralia.gov.au/child-support' },
          { label: 'Services Australia: FTB Part A', url: 'https://www.servicesaustralia.gov.au/family-tax-benefit' },
        ],
      },
      ES: {
        label: 'Spain (CGPJ Tablas orientadoras)',
        originalTerm: 'Tablas orientadoras CGPJ (ES)',
        note: 'Non-binding ES orientation (mínimo vital, IMV Complemento Infancia).',
        officialLinks: [
          { label: 'BOE (ES)', url: 'https://www.boe.es/' },
          { label: 'CGPJ: Tablas', url: 'https://www.poderjudicial.es/' },
          { label: 'Seguridad Social', url: 'https://www.seg-social.es/' },
        ],
      },
      NZ: {
        label: 'New Zealand (IRD Child Support Formula)',
        originalTerm: 'IRD Child Support Formula (NZ)',
        note: 'Non-binding NZ orientation (living allowance, care-% to cost-% curve, Family Tax Credit).',
        officialLinks: [
          { label: 'NZ Legislation', url: 'https://www.legislation.govt.nz/' },
          { label: 'IRD: Child support', url: 'https://www.ird.govt.nz/child-support' },
          { label: 'Work and Income', url: 'https://www.workandincome.govt.nz/' },
        ],
      },
      DK: {
        label: 'Denmark (Familieretshuset Børnebidrag)',
        originalTerm: 'Normalbidrag / Børnebidrag (DK)',
        note: 'Non-binding DK orientation (Normalbidrag + income tiers, Børne- og ungeydelse).',
        officialLinks: [
          { label: 'Retsinformation', url: 'https://www.retsinformation.dk/' },
          { label: 'Familieretshuset', url: 'https://familieretshuset.dk/' },
          { label: 'borger.dk', url: 'https://www.borger.dk/' },
        ],
      },
      SE: {
        label: 'Sweden (Försäkringskassan Underhållsbidrag)',
        originalTerm: 'Underhållsbidrag (SE)',
        note: 'Non-binding SE orientation (schablonbelopp, förbehållsbelopp, barnbidrag).',
        officialLinks: [
          { label: 'Riksdagen', url: 'https://www.riksdagen.se/' },
          { label: 'Försäkringskassan', url: 'https://www.forsakringskassan.se/' },
          { label: 'Domstol.se', url: 'https://www.domstol.se/' },
        ],
      },
      NO: {
        label: 'Norway (NAV Kostnadsmodellen)',
        originalTerm: 'Kostnadsmodellen (NO)',
        note: 'Non-binding NO orientation (bidragsevne floor, barnetrygd).',
        officialLinks: [
          { label: 'Lovdata', url: 'https://lovdata.no/' },
          { label: 'NAV: Barnebidrag', url: 'https://www.nav.no/barnebidrag' },
        ],
      },
      FI: {
        label: 'Finland (Elatusapu guidelines)',
        originalTerm: 'Elatusapu (FI)',
        note: 'Non-binding FI orientation (elatuskyky reserve, Kela lapsilisä).',
        officialLinks: [
          { label: 'Finlex', url: 'https://www.finlex.fi/' },
          { label: 'Oikeusministeriö', url: 'https://oikeusministerio.fi/' },
          { label: 'Kela: Lapsilisä', url: 'https://www.kela.fi/lapsilisa' },
        ],
      },
      IS: {
        label: 'Iceland (Meðlag / Sýslumaður)',
        originalTerm: 'Meðlag (IS)',
        note: 'Non-binding IS orientation (base meðlag + aukið meðlag, barnabætur).',
        officialLinks: [
          { label: 'Alþingi', url: 'https://www.althingi.is/' },
          { label: 'Ísland.is', url: 'https://island.is/' },
          { label: 'Tryggingastofnun', url: 'https://www.tr.is/' },
        ],
      },
      HR: { label: 'Croatia (Obiteljski zakon)', originalTerm: 'Obiteljski zakon (HR)', note: 'Non-binding HR orientation (17%/20%/22% of avg net wage, doplatak za djecu).', officialLinks: [{ label: 'Zakon.hr', url: 'https://www.zakon.hr/' }, { label: 'MROSP', url: 'https://mrosp.gov.hr/' }, { label: 'HZMO', url: 'https://www.mirovinsko.hr/' }] },
      BA: { label: 'Bosnia & Herzegovina (Porodični zakon)', originalTerm: 'Porodični zakon (BA)', note: 'Non-binding BA orientation (FBiH/RS/Brčko: 17%/20%/23%, 50% cap).', officialLinks: [{ label: 'FBiH Government', url: 'https://fbihvlada.gov.ba/' }, { label: 'RS Assembly', url: 'https://www.narodnaskupstinars.net/' }, { label: 'FMRSP', url: 'https://fmrsp.gov.ba/' }] },
      RS: { label: 'Serbia (Porodični zakon Art. 162)', originalTerm: 'Porodični zakon (RS)', note: 'Non-binding RS orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Paragraf.rs', url: 'https://www.paragraf.rs/' }, { label: 'MinRZS', url: 'https://www.minrzs.gov.rs/' }, { label: 'eUprava', url: 'https://euprava.gov.rs/' }] },
      ME: { label: 'Montenegro (Porodični zakon CG Art. 265)', originalTerm: 'Porodični zakon CG (ME)', note: 'Non-binding ME orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Skupština CG', url: 'https://www.skupstina.me/' }, { label: 'Gov.me', url: 'https://www.gov.me/' }] },
      SI: { label: 'Slovenia (Družinski zakonik)', originalTerm: 'Družinski zakonik (SI)', note: 'Non-binding SI proportional needs-and-resources orientation.', officialLinks: [{ label: 'PISRS', url: 'https://www.pisrs.si/' }, { label: 'Gov.si', url: 'https://www.gov.si/' }] },
    },
  },
  rm: {
    nonBindingDisclaimer:
      'Sboz da scenari (nunliant) — nagin cussegl giuridica, nagin calcul uffizial u giudizial.',
    modelScopeNote:
      'Il model generic_v1 serva sulet a testar proporziuns e l’UI/UX; divergenzas pervia da differenzas d’entrada, mantegniment en natira, prestaziuns publicas u dretg naziunal na vegnan betg represchentadas en generic_v1.',
    legalScopeNote:
      'ShareSketch na porscha nagin cussegl giuridica u fiscal (RDG DE / RAO AT / BGFA CH). Tut las valurs, las notas e las colliaziuns èn orientaziuns nunliantas senza garanzia.',
    privacyTitle: 'Protecziun da datas & cunfins tecnics (DSGVO / revDSG)',
    privacyClientOnly:
      'Tuts ils calculs ed ils sbozs restan localmain en il navigatur (IndexedDB / memoria). Nagins cookies, nagin tracking, nagina analisa, nagins scripts externs.',
    privacyHostingNote:
      'Cun chargiar la pagina statica sur GitHub Pages elavura l’hoster protocols tecnics usuals dal server (p. ex. adressa IP, temp). I vala no-referrer.',
    privacyFragmentCaveat:
      'Colliaziuns cundivididas dovran il fragment d’URL (#s=...), che na vegn betg tramess al server. Ellas restan dentant en la cronologia dal navigatur, en messengers, e-mails e screenshots e na pon betg vegnir revocadas.',
    privacyBirthDateNote:
      'Per ina spargna maximala da datas bastan la gruppa da vegliadetgna u l’onn da naschientscha (YYYY). Mais/di (YYYY-MM / YYYY-MM-DD) vegnan transferids en la colliaziun.',
    privacyLlmRedaction:
      'ShareSketch na chargia mai documents. Sche ti dovras ils models da prompt cun in servetsch d’IA extern, stizzà absolutamain nums reals, adressas, numers fiscals/AVS ed IBAN avant.',
    privacyFxNote:
      'Recal optional dal curs da midada: pir suenter in clic explicit sin «Chargiar curs dal di BCE» dumonda il navigatur il curs public sur api.frankfurter.dev (adressa IP senza referrer; naginas datas d’entrada u da scenari). Senza clic na succeda nagina dumonda externa.',
    jurisdictions: {
      generic: {
        label: 'Model generic',
        originalTerm: 'generic_v1',
        note: 'Model proporziunal neutral senza reglas giuridicas naziunalas.',
        officialLinks: [],
      },
      AT: {
        label: 'Austria (ABGB / metoda da procent)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Sboz AT nunliant (metoda da procent, Regelbedarf, Luxusgrenze, nagina deducziun dals supplements per uffants).',
        officialLinks: [
          {
            label: 'RIS: ABGB § 231',
            url: 'https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001622&Paragraf=231',
          },
          {
            label: 'RIS: Ehegesetz',
            url: 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001871',
          },
          {
            label: 'oesterreich.gv.at: Mantegniment',
            url: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html',
          },
        ],
      },
      DE: {
        label: 'Germania (Tabella da Düsseldorf)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Sboz DE nunliant (Düsseldorfer Tabelle, Kindergeld, Selbstbehalt / Mangelfall).',
        officialLinks: [
          {
            label: 'BMJ: BGB § 1601',
            url: 'https://www.gesetze-im-internet.de/bgb/__1601.html',
          },
          {
            label: 'BMJ: BGB § 1612b (Kindergeld)',
            url: 'https://www.gesetze-im-internet.de/bgb/__1612b.html',
          },
          {
            label: 'OLG Düsseldorf: Düsseldorfer Tabelle',
            url: 'https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/',
          },
        ],
      },
      CH: {
        label: 'Svizra (metoda en duas fasas)',
        originalTerm: 'Mantegniment d’uffants (en daners / da tgira)',
        note: 'Sboz CH nunliant (DTF 147 III 265, supplements familiars, protecziun cunter manco).',
        officialLinks: [
          {
            label: 'Fedlex: Cudesch civil (SR 210)',
            url: 'https://www.fedlex.admin.ch/eli/cc/24/233_245_233/it',
          },
          {
            label: 'Fedlex: FamZG (SR 836.2)',
            url: 'https://www.fedlex.admin.ch/eli/cc/2008/756/it',
          },
          {
            label: 'UFAS: Supplements familiars',
            url: 'https://www.bsv.admin.ch/bsv/it/home/assicurazioni-sociali/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / metoda da procent)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Sboz LI nunliant (§ 140 ABGB FL, metoda da procent, Luxusgrenze, supplements familiars AHV-IV-FAK).',
        officialLinks: [
          {
            label: 'gesetze.li: ABGB FL',
            url: 'https://www.gesetze.li/konso/1003.001',
          },
          {
            label: 'gesetze.li: EheG FL',
            url: 'https://www.gesetze.li/konso/1974.020',
          },
          {
            label: 'AHV-IV-FAK: Supplements familiars',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Luxemburg (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Sboz LU nunliant (proporziunal al basegn e las entradas, nagina tabella fixa, CAE Allocation familiale).',
        officialLinks: [
          {
            label: 'Legilux: Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu: Mantegniment',
            url: 'https://guichet.public.lu/fr/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE: Allocation familiale',
            url: 'https://cae.public.lu/fr/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'Belgia (Code civil BE / metoda Renard)',
        originalTerm: 'Contribution alimentaire (Art. 203 CC)',
        note: 'Sboz BE nunliant (orientaziun proporziunala metoda Renard, supplement local Ostbelgien DG per BE-WLG/BE-DG).',
        officialLinks: [
          {
            label: 'eJustice: Code civil (Art. 203)',
            url: 'https://www.ejustice.just.fgov.be/',
          },
          {
            label: 'Ostbelgien: Kindergeld (DG)',
            url: 'https://ostbelgienfamilie.be/',
          },
          {
            label: 'Famiwal: Supplements familiars',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italia (Codice Civile / Tirol dal Sid IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Sboz IT nunliant (nagina tabella fixa, Assegno Unico INPS & supplement local IT-BZ).',
        officialLinks: [
          {
            label: 'Normattiva: Codice Civile',
            url: 'https://www.normattiva.it/',
          },
          {
            label: 'INPS: Assegno Unico',
            url: 'https://www.inps.it/',
          },
          {
            label: 'Provinza da Bulsaun: Landeskindergeld',
            url: 'https://familia.provincia.bz.it/',
          },
        ],
      },
      FR: {
        label: 'Frantscha (Code civil / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Sboz FR nunliant (Table de référence, RSA socle, CAF davent da 2 uffants).',
        officialLinks: [
          { label: 'Légifrance: Code civil', url: 'https://www.legifrance.gouv.fr/' },
          { label: 'service-public.fr: Pension alimentaire', url: 'https://www.service-public.fr/particuliers/vosdroits/F991' },
          { label: 'CAF: Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Pajais Bass (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Sboz NL nunliant (behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl: BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl: Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB: Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Irlanda (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Sboz IE nunliant (nagina tabella fixa, proporziunal, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          { label: 'Citizens Information: Maintenance', url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/' },
          { label: 'gov.ie: Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malta (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Sboz MT nunliant (nagina tabella fixa, proporziunal, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'Reginavel Unì (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Sboz UK nunliant (CMS Basic / Basic Plus / Flat-rate, limit £156.000/onn, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK: Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK: Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'Stadis Unids (Income Shares / dretg dals stadis)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Sboz US nunliant (dretg dals stadis; standard Income Shares; local US-TX/NY/CA/FL/IL/WA; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF: Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov: Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Canada (Federal Child Support Guidelines)',
        originalTerm: 'Child Support Guidelines (CA)',
        note: 'Sboz CA nunliant (CAD 14’400/onn, cumpensaziun s. 9 da 40 %, custs s. 7, CRA CCB).',
        officialLinks: [
          { label: 'Justice Laws: Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca: Child support', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'CRA: Canada Child Benefit', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australia (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Sboz AU nunliant (8-step formula, self-support amount, curva care-% → cost-%, FTB Part A).',
        officialLinks: [
          { label: 'Federal Register of Legislation', url: 'https://www.legislation.gov.au/' },
          { label: 'Services Australia: Child support', url: 'https://www.servicesaustralia.gov.au/child-support' },
          { label: 'Services Australia: FTB Part A', url: 'https://www.servicesaustralia.gov.au/family-tax-benefit' },
        ],
      },
      ES: {
        label: 'Spain (CGPJ Tablas orientadoras)',
        originalTerm: 'Tablas orientadoras CGPJ (ES)',
        note: 'Non-binding ES orientation (mínimo vital, IMV Complemento Infancia).',
        officialLinks: [
          { label: 'BOE (ES)', url: 'https://www.boe.es/' },
          { label: 'CGPJ: Tablas', url: 'https://www.poderjudicial.es/' },
          { label: 'Seguridad Social', url: 'https://www.seg-social.es/' },
        ],
      },
      NZ: {
        label: 'New Zealand (IRD Child Support Formula)',
        originalTerm: 'IRD Child Support Formula (NZ)',
        note: 'Non-binding NZ orientation (living allowance, care-% to cost-% curve, Family Tax Credit).',
        officialLinks: [
          { label: 'NZ Legislation', url: 'https://www.legislation.govt.nz/' },
          { label: 'IRD: Child support', url: 'https://www.ird.govt.nz/child-support' },
          { label: 'Work and Income', url: 'https://www.workandincome.govt.nz/' },
        ],
      },
      DK: {
        label: 'Denmark (Familieretshuset Børnebidrag)',
        originalTerm: 'Normalbidrag / Børnebidrag (DK)',
        note: 'Non-binding DK orientation (Normalbidrag + income tiers, Børne- og ungeydelse).',
        officialLinks: [
          { label: 'Retsinformation', url: 'https://www.retsinformation.dk/' },
          { label: 'Familieretshuset', url: 'https://familieretshuset.dk/' },
          { label: 'borger.dk', url: 'https://www.borger.dk/' },
        ],
      },
      SE: {
        label: 'Sweden (Försäkringskassan Underhållsbidrag)',
        originalTerm: 'Underhållsbidrag (SE)',
        note: 'Non-binding SE orientation (schablonbelopp, förbehållsbelopp, barnbidrag).',
        officialLinks: [
          { label: 'Riksdagen', url: 'https://www.riksdagen.se/' },
          { label: 'Försäkringskassan', url: 'https://www.forsakringskassan.se/' },
          { label: 'Domstol.se', url: 'https://www.domstol.se/' },
        ],
      },
      NO: {
        label: 'Norway (NAV Kostnadsmodellen)',
        originalTerm: 'Kostnadsmodellen (NO)',
        note: 'Non-binding NO orientation (bidragsevne floor, barnetrygd).',
        officialLinks: [
          { label: 'Lovdata', url: 'https://lovdata.no/' },
          { label: 'NAV: Barnebidrag', url: 'https://www.nav.no/barnebidrag' },
        ],
      },
      FI: {
        label: 'Finland (Elatusapu guidelines)',
        originalTerm: 'Elatusapu (FI)',
        note: 'Non-binding FI orientation (elatuskyky reserve, Kela lapsilisä).',
        officialLinks: [
          { label: 'Finlex', url: 'https://www.finlex.fi/' },
          { label: 'Oikeusministeriö', url: 'https://oikeusministerio.fi/' },
          { label: 'Kela: Lapsilisä', url: 'https://www.kela.fi/lapsilisa' },
        ],
      },
      IS: {
        label: 'Iceland (Meðlag / Sýslumaður)',
        originalTerm: 'Meðlag (IS)',
        note: 'Non-binding IS orientation (base meðlag + aukið meðlag, barnabætur).',
        officialLinks: [
          { label: 'Alþingi', url: 'https://www.althingi.is/' },
          { label: 'Ísland.is', url: 'https://island.is/' },
          { label: 'Tryggingastofnun', url: 'https://www.tr.is/' },
        ],
      },
      HR: { label: 'Croatia (Obiteljski zakon)', originalTerm: 'Obiteljski zakon (HR)', note: 'Non-binding HR orientation (17%/20%/22% of avg net wage, doplatak za djecu).', officialLinks: [{ label: 'Zakon.hr', url: 'https://www.zakon.hr/' }, { label: 'MROSP', url: 'https://mrosp.gov.hr/' }, { label: 'HZMO', url: 'https://www.mirovinsko.hr/' }] },
      BA: { label: 'Bosnia & Herzegovina (Porodični zakon)', originalTerm: 'Porodični zakon (BA)', note: 'Non-binding BA orientation (FBiH/RS/Brčko: 17%/20%/23%, 50% cap).', officialLinks: [{ label: 'FBiH Government', url: 'https://fbihvlada.gov.ba/' }, { label: 'RS Assembly', url: 'https://www.narodnaskupstinars.net/' }, { label: 'FMRSP', url: 'https://fmrsp.gov.ba/' }] },
      RS: { label: 'Serbia (Porodični zakon Art. 162)', originalTerm: 'Porodični zakon (RS)', note: 'Non-binding RS orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Paragraf.rs', url: 'https://www.paragraf.rs/' }, { label: 'MinRZS', url: 'https://www.minrzs.gov.rs/' }, { label: 'eUprava', url: 'https://euprava.gov.rs/' }] },
      ME: { label: 'Montenegro (Porodični zakon CG Art. 265)', originalTerm: 'Porodični zakon CG (ME)', note: 'Non-binding ME orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Skupština CG', url: 'https://www.skupstina.me/' }, { label: 'Gov.me', url: 'https://www.gov.me/' }] },
      SI: { label: 'Slovenia (Družinski zakonik)', originalTerm: 'Družinski zakonik (SI)', note: 'Non-binding SI proportional needs-and-resources orientation.', officialLinks: [{ label: 'PISRS', url: 'https://www.pisrs.si/' }, { label: 'Gov.si', url: 'https://www.gov.si/' }] },
    },
  },
};
