import type { Locale } from './locale';

const IMPRINT_LABELS: Readonly<Partial<Record<Locale, string>>> = {
  de: 'Impressum',
  en: 'Imprint',
  fr: 'Mentions légales',
  it: 'Note legali',
  nl: 'Colofon',
  lb: 'Impressum',
  rm: 'Impressum',
  es: 'Aviso legal',
  da: 'Kolofon',
  sv: 'Impressum',
  nb: 'Kolofon',
  fi: 'Julkaisutiedot',
  is: 'Útgáfuupplýsingar',
  hr: 'Impresum',
  bs: 'Impresum',
  sr: 'Impresum',
  sl: 'Kolofon',
  pl: 'Nota prawna',
  cs: 'Tiráž / Impressum',
  sk: 'Tiráž / Impressum',
  hu: 'Impresszum',
  ro: 'Informații legale',
  bg: 'Правна информация',
  pt: 'Aviso legal',
  el: 'Νομικές πληροφορίες',
  et: 'Avaldaja',
  lv: 'Juridiskā informācija',
  lt: 'Teisinė informacija',
};

export function getImprintLinkLabel(locale: Locale): string {
  return IMPRINT_LABELS[locale] ?? 'Imprint / Impressum';
}
