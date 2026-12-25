import { useState } from 'react';
import { compareScenariosV2 } from '../domain/scenarioCompare';
import type { LocalScenarioRecord, V1ScenarioPayload } from '../domain/types';
import { migrateV1ToV2 } from '../domain/v2Migration';
import type { V2ScenarioPayload } from '../domain/v2Types';
import { formatCurrency, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';
import { MAX_LOCAL_SLOTS, MAX_SLOT_LABEL_LENGTH } from '../storage/scenarioStore';

interface ScenarioSlotsBarProps {
  slots: readonly LocalScenarioRecord[];
  activeSlotId: string;
  activeLabel: string;
  canUndo: boolean;
  canRedo: boolean;
  locale: Locale;
  ui: UiCatalog;
  onSelectSlot: (slotId: string) => void;
  onDuplicateSlot: () => void;
  onRenameActiveSlot: (label: string) => void;
  onDeleteSlot: (slotId: string) => void;
  onUndo: () => void;
  onRedo: () => void;
}

function asV2Payload(payload: V1ScenarioPayload | V2ScenarioPayload): V2ScenarioPayload {
  return payload.v === 1 ? migrateV1ToV2(payload) : payload;
}

function formatSignedCurrency(amount: number, locale: Locale): string {
  if (Math.abs(amount) < 1e-9) return formatCurrency(0, locale);
  return `${amount > 0 ? '+' : ''}${formatCurrency(amount, locale)}`;
}

export function ScenarioSlotsBar({
  slots,
  activeSlotId,
  activeLabel,
  canUndo,
  canRedo,
  locale,
  ui,
  onSelectSlot,
  onDuplicateSlot,
  onRenameActiveSlot,
  onDeleteSlot,
  onUndo,
  onRedo,
}: ScenarioSlotsBarProps) {
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareWithId, setCompareWithId] = useState<string>('');

  const slotLabelFor = (slot: LocalScenarioRecord, index: number): string =>
    slot.localMeta.label ?? `${ui.slotDefaultPrefix} ${index + 1}`;

  const otherSlots = slots.filter((s) => s.id !== activeSlotId);
  const resolvedCompareId = otherSlots.some((s) => s.id === compareWithId)
    ? compareWithId
    : (otherSlots[0]?.id ?? '');

  const activeSlot = slots.find((s) => s.id === activeSlotId);
  const compareSlot = otherSlots.find((s) => s.id === resolvedCompareId);

  const comparison =
    compareOpen && activeSlot && compareSlot
      ? compareScenariosV2(asV2Payload(activeSlot.payload), asV2Payload(compareSlot.payload))
      : null;

  const formatOffset = (deltaA: number): string => {
    if (Math.abs(deltaA) < 1e-9) return formatCurrency(0, locale);
    return `${deltaA > 0 ? 'A→B ' : 'B→A '}${formatCurrency(Math.abs(deltaA), locale)}`;
  };

  return (
    <section className="slots-bar" aria-label={ui.slotsTitle}>
      <div className="slots-top-row">
        <div className="slots-list" role="tablist" aria-label={ui.slotsTitle}>
          <span className="preset-label">{ui.slotsTitle}:</span>
          {slots.map((slot, idx) => (
            <div
              key={slot.id}
              className={`child-tab-pill ${slot.id === activeSlotId ? 'active' : ''}`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={slot.id === activeSlotId}
                className="child-tab-btn"
                onClick={() => onSelectSlot(slot.id)}
              >
                {slotLabelFor(slot, idx)}
              </button>
              {slots.length > 1 && (
                <button
                  type="button"
                  className="child-tab-remove"
                  aria-label={`${ui.btnDeleteSlot} ${slotLabelFor(slot, idx)}`}
                  title={ui.btnDeleteSlot}
                  onClick={() => onDeleteSlot(slot.id)}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="slots-actions">
          <button
            type="button"
            className="btn btn-sm"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label={ui.btnUndo}
            title={`${ui.btnUndo} (Ctrl+Z)`}
          >
            ↶
          </button>
          <button
            type="button"
            className="btn btn-sm"
            disabled={!canRedo}
            onClick={onRedo}
            aria-label={ui.btnRedo}
            title={`${ui.btnRedo} (Ctrl+Shift+Z)`}
          >
            ↷
          </button>
          <input
            type="text"
            className="slot-label-input"
            maxLength={MAX_SLOT_LABEL_LENGTH}
            value={activeLabel}
            placeholder={ui.slotLabelPlaceholder}
            aria-label={ui.slotLabelAria}
            onChange={(e) => onRenameActiveSlot(e.target.value)}
          />
          {slots.length < MAX_LOCAL_SLOTS && (
            <button type="button" className="btn btn-sm" onClick={onDuplicateSlot}>
              {ui.btnDuplicateSlot}
            </button>
          )}
          {otherSlots.length > 0 && (
            <button
              type="button"
              className={`btn btn-sm ${compareOpen ? 'btn-primary' : ''}`}
              aria-expanded={compareOpen}
              onClick={() => setCompareOpen((v) => !v)}
            >
              {ui.btnCompareSlots}
            </button>
          )}
        </div>
      </div>

      {compareOpen && comparison && activeSlot && compareSlot && (
        <div className="compare-panel">
          <div className="compare-header">
            <strong>{ui.compareTitle}</strong>
            <label className="compare-select-label">
              <span>{ui.compareWithLabel}</span>
              <select
                value={resolvedCompareId}
                onChange={(e) => setCompareWithId(e.target.value)}
              >
                {otherSlots.map((slot) => {
                  const idx = slots.findIndex((s) => s.id === slot.id);
                  return (
                    <option key={slot.id} value={slot.id}>
                      {slotLabelFor(slot, idx)}
                    </option>
                  );
                })}
              </select>
            </label>
          </div>

          <table className="breakdown-table compare-table">
            <thead>
              <tr>
                <th>{ui.compareMetric}</th>
                <th>{slotLabelFor(activeSlot, slots.findIndex((s) => s.id === activeSlot.id))}</th>
                <th>{slotLabelFor(compareSlot, slots.findIndex((s) => s.id === compareSlot.id))}</th>
                <th>Δ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{ui.breakdownTotalDemand}</td>
                <td>{formatCurrency(comparison.base.childSupport.totalDemand, locale)}</td>
                <td>{formatCurrency(comparison.other.childSupport.totalDemand, locale)}</td>
                <td>{formatSignedCurrency(comparison.totalDemandDiff, locale)}</td>
              </tr>
              <tr>
                <td>{ui.breakdownContributionA}</td>
                <td>{formatCurrency(comparison.base.childSupport.contributionA, locale)}</td>
                <td>{formatCurrency(comparison.other.childSupport.contributionA, locale)}</td>
                <td>{formatSignedCurrency(comparison.contributionADiff, locale)}</td>
              </tr>
              <tr>
                <td>{ui.breakdownContributionB}</td>
                <td>{formatCurrency(comparison.base.childSupport.contributionB, locale)}</td>
                <td>{formatCurrency(comparison.other.childSupport.contributionB, locale)}</td>
                <td>{formatSignedCurrency(comparison.contributionBDiff, locale)}</td>
              </tr>
              <tr>
                <td>{ui.compareOffsetLabel}</td>
                <td>{formatOffset(comparison.base.childSupport.deltaA)}</td>
                <td>{formatOffset(comparison.other.childSupport.deltaA)}</td>
                <td>{formatSignedCurrency(comparison.betweenParentsDeltaDiff, locale)}</td>
              </tr>
              {(comparison.base.spousalSupport.enabled || comparison.other.spousalSupport.enabled) && (
                <tr>
                  <td>{ui.spousalFlowTitle}</td>
                  <td>{formatCurrency(comparison.base.spousalSupport.transfer?.annualAmount ?? 0, locale)}</td>
                  <td>{formatCurrency(comparison.other.spousalSupport.transfer?.annualAmount ?? 0, locale)}</td>
                  <td>{formatSignedCurrency(comparison.spousalSignedDiff, locale)}</td>
                </tr>
              )}
            </tbody>
          </table>
          <span className="hint-text">{ui.slotsLocalOnlyHint}</span>
        </div>
      )}
    </section>
  );
}
