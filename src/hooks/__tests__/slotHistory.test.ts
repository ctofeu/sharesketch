import { describe, expect, it } from 'vitest';
import { DEFAULT_COUNTRY } from '../../domain/types';
import { createDefaultV2Scenario } from '../../domain/v2Types';
import {
  canRedoSlot,
  canUndoSlot,
  COALESCE_WINDOW_MS,
  createHistoryMap,
  initSlotHistory,
  recordSlotChange,
  redoSlotHistory,
  removeSlotHistory,
  undoSlotHistory,
  type DraftSnapshot,
} from '../useSlotHistory';

function snap(year: number, label = ''): DraftSnapshot {
  return {
    payload: { ...createDefaultV2Scenario(), year },
    countryPeriods: [[DEFAULT_COUNTRY]],
    localRegion: '',
    localLabel: label,
  };
}

describe('slotHistory (per-slot RAM undo/redo)', () => {
  it('supports isolated undo/redo stacks per slot', () => {
    let map = createHistoryMap();
    map = initSlotHistory(map, 's1', snap(2026), 1000);
    map = initSlotHistory(map, 's2', snap(2030), 1000);

    map = recordSlotChange(map, 's1', snap(2027), { timestamp: 2000 });
    expect(canUndoSlot(map, 's1')).toBe(true);
    expect(canUndoSlot(map, 's2')).toBe(false);

    const undone = undoSlotHistory(map, 's1');
    map = undone.map;
    expect(undone.snapshot?.payload.year).toBe(2026);
    expect(canRedoSlot(map, 's1')).toBe(true);

    const redone = redoSlotHistory(map, 's1');
    map = redone.map;
    expect(redone.snapshot?.payload.year).toBe(2027);
    expect(canRedoSlot(map, 's1')).toBe(false);

    map = removeSlotHistory(map, 's2');
    expect(canUndoSlot(map, 's2')).toBe(false);
  });

  it('coalesces rapid consecutive edits with the same key within window', () => {
    let map = initSlotHistory(createHistoryMap(), 's1', snap(2026), 0);
    map = recordSlotChange(map, 's1', snap(2027), { coalesceKey: 'year', timestamp: 100 });
    map = recordSlotChange(map, 's1', snap(2028), { coalesceKey: 'year', timestamp: 300 });
    map = recordSlotChange(map, 's1', snap(2029), { coalesceKey: 'year', timestamp: 300 + COALESCE_WINDOW_MS + 50 });

    // First undo goes back to 2028 (pause started new step)
    const u1 = undoSlotHistory(map, 's1');
    map = u1.map;
    expect(u1.snapshot?.payload.year).toBe(2028);

    // Second undo goes all the way back to 2026 (2027 & 2028 coalesced!)
    const u2 = undoSlotHistory(map, 's1');
    expect(u2.snapshot?.payload.year).toBe(2026);
  });
});
