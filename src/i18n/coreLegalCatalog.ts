
export type JurisdictionKey =
  | 'generic'
  | 'AT'
  | 'DE'
  | 'CH'
  | 'LI'
  | 'LU'
  | 'BE'
  | 'IT'
  | 'FR'
  | 'NL'
  | 'IE'
  | 'MT'
  | 'GB'
  | 'US'
  | 'CA'
  | 'AU'
  | 'ES'
  | 'NZ'
  | 'DK'
  | 'SE'
  | 'NO'
  | 'FI'
  | 'IS'
  | 'HR'
  | 'BA'
  | 'RS'
  | 'ME'
  | 'SI'
  | 'PL'
  | 'CZ'
  | 'SK'
  | 'HU'
  | 'PT'
  | 'GR'
  | 'CY'
  | 'RO'
  | 'BG'
  | 'EE'
  | 'LV'
  | 'LT';

export interface LegalReferenceLink {
  label: string;
  url: string;
}

export interface JurisdictionNotice {
  label: string;
  originalTerm: string;
  note: string;
  officialLinks: readonly LegalReferenceLink[];
}

export interface LegalCatalog {
  nonBindingDisclaimer: string;
  modelScopeNote: string;
  legalScopeNote: string;
  privacyTitle: string;
  privacyClientOnly: string;
  privacyHostingNote: string;
  privacyFragmentCaveat: string;
  privacyBirthDateNote: string;
  privacyLlmRedaction: string;
  privacyFxNote: string;
  jurisdictions: Readonly<Partial<Record<JurisdictionKey, JurisdictionNotice>>> & {
    readonly generic: JurisdictionNotice;
  };
}

/**
 * Strictly separated legal/disclaimer, privacy, and jurisdiction catalog.
 * UI strings live in `uiCatalog.ts`; legal notices, official legislation links,
 * and original-language terminology are maintained independently here.
 */
