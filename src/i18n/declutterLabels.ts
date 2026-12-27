import type { Locale } from './locale';

export interface DeclutterLabels {
  legalNotesDetailsTitle: string;
  advancedShareDetailsTitle: string;
}

const DECLUTTER_LABELS: Readonly<Record<Locale, DeclutterLabels>> = {
  de: {
    legalNotesDetailsTitle: 'Weitere rechtliche Hinweise',
    advancedShareDetailsTitle: 'JSON, KI-Vorlagen & lokales Backup',
  },
  en: {
    legalNotesDetailsTitle: 'Additional legal notes',
    advancedShareDetailsTitle: 'JSON, AI prompts & local backup',
  },
  fr: {
    legalNotesDetailsTitle: 'Autres mentions légales',
    advancedShareDetailsTitle: 'JSON, invites IA et sauvegarde locale',
  },
  it: {
    legalNotesDetailsTitle: 'Ulteriori note legali',
    advancedShareDetailsTitle: 'JSON, prompt IA e backup locale',
  },
  nl: {
    legalNotesDetailsTitle: 'Overige juridische opmerkingen',
    advancedShareDetailsTitle: 'JSON, AI-prompts en lokale back-up',
  },
  lb: {
    legalNotesDetailsTitle: 'Weider rechtlech Hiweiser',
    advancedShareDetailsTitle: 'JSON, KI-Virlagen & lokale Backup',
  },
  rm: {
    legalNotesDetailsTitle: 'Ulteriuras remartgas giuridicas',
    advancedShareDetailsTitle: 'JSON, prompts IA & backup local',
  },
  es: {
    legalNotesDetailsTitle: 'Otras notas legales',
    advancedShareDetailsTitle: 'JSON, plantillas IA y copia local',
  },
  da: {
    legalNotesDetailsTitle: 'Yderligere juridiske bemærkninger',
    advancedShareDetailsTitle: 'JSON, AI-prompter og lokal backup',
  },
  sv: {
    legalNotesDetailsTitle: 'Övriga juridiska anmärkningar',
    advancedShareDetailsTitle: 'JSON, AI-prompter och lokal säkerhetskopia',
  },
  nb: {
    legalNotesDetailsTitle: 'Øvrige juridiske merknader',
    advancedShareDetailsTitle: 'JSON, AI-ledetekster og lokal sikkerhetskopi',
  },
  fi: {
    legalNotesDetailsTitle: 'Muut oikeudelliset huomautukset',
    advancedShareDetailsTitle: 'JSON, tekoälykehotteet ja paikallinen varmuuskopio',
  },
  is: {
    legalNotesDetailsTitle: 'Aðrar lagalegar athugasemdir',
    advancedShareDetailsTitle: 'JSON, gervigreindarsniðmát og staðbundið afrit',
  },
  hr: {
    legalNotesDetailsTitle: 'Ostale pravne napomene',
    advancedShareDetailsTitle: 'JSON, AI predlošci i lokalna sigurnosna kopija',
  },
  bs: {
    legalNotesDetailsTitle: 'Ostale pravne napomene',
    advancedShareDetailsTitle: 'JSON, AI šabloni i lokalna sigurnosna kopija',
  },
  sr: {
    legalNotesDetailsTitle: 'Остале правне напомене',
    advancedShareDetailsTitle: 'JSON, AI шаблони и локална резервна копија',
  },
  sl: {
    legalNotesDetailsTitle: 'Druga pravna obvestila',
    advancedShareDetailsTitle: 'JSON, predloge UI in lokalna varnostna kopija',
  },
  pl: {
    legalNotesDetailsTitle: 'Dodatkowe uwagi prawne',
    advancedShareDetailsTitle: 'JSON, prompty AI i lokalna kopia zapasowa',
  },
  cs: {
    legalNotesDetailsTitle: 'Další právní poznámky',
    advancedShareDetailsTitle: 'JSON, AI šablony a lokální záloha',
  },
  sk: {
    legalNotesDetailsTitle: 'Ďalšie právne poznámky',
    advancedShareDetailsTitle: 'JSON, AI šablóny a lokálna záloha',
  },
  hu: {
    legalNotesDetailsTitle: 'További jogi megjegyzések',
    advancedShareDetailsTitle: 'JSON, AI-sablonok és helyi biztonsági mentés',
  },
  ro: {
    legalNotesDetailsTitle: 'Alte mențiuni juridice',
    advancedShareDetailsTitle: 'JSON, prompturi AI și backup local',
  },
  bg: {
    legalNotesDetailsTitle: 'Допълнителни правни бележки',
    advancedShareDetailsTitle: 'JSON, AI шаблони и локално архивно копие',
  },
  pt: {
    legalNotesDetailsTitle: 'Outras notas legais',
    advancedShareDetailsTitle: 'JSON, prompts de IA e cópia local',
  },
  el: {
    legalNotesDetailsTitle: 'Επιπλέον νομικές σημειώσεις',
    advancedShareDetailsTitle: 'JSON, προτροπές AI και τοπικό αντίγραφο',
  },
  et: {
    legalNotesDetailsTitle: 'Muud õiguslikud märkused',
    advancedShareDetailsTitle: 'JSON, AI-viibad ja kohalik varukoopia',
  },
  lv: {
    legalNotesDetailsTitle: 'Citas juridiskās piezīmes',
    advancedShareDetailsTitle: 'JSON, MI veidnes un lokālā dublējumkopija',
  },
  lt: {
    legalNotesDetailsTitle: 'Kitos teisinės pastabos',
    advancedShareDetailsTitle: 'JSON, DI šablonai ir vietinė atsarginė kopija',
  },
};

export function getDeclutterLabels(locale: Locale): DeclutterLabels {
  return DECLUTTER_LABELS[locale] ?? DECLUTTER_LABELS.en;
}
