import { useEffect, useState } from 'react';
import { type ExampleScenarioId } from '../domain/exampleScenarios';
import { isV2RulesetLoaded, loadV2RulesetAdapter } from '../domain/rulesetRegistry';
import { compareScenariosV2 } from '../domain/scenarioCompare';
import type { LocalScenarioRecord, V1ScenarioPayload } from '../domain/types';
import { migrateV1ToV2 } from '../domain/v2Migration';
import type { CurrencyCode, V2ScenarioPayload } from '../domain/v2Types';
import { compareNaturalId, formatParentName } from '../i18n/entityLabels';
import { formatCurrency, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';
import { MAX_LOCAL_SLOTS, MAX_SLOT_LABEL_LENGTH } from '../storage/scenarioStore';

interface ScenarioSlotsBarProps {
  slots: readonly LocalScenarioRecord[];
  activeSlotId: string;
  activeLabel: string;
  currency: CurrencyCode;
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
  onLoadExample: (id: ExampleScenarioId) => void;
}

function asV2Payload(payload: V1ScenarioPayload | V2ScenarioPayload): V2ScenarioPayload {
  return payload.v === 1 ? migrateV1ToV2(payload) : payload;
}

function formatSignedCurrency(
  amount: number,
  locale: Locale,
  currency: CurrencyCode,
): string {
  if (Math.abs(amount) < 1e-9) return formatCurrency(0, locale, currency);
  return `${amount > 0 ? '+' : ''}${formatCurrency(amount, locale, currency)}`;
}

export function ScenarioSlotsBar({
  slots,
  activeSlotId,
  activeLabel,
  currency,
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
  onLoadExample,
}: ScenarioSlotsBarProps) {
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareWithId, setCompareWithId] = useState<string>('');
  const [compareRulesetRev, setCompareRulesetRev] = useState(0);

  const displayLabelOf = (slot: LocalScenarioRecord, index: number): string =>
    slot.localMeta.label ?? `${ui.slotDefaultPrefix} ${index + 1}`;

  const sortedSlotsWithLabels = slots
    .map((slot, idx) => ({ slot, label: displayLabelOf(slot, idx) }))
    .sort((a, b) => compareNaturalId(a.label, b.label));

  const otherEntries = sortedSlotsWithLabels.filter((e) => e.slot.id !== activeSlotId);
  const resolvedCompareId = otherEntries.some((e) => e.slot.id === compareWithId)
    ? compareWithId
    : (otherEntries[0]?.slot.id ?? '');

  const activeEntry = sortedSlotsWithLabels.find((e) => e.slot.id === activeSlotId);
  const compareEntry = otherEntries.find((e) => e.slot.id === resolvedCompareId);
  const compareOtherModelId = compareEntry ? asV2Payload(compareEntry.slot.payload).modelId : null;
  const compareActiveModelId = activeEntry ? asV2Payload(activeEntry.slot.payload).modelId : null;

  useEffect(() => {
    if (!compareOpen) return;
    let cancelled = false;
    const toLoad = [compareActiveModelId, compareOtherModelId].filter(
      (id): id is NonNullable<typeof id> => id !== null && !isV2RulesetLoaded(id),
    );
    if (toLoad.length === 0) return;
    Promise.all(toLoad.map((id) => loadV2RulesetAdapter(id))).then(() => {
      if (!cancelled) setCompareRulesetRev((r) => r + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [compareOpen, compareActiveModelId, compareOtherModelId]);

  void compareRulesetRev;
  const comparison =
    compareOpen && activeEntry && compareEntry
      ? compareScenariosV2(asV2Payload(activeEntry.slot.payload), asV2Payload(compareEntry.slot.payload))
      : null;

  const formatOffset = (deltaA: number, cur: CurrencyCode): string => {
    if (Math.abs(deltaA) < 1e-9) return formatCurrency(0, locale, cur);
    return `${deltaA > 0 ? 'A→B ' : 'B→A '}${formatCurrency(Math.abs(deltaA), locale, cur)}`;
  };

  return (
    <section className="slots-bar" aria-label={ui.slotsTitle}>
      <div className="slots-tab-header">
        <div className="tab-strip slots-tab-strip">
          <span className="tab-strip-label">{ui.slotsTitle}</span>
          <div className="tab-list-inner" role="tablist" aria-label={ui.slotsTitle}>
            {sortedSlotsWithLabels.map(({ slot, label }) => (
              <div
                key={slot.id}
                role="presentation"
                className={`tab-item ${slot.id === activeSlotId ? 'active' : ''}`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={slot.id === activeSlotId}
                  className="tab-btn"
                  onClick={() => onSelectSlot(slot.id)}
                >
                  {label}
                </button>
                {slots.length > 1 && (
                  <button
                    type="button"
                    className="tab-close"
                    aria-label={`${ui.btnDeleteSlot} ${label}`}
                    title={ui.btnDeleteSlot}
                    onClick={() => onDeleteSlot(slot.id)}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
          {slots.length < MAX_LOCAL_SLOTS && (
            <button type="button" className="tab-add-btn" onClick={onDuplicateSlot}>
              {ui.btnDuplicateSlot}
            </button>
          )}
        </div>
      </div>

      <div className="slots-tab-body">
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
          <select
            className="header-select"
            aria-label={ui.exampleSelectPlaceholder}
            value=""
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'residenz' || val === 'wechselmodell' || val === 'patchwork') {
                onLoadExample(val);
              }
            }}
          >
            <option value="">{ui.exampleSelectPlaceholder}</option>
            <option value="residenz">{ui.exampleResidenz}</option>
            <option value="wechselmodell">{ui.exampleWechselmodell}</option>
            <option value="patchwork">{ui.examplePatchwork}</option>
          </select>
          {otherEntries.length > 0 && (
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

        {compareOpen && comparison && activeEntry && compareEntry && (
          <div className="compare-panel">
            <div className="compare-header">
              <strong>{ui.compareTitle}</strong>
              <label className="compare-select-label">
                <span>{ui.compareWithLabel}</span>
                <select
                  value={resolvedCompareId}
                  onChange={(e) => setCompareWithId(e.target.value)}
                >
                  {otherEntries.map(({ slot, label }) => (
                    <option key={slot.id} value={slot.id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {comparison.currencyMismatch && (
              <p className="hint-text" role="alert">
                {ui.compareCurrencyMismatchPrefix} ({comparison.baseCurrency} vs. {comparison.otherCurrency}){' '}
                {ui.compareCurrencyMismatchSuffix}
              </p>
            )}

            <table className="breakdown-table compare-table">
              <thead>
                <tr>
                  <th>{ui.compareMetric}</th>
                  <th>
                    {activeEntry.label} ({comparison.baseCurrency})
                  </th>
                  <th>
                    {compareEntry.label} ({comparison.otherCurrency})
                  </th>
                  <th>Δ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{ui.breakdownTotalDemand}</td>
                  <td>{formatCurrency(comparison.base.childSupport.totalDemand, locale, comparison.baseCurrency)}</td>
                  <td>{formatCurrency(comparison.other.childSupport.totalDemand, locale, comparison.otherCurrency)}</td>
                  <td>
                    {comparison.currencyMismatch
                      ? '–'
                      : formatSignedCurrency(comparison.totalDemandDiff, locale, currency)}
                  </td>
                </tr>
                <tr>
                  <td>{`${ui.contributionPreview} ${formatParentName('parent_a', locale)}`}</td>
                  <td>{formatCurrency(comparison.base.childSupport.contributionA, locale, comparison.baseCurrency)}</td>
                  <td>{formatCurrency(comparison.other.childSupport.contributionA, locale, comparison.otherCurrency)}</td>
                  <td>
                    {comparison.currencyMismatch
                      ? '–'
                      : formatSignedCurrency(comparison.contributionADiff, locale, currency)}
                  </td>
                </tr>
                <tr>
                  <td>{`${ui.contributionPreview} ${formatParentName('parent_b', locale)}`}</td>
                  <td>{formatCurrency(comparison.base.childSupport.contributionB, locale, comparison.baseCurrency)}</td>
                  <td>{formatCurrency(comparison.other.childSupport.contributionB, locale, comparison.otherCurrency)}</td>
                  <td>
                    {comparison.currencyMismatch
                      ? '–'
                      : formatSignedCurrency(comparison.contributionBDiff, locale, currency)}
                  </td>
                </tr>
                <tr>
                  <td>{ui.compareOffsetLabel}</td>
                  <td>{formatOffset(comparison.base.childSupport.deltaA, comparison.baseCurrency)}</td>
                  <td>{formatOffset(comparison.other.childSupport.deltaA, comparison.otherCurrency)}</td>
                  <td>
                    {comparison.currencyMismatch
                      ? '–'
                      : formatSignedCurrency(comparison.betweenParentsDeltaDiff, locale, currency)}
                  </td>
                </tr>
                {(comparison.base.spousalSupport.enabled || comparison.other.spousalSupport.enabled) && (
                  <tr>
                    <td>{ui.spousalFlowTitle}</td>
                    <td>{formatCurrency(comparison.base.spousalSupport.transfer?.annualAmount ?? 0, locale, comparison.baseCurrency)}</td>
                    <td>{formatCurrency(comparison.other.spousalSupport.transfer?.annualAmount ?? 0, locale, comparison.otherCurrency)}</td>
                    <td>
                      {comparison.currencyMismatch
                        ? '–'
                        : formatSignedCurrency(comparison.spousalSignedDiff, locale, currency)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <span className="hint-text">{ui.slotsLocalOnlyHint}</span>
          </div>
        )}
      </div>
    </section>
  );
}
