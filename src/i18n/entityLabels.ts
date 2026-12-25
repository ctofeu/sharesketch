import type { Locale } from './locale';

/**
 * Natural alphabetical/numeric comparator so `child_2` sorts before `child_10`,
 * `parent_a` before `parent_b`, and `Variante 2` before `Variante 10`.
 */
export function compareNaturalId(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * Formats a pseudonymized parent ID into a unified display label:
 * - `parent_a` -> `"Elternteil A"` (de) / `"Parent A"` (en)
 * - `parent_c` -> `"Elternteil C"` (de) / `"Parent C"` (en)
 */
export function formatParentName(parentId: string, locale: Locale): string {
  const prefix = locale === 'de' ? 'Elternteil' : 'Parent';
  const match = /^parent_([a-z0-9]+)$/i.exec(parentId);
  if (match) {
    return `${prefix} ${match[1].toUpperCase()}`;
  }
  return parentId;
}

/**
 * Formats a pseudonymized child ID into a unified display label:
 * - `child_1` -> `"Kind 1"` (de) / `"Child 1"` (en)
 * - `child_2` -> `"Kind 2"` (de) / `"Child 2"` (en)
 */
export function formatChildName(childId: string, locale: Locale): string {
  const prefix = locale === 'de' ? 'Kind' : 'Child';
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
