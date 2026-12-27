import type { Locale } from './locale';

export interface DeclutterLabels {
  legalNotesDetailsTitle: string;
  advancedShareDetailsTitle: string;
  singleParentObligationNotice: string;
  singleParentObligationShort: string;
}

const DECLUTTER_LABELS: Readonly<Record<Locale, DeclutterLabels>> = {
  de: {
    legalNotesDetailsTitle: 'Weitere rechtliche Hinweise',
    advancedShareDetailsTitle: 'JSON, KI-Vorlagen & lokales Backup',
    singleParentObligationNotice:
      'Nur {parent} zugeordnet — zählt als weitere Unterhaltspflicht (kein eigener Ausgleich berechnet).',
    singleParentObligationShort: 'Nur Unterhaltspflicht',
  },
  en: {
    legalNotesDetailsTitle: 'Additional legal notes',
    advancedShareDetailsTitle: 'JSON, AI prompts & local backup',
    singleParentObligationNotice:
      'Assigned to {parent} only — counts as an additional child obligation (no separate transfer calculated).',
    singleParentObligationShort: 'Obligation only',
  },
  fr: {
    legalNotesDetailsTitle: 'Autres mentions légales',
    advancedShareDetailsTitle: 'JSON, invites IA et sauvegarde locale',
    singleParentObligationNotice:
      'Rattaché uniquement à {parent} — compte comme charge d’entretien supplémentaire (aucun versement propre calculé).',
    singleParentObligationShort: 'Charge seule',
  },
  it: {
    legalNotesDetailsTitle: 'Ulteriori note legali',
    advancedShareDetailsTitle: 'JSON, prompt IA e backup locale',
    singleParentObligationNotice:
      'Assegnato solo a {parent} — conta come ulteriore obbligo di mantenimento (nessun conguaglio separato).',
    singleParentObligationShort: 'Solo obbligo',
  },
  nl: {
    legalNotesDetailsTitle: 'Overige juridische opmerkingen',
    advancedShareDetailsTitle: 'JSON, AI-prompts en lokale back-up',
    singleParentObligationNotice:
      'Alleen aan {parent} gekoppeld — telt mee als extra onderhoudsplicht (geen aparte betaling berekend).',
    singleParentObligationShort: 'Alleen onderhoudsplicht',
  },
  lb: {
    legalNotesDetailsTitle: 'Weider rechtlech Hiweiser',
    advancedShareDetailsTitle: 'JSON, KI-Virlagen & lokale Backup',
    singleParentObligationNotice:
      'Nëmmen {parent} zougewisen — zielt als weider Ënnerhaltspflicht (keen eegenen Ausgläich gerechent).',
    singleParentObligationShort: 'Nëmmen Ënnerhaltspflicht',
  },
  rm: {
    legalNotesDetailsTitle: 'Ulteriuras remartgas giuridicas',
    advancedShareDetailsTitle: 'JSON, prompts IA & backup local',
    singleParentObligationNotice:
      'Attribuì sulettamain a {parent} — quenta sco ulteriura obligaziun da mantegniment (nagina cumpensaziun separada).',
    singleParentObligationShort: 'Sulet obligaziun',
  },
  es: {
    legalNotesDetailsTitle: 'Otras notas legales',
    advancedShareDetailsTitle: 'JSON, plantillas IA y copia local',
    singleParentObligationNotice:
      'Asignado solo a {parent}: cuenta como obligación adicional de alimentos (no se calcula transferencia propia).',
    singleParentObligationShort: 'Solo obligación',
  },
  da: {
    legalNotesDetailsTitle: 'Yderligere juridiske bemærkninger',
    advancedShareDetailsTitle: 'JSON, AI-prompter og lokal backup',
    singleParentObligationNotice:
      'Kun tilknyttet {parent} — tæller som ekstra forsørgerpligt (ingen særskilt betaling beregnet).',
    singleParentObligationShort: 'Kun forsørgerpligt',
  },
  sv: {
    legalNotesDetailsTitle: 'Övriga juridiska anmärkningar',
    advancedShareDetailsTitle: 'JSON, AI-prompter och lokal säkerhetskopia',
    singleParentObligationNotice:
      'Endast kopplat till {parent} — räknas som ytterligare underhållsskyldighet (ingen separat överföring beräknas).',
    singleParentObligationShort: 'Endast underhållsplikt',
  },
  nb: {
    legalNotesDetailsTitle: 'Øvrige juridiske merknader',
    advancedShareDetailsTitle: 'JSON, AI-ledetekster og lokal sikkerhetskopi',
    singleParentObligationNotice:
      'Bare knyttet til {parent} — teller som ekstra forsørgelsesplikt (ingen egen overføring beregnes).',
    singleParentObligationShort: 'Kun forsørgelsesplikt',
  },
  fi: {
    legalNotesDetailsTitle: 'Muut oikeudelliset huomautukset',
    advancedShareDetailsTitle: 'JSON, tekoälykehotteet ja paikallinen varmuuskopio',
    singleParentObligationNotice:
      'Liitetty vain {parent}:lle — lasketaan lisäelatusvelvollisuudeksi (erillistä siirtoa ei lasketa).',
    singleParentObligationShort: 'Vain elatusvelvollisuus',
  },
  is: {
    legalNotesDetailsTitle: 'Aðrar lagalegar athugasemdir',
    advancedShareDetailsTitle: 'JSON, gervigreindarsniðmát og staðbundið afrit',
    singleParentObligationNotice:
      'Aðeins tengt {parent} — telst sem viðbótarframfærsluskylda (engin sérstök millifærsla reiknuð).',
    singleParentObligationShort: 'Aðeins framfærsluskylda',
  },
  hr: {
    legalNotesDetailsTitle: 'Ostale pravne napomene',
    advancedShareDetailsTitle: 'JSON, AI predlošci i lokalna sigurnosna kopija',
    singleParentObligationNotice:
      'Povezano samo s {parent} — računa se kao dodatna obveza uzdržavanja (bez zasebne isplate).',
    singleParentObligationShort: 'Samo obveza',
  },
  bs: {
    legalNotesDetailsTitle: 'Ostale pravne napomene',
    advancedShareDetailsTitle: 'JSON, AI šabloni i lokalna sigurnosna kopija',
    singleParentObligationNotice:
      'Povezano samo s {parent} — računa se kao dodatna obaveza izdržavanja (bez zasebne uplate).',
    singleParentObligationShort: 'Samo obaveza',
  },
  sr: {
    legalNotesDetailsTitle: 'Остале правне напомене',
    advancedShareDetailsTitle: 'JSON, AI шаблони и локална резервна копија',
    singleParentObligationNotice:
      'Повезано само са {parent} — рачуна се као додатна обавеза издржавања (без засебне уплате).',
    singleParentObligationShort: 'Само обавеза',
  },
  sl: {
    legalNotesDetailsTitle: 'Druga pravna obvestila',
    advancedShareDetailsTitle: 'JSON, predloge UI in lokalna varnostna kopija',
    singleParentObligationNotice:
      'Povezano samo z {parent} — šteje kot dodatna preživninska obveznost (brez ločenega nakazila).',
    singleParentObligationShort: 'Samo obveznost',
  },
  pl: {
    legalNotesDetailsTitle: 'Dodatkowe uwagi prawne',
    advancedShareDetailsTitle: 'JSON, prompty AI i lokalna kopia zapasowa',
    singleParentObligationNotice:
      'Przypisane tylko do {parent} — liczy się jako dodatkowy obowiązek alimentacyjny (bez osobnego przelewu).',
    singleParentObligationShort: 'Tylko obowiązek',
  },
  cs: {
    legalNotesDetailsTitle: 'Další právní poznámky',
    advancedShareDetailsTitle: 'JSON, AI šablony a lokální záloha',
    singleParentObligationNotice:
      'Přiřazeno pouze k {parent} — počítá se jako další vyživovací povinnost (bez samostatného převodu).',
    singleParentObligationShort: 'Pouze povinnost',
  },
  sk: {
    legalNotesDetailsTitle: 'Ďalšie právne poznámky',
    advancedShareDetailsTitle: 'JSON, AI šablóny a lokálna záloha',
    singleParentObligationNotice:
      'Priradené iba k {parent} — počíta sa ako ďalšia vyživovacia povinnosť (bez samostatného prevodu).',
    singleParentObligationShort: 'Iba povinnost',
  },
  hu: {
    legalNotesDetailsTitle: 'További jogi megjegyzések',
    advancedShareDetailsTitle: 'JSON, AI-sablonok és helyi biztonsági mentés',
    singleParentObligationNotice:
      'Csak {parent} félhez rendelve — további tartási kötelezettségként számít (külön utalás nélkül).',
    singleParentObligationShort: 'Csak kötelezettség',
  },
  ro: {
    legalNotesDetailsTitle: 'Alte mențiuni juridice',
    advancedShareDetailsTitle: 'JSON, prompturi AI și backup local',
    singleParentObligationNotice:
      'Atribuit doar către {parent} — contează ca obligație suplimentară de întreținere (fără transfer separat).',
    singleParentObligationShort: 'Doar obligație',
  },
  bg: {
    legalNotesDetailsTitle: 'Допълнителни правни бележки',
    advancedShareDetailsTitle: 'JSON, AI шаблони и локално архивно копие',
    singleParentObligationNotice:
      'Свързано само с {parent} — отчита се като допълнително задължение за издръжка (без отделен превод).',
    singleParentObligationShort: 'Само задължение',
  },
  pt: {
    legalNotesDetailsTitle: 'Outras notas legais',
    advancedShareDetailsTitle: 'JSON, prompts de IA e cópia local',
    singleParentObligationNotice:
      'Associado apenas a {parent} — conta como obrigação adicional de alimentos (sem transferência própria).',
    singleParentObligationShort: 'Apenas obrigação',
  },
  el: {
    legalNotesDetailsTitle: 'Επιπλέον νομικές σημειώσεις',
    advancedShareDetailsTitle: 'JSON, προτροπές AI και τοπικό αντίγραφο',
    singleParentObligationNotice:
      'Ανατίθεται μόνο σε {parent} — προσμετράται ως επιπλέον υποχρέωση διατροφής (χωρίς ξεχωριστή πληρωμή).',
    singleParentObligationShort: 'Μόνο υποχρέωση',
  },
  et: {
    legalNotesDetailsTitle: 'Muud õiguslikud märkused',
    advancedShareDetailsTitle: 'JSON, AI-viibad ja kohalik varukoopia',
    singleParentObligationNotice:
      'Seotud ainult {parent}-ga — arvestatakse täiendava ülalpidamiskohustusena (eraldi ülekannet ei arvutata).',
    singleParentObligationShort: 'Ainult kohustus',
  },
  lv: {
    legalNotesDetailsTitle: 'Citas juridiskās piezīmes',
    advancedShareDetailsTitle: 'JSON, MI veidnes un lokālā dublējumkopija',
    singleParentObligationNotice:
      'Piesaistīts tikai {parent} — tiek ieskaitīts kā papildu uzturlīdzekļu pienākums (atsevišķs pārskaitījums netiek rēķināts).',
    singleParentObligationShort: 'Tikai pienākums',
  },
  lt: {
    legalNotesDetailsTitle: 'Kitos teisinės pastabos',
    advancedShareDetailsTitle: 'JSON, DI šablonai ir vietinė atsarginė kopija',
    singleParentObligationNotice:
      'Priskirta tik {parent} — skaičiuojama kaip papildoma išlaikymo pareiga (atskiras pervedimas neskaičiuojamas).',
    singleParentObligationShort: 'Tik pareiga',
  },
};

export function getDeclutterLabels(locale: Locale): DeclutterLabels {
  return DECLUTTER_LABELS[locale] ?? DECLUTTER_LABELS.en;
}