export const LEGAL_CORE: Readonly<Record<'de' | 'en', LegalCatalog>> = {
  de: {
    nonBindingDisclaimer:
      'Szenario-Entwurf (unverbindlich) — kein Rechtsrat, keine behördliche oder gerichtliche Berechnung.',
    modelScopeNote:
      'Das Modell generic_v1 dient nur zum Testen von Proportionen und UI/UX; Abweichungen durch Einkommensgefälle, Naturalunterhalt, Transferleistungen oder Landesrecht sind in generic_v1 nicht abgebildet.',
    legalScopeNote:
      'ShareSketch erbringt keine Rechts- oder Steuerberatung (RDG DE / RAO AT / BGFA CH). Alle Werte, Hinweise und Verlinkungen sind unverbindliche Orientierungshilfen ohne Gewähr.',
    privacyTitle: 'Datenschutz & technische Grenzen (DSGVO / revDSG)',
    privacyClientOnly:
      'Alle Berechnungen und Entwürfe bleiben lokal im Browser (IndexedDB / Arbeitsspeicher). Keine Cookies, kein Tracking, keine Analytics, keine externen Laufzeit-Skripte.',
    privacyHostingNote:
      'Beim Laden der statischen Seite über GitHub Pages verarbeitet der Hostinganbieter technisch bedingt übliche Server-Logs (z. B. IP-Adresse, Zeitstempel). Es gilt no-referrer.',
    privacyFragmentCaveat:
      'Geteilte Links nutzen das URL-Fragment (#s=...), das technisch nicht an den Server übertragen wird. Dennoch verbleiben geteilte Links im Browser-Verlauf, in Messengern, E-Mails und Screenshots und können nicht zurückgerufen werden.',
    privacyBirthDateNote:
      'Für maximale Datensparsamkeit genügen Altersgruppe oder Geburtsjahr (YYYY). Monat/Tag (YYYY-MM / YYYY-MM-DD) werden im Share-Link mitübertragen.',
    privacyLlmRedaction:
      'ShareSketch selbst lädt keine Dokumente hoch. Wenn du Prompt-Vorlagen mit einem externen KI-Dienst nutzt, schwärze Klarnamen, Adressen, Steuernummern, SVNR/AHV und IBANs unbedingt vor dem Hochladen.',
    privacyFxNote:
      'Optionaler Wechselkurs-Abruf: Erst nach explizitem Klick auf „EZB-Tageskurs laden“ fragt der Browser den öffentlichen EZB-Referenzkurs über api.frankfurter.dev ab (Übermittlung der IP-Adresse ohne Referrer; keinerlei Einkommens- oder Szenariodaten). Ohne Klick erfolgt kein externer Abruf.',
    jurisdictions: {
      generic: {
        label: 'Generisches Modell',
        originalTerm: 'generic_v1',
        note: 'Neutrales Proportionsmodell ohne landesrechtliche Regeln.',
        officialLinks: [],
      },
      AT: {
        label: 'Österreich (ABGB / Prozentmethode)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Unverbindliche AT-Skizze (Prozentmethode, Regelbedarf, Luxusgrenze, keine Anrechnung der Familienbeihilfe).',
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
        label: 'Deutschland (Düsseldorfer Tabelle)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Unverbindliche DE-Skizze (Düsseldorfer Tabelle, Kindergeld, Selbstbehalt / Mangelfall).',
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
        label: 'Schweiz (Zweistufige Methode)',
        originalTerm: 'Kindesunterhalt (Bar- & Betreuungsunterhalt)',
        note: 'Unverbindliche CH-Skizze (BGE 147 III 265, Familienzulagen, Manko-Schutz).',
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
            label: 'BSV: Familienzulagen',
            url: 'https://www.bsv.admin.ch/bsv/de/home/sozialversicherungen/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / Prozentmethode)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Unverbindliche LI-Skizze (§ 140 ABGB FL, Prozentmethode, Luxusgrenze, AHV-IV-FAK Familienzulagen).',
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
            label: 'AHV-IV-FAK: Familienzulagen',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Luxemburg (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Unverbindliche LU-Skizze (einkommens-/bedarfsproportional, keine starre Tabelle, CAE Allocation familiale).',
        officialLinks: [
          {
            label: 'Legilux: Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu: Unterhalt',
            url: 'https://guichet.public.lu/de/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE: Allocation familiale',
            url: 'https://cae.public.lu/de/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'Belgien (Code civil BE / Methode Renard)',
        originalTerm: 'Unterhaltsbeitrag / Contribution alimentaire (Art. 203 CC)',
        note: 'Unverbindliche BE-Skizze (einkommensproportional nach Methode Renard, Kindergeld Ostbelgien DG bei BE-WLG/BE-DG).',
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
            label: 'Famiwal: Familienzulagen',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italien (Codice Civile / Südtirol IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Unverbindliche IT-Skizze (keine starre Tabelle, Assegno Unico INPS & lokales Südtiroler Landeskindergeld bei IT-BZ).',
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
        label: 'Frankreich (Code civil FR / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Unverbindliche FR-Skizze (Table de référence Ministère de la Justice, RSA socle, CAF ab 2 Kindern).',
        officialLinks: [
          { label: 'Légifrance: Code civil', url: 'https://www.legifrance.gouv.fr/' },
          {
            label: 'service-public.fr: Pension alimentaire',
            url: 'https://www.service-public.fr/particuliers/vosdroits/F991',
          },
          { label: 'CAF: Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Niederlande (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Unverbindliche NL-Skizze (Tremanormen: behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl: BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl: Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB: Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Irland (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Unverbindliche IE-Skizze (keine gesetzliche Tabelle, bedarfs-/leistungsfähigkeitsproportional, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          {
            label: 'Citizens Information: Maintenance',
            url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/',
          },
          { label: 'gov.ie: Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malta (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Unverbindliche MT-Skizze (keine gesetzliche Tabelle, proportional, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'Vereinigtes Königreich (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Unverbindliche UK-Skizze (CMS Basic / Basic Plus / Flat-Rate, £156.000/Jahr-Deckel, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK: Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK: Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'USA (Income Shares / Bundesstaatenrecht)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Unverbindliche US-Skizze (Bundesstaatenrecht! Standard: Income Shares; lokal US-TX/NY/CA/FL/IL/WA; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF: Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov: Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Kanada (Federal Child Support Guidelines)',
        originalTerm: 'Child Support Guidelines (CA)',
        note: 'Unverbindliche CA-Skizze (Federal Guidelines ab CAD 14.400/Jahr, s. 9 Set-off ab 40 % Betreuung, s. 7 Zusatzkosten, CRA CCB).',
        officialLinks: [
          { label: 'Justice Laws: Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca: Child support', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'CRA: Canada Child Benefit', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australien (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Unverbindliche AU-Skizze (8-Step Formula, Self-Support-Betrag, Care-%→Cost-%-Kurve, FTB Part A Basisrate).',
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
      PL: { label: 'Polen (KRO Art. 133–135)', originalTerm: 'Kodeks rodzinny i opiekuńczy (PL)', note: 'Unverbindliche PL-Orientierung (Rodzina 800+ nicht abziehbar).', officialLinks: [{ label: 'ISAP Sejm', url: 'https://isap.sejm.gov.pl/' }, { label: 'Gov.pl', url: 'https://www.gov.pl/' }] },
      CZ: { label: 'Tschechien (MSp-Tabelle)', originalTerm: 'Doporučující tabulka MSp (CZ)', note: 'Unverbindliche CZ-Orientierungstabelle nach Alter & Kinderzahl.', officialLinks: [{ label: 'MSp výživné', url: 'https://vyzivne.justice.cz/' }, { label: 'Zákony', url: 'https://www.zakonyprolidi.cz/' }] },
      SK: { label: 'Slowakei (Zákon o rodine)', originalTerm: 'Zákon o rodine (SK)', note: 'Unverbindliche SK-Orientierung (Mindestunterhalt an Existenzminimum gekoppelt).', officialLinks: [{ label: 'Slov-Lex', url: 'https://www.slov-lex.sk/' }, { label: 'MPSVR SR', url: 'https://www.employment.gov.sk/' }] },
      HU: { label: 'Ungarn (Ptk. 4:218 §)', originalTerm: 'Polgári Törvénykönyv (HU)', note: 'Unverbindliche HU-Orientierung (15–25 %, gesetzliche 50-%-Deckelung).', officialLinks: [{ label: 'NJT', url: 'https://njt.hu/' }, { label: 'Kormány.hu', url: 'https://kormany.hu/' }] },
      PT: { label: 'Portugal (Código Civil)', originalTerm: 'Código Civil Art. 2003 (PT)', note: 'Unverbindliche PT-Orientierung (Abono de Família indikativ).', officialLinks: [{ label: 'DRE', url: 'https://diariodarepublica.pt/' }, { label: 'Seg. Social', url: 'https://www.seg-social.pt/' }] },
      GR: { label: 'Griechenland (Αστικός Κώδικας)', originalTerm: 'ΑΚ 1485–1504 (GR)', note: 'Unverbindliche GR-Orientierung (Beihilfe A21 indikativ).', officialLinks: [{ label: 'Gov.gr', url: 'https://www.gov.gr/' }, { label: 'e-EFKA', url: 'https://www.efka.gov.gr/' }] },
      CY: { label: 'Zypern (N. 216/1990)', originalTerm: 'N. 216/1990 (CY)', note: 'Unverbindliche CY-Orientierung (Επίδομα Τέκνου indikativ).', officialLinks: [{ label: 'CyLaw', url: 'https://www.cylaw.org/' }, { label: 'Gov.cy', url: 'https://www.gov.cy/' }] },
      RO: { label: 'Rumänien (Codul Civil Art. 529)', originalTerm: 'Codul Civil Art. 529 (RO)', note: 'Unverbindliche RO-Orientierung (Deckel 1/4, 1/3, 1/2; Alocație nicht abziehbar).', officialLinks: [{ label: 'Legislație', url: 'https://legislatie.just.ro/' }, { label: 'MMSS', url: 'https://mmuncii.ro/' }] },
      BG: { label: 'Bulgarien (Family Code чл. 142)', originalTerm: 'Семеен кодекс чл. 142 (BG)', note: 'Unverbindliche BG-Orientierung (Mindestunterhalt 25 % Mindestlohn, EUR ab 2026).', officialLinks: [{ label: 'Lex.bg', url: 'https://lex.bg/' }, { label: 'MLSP', url: 'https://www.mlsp.government.bg/' }] },
      EE: { label: 'Estland (§ 101 Perekonnaseadus)', originalTerm: 'Perekonnaseadus § 101 (EE)', note: 'Unverbindliche EE-Gesetzesformel (Basis + 3 % Ø-Lohn − ½ Lapsetoetus).', officialLinks: [{ label: 'Riigi Teataja', url: 'https://www.riigiteataja.ee/' }, { label: 'Sotsiaalkindlustusamet', url: 'https://sotsiaalkindlustusamet.ee/' }] },
      LV: { label: 'Lettland (Civillikums 179. p.)', originalTerm: 'Civillikums 179. pants (LV)', note: 'Unverbindliche LV-Orientierung (25 % / 30 % Mindestlohn).', officialLinks: [{ label: 'Likumi.lv', url: 'https://likumi.lv/' }, { label: 'UGF', url: 'https://www.ugf.gov.lv/' }] },
      LT: { label: 'Litauen (Civilinis kodeksas 3.192)', originalTerm: 'Civilinis kodeksas 3.192 str. (LT)', note: 'Unverbindliche LT-Orientierung (½ MMA-Richtwert, Vaiko pinigai).', officialLinks: [{ label: 'e-TAR', url: 'https://www.e-tar.lt/' }, { label: 'Sodra', url: 'https://www.sodra.lt/' }] },
    },
  },
  en: {
    nonBindingDisclaimer:
      'Scenario draft (non-binding) — not legal advice, not an official or court calculation.',
    modelScopeNote:
      'The generic_v1 model is strictly for testing proportions and UI/UX; deviations from income disparities, in-kind maintenance, public transfers, or national law are not modeled in generic_v1.',
    legalScopeNote:
      'ShareSketch does not provide legal or tax advice (RDG DE / RAO AT / BGFA CH). All values, notes, and links are non-binding references without warranty.',
    privacyTitle: 'Privacy & Technical Boundaries (GDPR / Swiss revDSG)',
    privacyClientOnly:
      'All calculations and drafts stay locally in your browser (IndexedDB / memory). No cookies, no tracking, no analytics, no external runtime scripts.',
    privacyHostingNote:
      'When loading static assets via GitHub Pages, the hosting provider processes standard technical access logs (e.g., IP address, timestamp). Referrer policy is set to no-referrer.',
    privacyFragmentCaveat:
      'Share links use the URL fragment (#s=...), which browsers do not transmit to the server. However, shared links remain in browser history, messengers, emails, and screenshots and cannot be revoked.',
    privacyBirthDateNote:
      'For maximum data minimization, use an age bracket or birth year only (YYYY). Month/day (YYYY-MM / YYYY-MM-DD) are included in shared links.',
    privacyLlmRedaction:
      'ShareSketch never uploads documents. If you use the prompt templates with an external AI service, redact real names, addresses, tax/social IDs, and IBANs before uploading.',
    privacyFxNote:
      'Optional exchange-rate fetch: Only after explicitly clicking "Load ECB daily rate" does your browser fetch the public ECB reference rate from api.frankfurter.dev (IP address transmitted without referrer; zero income or scenario data sent). Without clicking, no external request is made.',
    jurisdictions: {
      generic: {
        label: 'Generic model',
        originalTerm: 'generic_v1',
        note: 'Neutral proportional model with no national legal rules.',
        officialLinks: [],
      },
      AT: {
        label: 'Austria (ABGB / percentage method)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Non-binding AT sketch (percentage method, Regelbedarf, Luxusgrenze, no family-allowance deduction).',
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
            label: 'oesterreich.gv.at: Child support',
            url: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html',
          },
        ],
      },
      DE: {
        label: 'Germany (Düsseldorf Table)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Non-binding DE sketch (Düsseldorf Table, Kindergeld, Selbstbehalt / Mangelfall).',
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
        label: 'Switzerland (two-stage method)',
        originalTerm: 'Kindesunterhalt (Bar- & Betreuungsunterhalt)',
        note: 'Non-binding CH sketch (BGE 147 III 265, family allowances, Manko protection).',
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
            label: 'FSIO: Family allowances',
            url: 'https://www.bsv.admin.ch/bsv/de/home/sozialversicherungen/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / percentage method)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Non-binding LI sketch (§ 140 ABGB FL, percentage method, Luxusgrenze, AHV-IV-FAK family allowances).',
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
            label: 'AHV-IV-FAK: Family allowances',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Luxembourg (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Non-binding LU sketch (needs-and-resources proportionality, no statutory table, CAE family allowance).',
        officialLinks: [
          {
            label: 'Legilux: Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu: Maintenance',
            url: 'https://guichet.public.lu/en/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE: Allocation familiale',
            url: 'https://cae.public.lu/en/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'Belgium (Code civil BE / Methode Renard)',
        originalTerm: 'Contribution alimentaire (Art. 203 CC)',
        note: 'Non-binding BE sketch (proportional Renard orientation, local Ostbelgien DG allowance for BE-WLG/BE-DG).',
        officialLinks: [
          {
            label: 'eJustice: Code civil (Art. 203)',
            url: 'https://www.ejustice.just.fgov.be/',
          },
          {
            label: 'Ostbelgien: Family allowance (DG)',
            url: 'https://ostbelgienfamilie.be/',
          },
          {
            label: 'Famiwal: Family allowances',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italy (Codice Civile / South Tyrol IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Non-binding IT sketch (no statutory table, INPS Assegno Unico & local South Tyrol Landeskindergeld for IT-BZ).',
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
            label: 'South Tyrol: Landeskindergeld',
            url: 'https://familia.provincia.bz.it/',
          },
        ],
      },
      FR: {
        label: 'France (Code civil FR / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Non-binding FR sketch (Ministère de la Justice reference table, RSA socle floor, CAF from 2 children).',
        officialLinks: [
          { label: 'Légifrance: Code civil', url: 'https://www.legifrance.gouv.fr/' },
          {
            label: 'service-public.fr: Pension alimentaire',
            url: 'https://www.service-public.fr/particuliers/vosdroits/F991',
          },
          { label: 'CAF: Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Netherlands (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Non-binding NL sketch (Tremanormen: behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl: BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl: Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB: Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Ireland (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Non-binding IE sketch (no statutory table, proportional needs/resources, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          {
            label: 'Citizens Information: Maintenance',
            url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/',
          },
          { label: 'gov.ie: Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malta (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Non-binding MT sketch (no statutory table, proportional, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'United Kingdom (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Non-binding UK sketch (CMS Basic / Basic Plus / Flat-rate, £156,000/yr cap, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK: Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK: Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'United States (Income Shares / State law)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Non-binding US sketch (state-law governed! Default Income Shares; local US-TX/NY/CA/FL/IL/WA; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF: Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov: Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Canada (Federal Child Support Guidelines)',
        originalTerm: 'Child Support Guidelines (CA)',
        note: 'Non-binding CA sketch (Federal Guidelines above CAD 14,400/yr, s. 9 set-off at ≥40% care, s. 7 expenses, CRA CCB).',
        officialLinks: [
          { label: 'Justice Laws: Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca: Child support', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'CRA: Canada Child Benefit', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australia (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Non-binding AU sketch (8-step formula, self-support amount, care-% to cost-% curve, FTB Part A base rate).',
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
      PL: { label: 'Poland (KRO Art. 133–135)', originalTerm: 'Kodeks rodzinny i opiekuńczy (PL)', note: 'Non-binding PL orientation (Rodzina 800+ is non-deductible).', officialLinks: [{ label: 'ISAP Sejm', url: 'https://isap.sejm.gov.pl/' }, { label: 'Gov.pl', url: 'https://www.gov.pl/' }] },
      CZ: { label: 'Czechia (MSp Guidelines)', originalTerm: 'Doporučující tabulka MSp (CZ)', note: 'Non-binding CZ guideline table by age tier and child count.', officialLinks: [{ label: 'MSp výživné', url: 'https://vyzivne.justice.cz/' }, { label: 'Zákony', url: 'https://www.zakonyprolidi.cz/' }] },
      SK: { label: 'Slovakia (Zákon o rodine)', originalTerm: 'Zákon o rodine (SK)', note: 'Non-binding SK orientation (statutory minimum tied to subsistence minimum).', officialLinks: [{ label: 'Slov-Lex', url: 'https://www.slov-lex.sk/' }, { label: 'MPSVR SR', url: 'https://www.employment.gov.sk/' }] },
      HU: { label: 'Hungary (Ptk. 4:218 §)', originalTerm: 'Polgári Törvénykönyv (HU)', note: 'Non-binding HU orientation (15–25% guideline, 50% statutory cap).', officialLinks: [{ label: 'NJT', url: 'https://njt.hu/' }, { label: 'Kormány.hu', url: 'https://kormany.hu/' }] },
      PT: { label: 'Portugal (Código Civil)', originalTerm: 'Código Civil Art. 2003 (PT)', note: 'Non-binding PT orientation (Abono de Família indicative).', officialLinks: [{ label: 'DRE', url: 'https://diariodarepublica.pt/' }, { label: 'Seg. Social', url: 'https://www.seg-social.pt/' }] },
      GR: { label: 'Greece (Civil Code)', originalTerm: 'ΑΚ 1485–1504 (GR)', note: 'Non-binding GR orientation (A21 allowance indicative).', officialLinks: [{ label: 'Gov.gr', url: 'https://www.gov.gr/' }, { label: 'e-EFKA', url: 'https://www.efka.gov.gr/' }] },
      CY: { label: 'Cyprus (N. 216/1990)', originalTerm: 'N. 216/1990 (CY)', note: 'Non-binding CY orientation (Child Benefit indicative).', officialLinks: [{ label: 'CyLaw', url: 'https://www.cylaw.org/' }, { label: 'Gov.cy', url: 'https://www.gov.cy/' }] },
      RO: { label: 'Romania (Codul Civil Art. 529)', originalTerm: 'Codul Civil Art. 529 (RO)', note: 'Non-binding RO orientation (1/4, 1/3, 1/2 caps; Alocație non-deductible).', officialLinks: [{ label: 'Legislație', url: 'https://legislatie.just.ro/' }, { label: 'MMSS', url: 'https://mmuncii.ro/' }] },
      BG: { label: 'Bulgaria (Family Code Art. 142)', originalTerm: 'Семеен кодекс чл. 142 (BG)', note: 'Non-binding BG orientation (25% min-wage floor, EUR from 2026).', officialLinks: [{ label: 'Lex.bg', url: 'https://lex.bg/' }, { label: 'MLSP', url: 'https://www.mlsp.government.bg/' }] },
      EE: { label: 'Estonia (§ 101 Family Law Act)', originalTerm: 'Perekonnaseadus § 101 (EE)', note: 'Non-binding EE statutory formula (base + 3% avg wage − ½ Lapsetoetus).', officialLinks: [{ label: 'Riigi Teataja', url: 'https://www.riigiteataja.ee/' }, { label: 'Social Insurance Board', url: 'https://sotsiaalkindlustusamet.ee/' }] },
      LV: { label: 'Latvia (Civil Law § 179)', originalTerm: 'Civillikums 179. pants (LV)', note: 'Non-binding LV statutory floor orientation (25% / 30% min wage).', officialLinks: [{ label: 'Likumi.lv', url: 'https://likumi.lv/' }, { label: 'UGF', url: 'https://www.ugf.gov.lv/' }] },
      LT: { label: 'Lithuania (Civil Code 3.192)', originalTerm: 'Civilinis kodeksas 3.192 str. (LT)', note: 'Non-binding LT orientation (½ MMA benchmark, Vaiko pinigai).', officialLinks: [{ label: 'e-TAR', url: 'https://www.e-tar.lt/' }, { label: 'Sodra', url: 'https://www.sodra.lt/' }] },
    },
  },
};

export function resolveJurisdictionKey(isoCountry: string | undefined): JurisdictionKey {
  if (!isoCountry) return 'generic';
  const upper = isoCountry.trim().toUpperCase();
  if (
    upper === 'AT' ||
    upper === 'DE' ||
    upper === 'CH' ||
    upper === 'LI' ||
    upper === 'LU' ||
    upper === 'BE' ||
    upper === 'IT' ||
    upper === 'FR' ||
    upper === 'NL' ||
    upper === 'IE' ||
    upper === 'MT' ||
    upper === 'GB' ||
    upper === 'US' ||
    upper === 'CA' ||
    upper === 'AU' ||
    upper === 'ES' ||
    upper === 'NZ' ||
    upper === 'DK' ||
    upper === 'SE' ||
    upper === 'NO' ||
    upper === 'FI' ||
    upper === 'IS' ||
    upper === 'HR' ||
    upper === 'BA' ||
    upper === 'RS' ||
    upper === 'ME' ||
    upper === 'SI' ||
    upper === 'PL' ||
    upper === 'CZ' ||
    upper === 'SK' ||
    upper === 'HU' ||
    upper === 'PT' ||
    upper === 'GR' ||
    upper === 'CY' ||
    upper === 'RO' ||
    upper === 'BG' ||
    upper === 'EE' ||
    upper === 'LV' ||
    upper === 'LT'
  ) {
    return upper;
  }
  return 'generic';
}

export function getJurisdictionNotice(
  legal: LegalCatalog,
  key: JurisdictionKey,
): JurisdictionNotice {
  return (
    legal.jurisdictions[key] ??
    LEGAL_CORE.en.jurisdictions[key] ??
    legal.jurisdictions.generic
  );
}

