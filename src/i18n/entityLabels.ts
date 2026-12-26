import type { Locale } from './locale';

const PARENT_PREFIX: Readonly<Record<Locale, string>> = {
  de: 'Elternteil',
  en: 'Parent',
  fr: 'Parent',
  it: 'Genitore',
  nl: 'Ouder',
  lb: 'Elterendeel',
  rm: 'Genitur',
  es: 'Progenitor',
  da: 'Forælder',
  sv: 'Förälder',
  nb: 'Forelder',
  fi: 'Vanhempi',
  is: 'Foreldri',
  hr: 'Roditelj',
  bs: 'Roditelj',
  sr: 'Roditelj',
  sl: 'Starš',
  pl: 'Rodzic',
  cs: 'Rodič',
  sk: 'Rodič',
  hu: 'Szülő',
  ro: 'Părinte',
  bg: 'Родител',
  pt: 'Progenitor',
  el: 'Γονέας',
  et: 'Vanem',
  lv: 'Vecāks',
  lt: 'Tėvas/Motina',
};

const CHILD_PREFIX: Readonly<Record<Locale, string>> = {
  de: 'Kind',
  en: 'Child',
  fr: 'Enfant',
  it: 'Figlio',
  nl: 'Kind',
  lb: 'Kand',
  rm: 'Uffant',
  es: 'Hijo',
  da: 'Barn',
  sv: 'Barn',
  nb: 'Barn',
  fi: 'Lapsi',
  is: 'Barn',
  hr: 'Dijete',
  bs: 'Dijete',
  sr: 'Dete',
  sl: 'Otrok',
  pl: 'Dziecko',
  cs: 'Dítě',
  sk: 'Dieťa',
  hu: 'Gyermek',
  ro: 'Copil',
  bg: 'Дете',
  pt: 'Criança',
  el: 'Παιδί',
  et: 'Laps',
  lv: 'Bērns',
  lt: 'Vaikas',
};

/**
 * Natural alphabetical/numeric comparator so `child_2` sorts before `child_10`,
 * `parent_a` before `parent_b`, and `Variante 2` before `Variante 10`.
 */
export function compareNaturalId(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

export function getChildSingularWord(locale: Locale): string {
  return CHILD_PREFIX[locale];
}

/**
 * Formats a pseudonymized parent ID into a unified display label across all 7 locales.
 */
export function formatParentName(parentId: string, locale: Locale): string {
  const prefix = PARENT_PREFIX[locale];
  const match = /^parent_([a-z0-9]+)$/i.exec(parentId);
  if (match) {
    return `${prefix} ${match[1].toUpperCase()}`;
  }
  return parentId;
}

/**
 * Formats a pseudonymized child ID into a unified display label across all 7 locales.
 */
export function formatChildName(childId: string, locale: Locale): string {
  const prefix = CHILD_PREFIX[locale];
  const match = /^child_(\d+)$/i.exec(childId);
  if (match) {
    return `${prefix} ${match[1]}`;
  }
  return childId;
}

/**
 * Formats any pseudonymized party ID (`parent_*` or `child_*`) consistently.
 */
export function formatPartyName(partyId: string, locale: Locale): string {
  if (partyId.startsWith('parent_')) return formatParentName(partyId, locale);
  if (partyId.startsWith('child_')) return formatChildName(partyId, locale);
  return partyId;
}

/**
 * Formats a directed flow label using unified display names.
 */
export function formatFlowArrow(fromId: string, toId: string, locale: Locale): string {
  return `${formatPartyName(fromId, locale)} → ${formatPartyName(toId, locale)}`;
}
