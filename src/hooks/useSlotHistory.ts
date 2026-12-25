import type { CountryPeriod } from '../domain/types';
import type { V2ScenarioPayload } from '../domain/v2Types';

export const MAX_HISTORY_ENTRIES = 50;
export const COALESCE_WINDOW_MS = 600;

export interface DraftSnapshot {
  payload: V2ScenarioPayload;
  countryPeriods: CountryPeriod[];
  localRegion: string;
  localLabel: string;
}

export interface SlotHistoryStack {
  past: DraftSnapshot[];
  present: DraftSnapshot;
  future: DraftSnapshot[];
  lastCoalesceKey: string | null;
  lastTimestamp: number;
}

export type SlotHistoryMap = Readonly<Record<string, SlotHistoryStack>>;

function cloneSnapshot(snapshot: DraftSnapshot): DraftSnapshot {
  return structuredClone(snapshot);
}

export function createHistoryMap(): SlotHistoryMap {
  return {};
}

export function initSlotHistory(
  map: SlotHistoryMap,
  slotId: string,
  snapshot: DraftSnapshot,
  timestamp = Date.now(),
): SlotHistoryMap {
  return {
    ...map,
    [slotId]: {
      past: [],
      present: cloneSnapshot(snapshot),
      future: [],
      lastCoalesceKey: null,
      lastTimestamp: timestamp,
    },
  };
}

/**
 * Records a new draft snapshot for a slot.
 * Rapid edits with the same `coalesceKey` within `COALESCE_WINDOW_MS` replace `present`
 * without bloating `past` (still keeping the pre-edit snapshot at the top of `past`).
 */
export function recordSlotChange(
  map: SlotHistoryMap,
  slotId: string,
  nextSnapshot: DraftSnapshot,
  options: { coalesceKey?: string; timestamp?: number; maxEntries?: number } = {},
): SlotHistoryMap {
  const { coalesceKey, timestamp = Date.now(), maxEntries = MAX_HISTORY_ENTRIES } = options;
  const existing = map[slotId];
  if (!existing) {
    return initSlotHistory(map, slotId, nextSnapshot, timestamp);
  }

  const canCoalesce =
    coalesceKey !== undefined &&
    existing.lastCoalesceKey === coalesceKey &&
    timestamp - existing.lastTimestamp <= COALESCE_WINDOW_MS &&
    existing.past.length > 0;

  if (canCoalesce) {
    return {
      ...map,
      [slotId]: {
        past: existing.past,
        present: cloneSnapshot(nextSnapshot),
        future: [],
        lastCoalesceKey: coalesceKey,
        lastTimestamp: timestamp,
      },
    };
  }

  const nextPast = [...existing.past, cloneSnapshot(existing.present)];
  const trimmedPast =
    nextPast.length > maxEntries ? nextPast.slice(nextPast.length - maxEntries) : nextPast;

  return {
    ...map,
    [slotId]: {
      past: trimmedPast,
      present: cloneSnapshot(nextSnapshot),
      future: [],
      lastCoalesceKey: coalesceKey ?? null,
      lastTimestamp: timestamp,
    },
  };
}

export function undoSlotHistory(
  map: SlotHistoryMap,
  slotId: string,
): { map: SlotHistoryMap; snapshot: DraftSnapshot | null } {
  const stack = map[slotId];
  if (!stack || stack.past.length === 0) {
    return { map, snapshot: null };
  }

  const previous = stack.past[stack.past.length - 1];
  const nextPast = stack.past.slice(0, -1);
  const nextFuture = [cloneSnapshot(stack.present), ...stack.future];

  return {
    map: {
      ...map,
      [slotId]: {
        past: nextPast,
        present: cloneSnapshot(previous),
        future: nextFuture,
        lastCoalesceKey: null,
        lastTimestamp: 0,
      },
    },
    snapshot: cloneSnapshot(previous),
  };
}

export function redoSlotHistory(
  map: SlotHistoryMap,
  slotId: string,
): { map: SlotHistoryMap; snapshot: DraftSnapshot | null } {
  const stack = map[slotId];
  if (!stack || stack.future.length === 0) {
    return { map, snapshot: null };
  }

  const nextPresent = stack.future[0];
  const nextFuture = stack.future.slice(1);
  const nextPast = [...stack.past, cloneSnapshot(stack.present)];

  return {
    map: {
      ...map,
      [slotId]: {
        past: nextPast,
        present: cloneSnapshot(nextPresent),
        future: nextFuture,
        lastCoalesceKey: null,
        lastTimestamp: 0,
      },
    },
    snapshot: cloneSnapshot(nextPresent),
  };
}

export function removeSlotHistory(map: SlotHistoryMap, slotId: string): SlotHistoryMap {
  if (!(slotId in map)) return map;
  const next = { ...map };
  delete next[slotId];
  return next;
}

export function canUndoSlot(map: SlotHistoryMap, slotId: string): boolean {
  return (map[slotId]?.past.length ?? 0) > 0;
}

export function canRedoSlot(map: SlotHistoryMap, slotId: string): boolean {
  return (map[slotId]?.future.length ?? 0) > 0;
}
