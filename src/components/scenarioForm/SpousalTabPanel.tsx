import type { ReactNode, Ref } from 'react';
import type {
  CurrencyCode,
  SpousalSketchCode,
  SpousalSupportInput,
  SpousalSupportMode,
  V2ExtraParent,
  V2ParentTotals,
  V2SpousalClaimResult,
} from '../../domain/v2Types';
import { formatParentName } from '../../i18n/entityLabels';
import type { Locale } from '../../i18n/locale';
import type { UiCatalog } from '../../i18n/uiCatalog';
import { WheelNumberInput } from '../WheelNumberInput';

const SPOUSAL_SKETCH_LABEL_KEY: Readonly<Partial<Record<SpousalSketchCode, keyof UiCatalog>>> = {
  at_33: 'spousalSketchAt33',
  at_40: 'spousalSketchAt40',
  de_45: 'spousalSketchDe45',
  de_50: 'spousalSketchDe50',
  li_33: 'spousalSketchLi33',
  li_40: 'spousalSketchLi40',
  lu_33: 'spousalSketchLu33',
  be_33: 'spousalSketchBe33',
  it_30: 'spousalSketchIt30',
  fr_30: 'spousalSketchFr30',
  nl_30: 'spousalSketchNl30',
  ie_30: 'spousalSketchIe30',
  mt_30: 'spousalSketchMt30',
  uk_30: 'spousalSketchUk30',
  us_30: 'spousalSketchUs30',
  ca_30: 'spousalSketchCa30',
  au_30: 'spousalSketchAu30',
  es_30: 'spousalSketchEs30',
  nz_30: 'spousalSketchNz30',
  dk_30: 'spousalSketchDk30',
  se_30: 'spousalSketchSe30',
  no_30: 'spousalSketchNo30',
  fi_30: 'spousalSketchFi30',
  is_30: 'spousalSketchIs30',
  hr_30: 'spousalSketchHr30',
  ba_30: 'spousalSketchBa30',
  rs_30: 'spousalSketchRs30',
  me_30: 'spousalSketchMe30',
  si_30: 'spousalSketchSi30',
};

interface SpousalTabPanelProps {
  allParents: readonly V2ExtraParent[];
  parentTotals: Readonly<Record<string, V2ParentTotals>>;
  displayedSpouseIds: readonly string[];
  hasExtraParents: boolean;
  expandedInactiveParents: Readonly<Record<string, boolean>>;
  pendingSingleSpouse: boolean;
  safeSpousalIndex: number;
  spousalMode: SpousalSupportMode;
  spousalManualAnnual: number;
  spousalManualPayer: string;
  spousalDiffPct: number;
  spouseFirst: string;
  spouseSecond: string;
  spouseFlowAToBLabel: string;
  spouseFlowBToALabel: string;
  isNationalModel: boolean;
  activeSpousalResult?: V2SpousalClaimResult;
  currency: CurrencyCode;
  locale: Locale;
  ui: UiCatalog;
  fmt: (amount: number) => string;
  spousalManualWheelRef: Ref<HTMLInputElement>;
  spousalDiffWheelRef: Ref<HTMLInputElement>;
  collapseToggleLabel: (collapsed: boolean, parentLabel: string) => string;
  renderNetFieldHeader: (inputId: string, parentId: string) => ReactNode;
  buildSpousalPatch: (patch: Partial<SpousalSupportInput>) => SpousalSupportInput;
  onToggleSpouseParticipation: (parentId: string, included: boolean) => void;
  onToggleInactiveParentExpanded: (parentId: string) => void;
  onRemoveParent: (parentId: string) => void;
  onParentNetChange: (parentId: string, annualValue: number) => void;
  onUpdateSpousal: (spousalIndex: number, spousal: SpousalSupportInput) => void;
}

export function SpousalTabPanel({
  allParents,
  parentTotals,
  displayedSpouseIds,
  hasExtraParents,
  expandedInactiveParents,
  pendingSingleSpouse,
  safeSpousalIndex,
  spousalMode,
  spousalManualAnnual,
  spousalManualPayer,
  spousalDiffPct,
  spouseFirst,
  spouseSecond,
  spouseFlowAToBLabel,
  spouseFlowBToALabel,
  isNationalModel,
  activeSpousalResult,
  currency,
  locale,
  ui,
  fmt,
  spousalManualWheelRef,
  spousalDiffWheelRef,
  collapseToggleLabel,
  renderNetFieldHeader,
  buildSpousalPatch,
  onToggleSpouseParticipation,
  onToggleInactiveParentExpanded,
  onRemoveParent,
  onParentNetChange,
  onUpdateSpousal,
}: SpousalTabPanelProps) {
  const sketchCode = activeSpousalResult?.sketchCode;
  const sketchKey = sketchCode ? SPOUSAL_SKETCH_LABEL_KEY[sketchCode] : undefined;
  const sketchLabel = sketchKey ? ui[sketchKey] : ui.spousalSketchChTwoStage;

  return (
    <>
      <div className="parent-grid">
        {allParents.map((p) => {
          const isIncluded = displayedSpouseIds.includes(p.id);
          const isCollapsed = hasExtraParents && !isIncluded && !expandedInactiveParents[p.id];
          const pLabel = formatParentName(p.id, locale);
          const pTotals = parentTotals[p.id];
          const cardTone =
            p.id === 'parent_a'
              ? 'parent-a'
              : p.id === 'parent_b'
                ? 'parent-b'
                : 'parent-extra';
          return (
            <div
              key={p.id}
              className={`parent-card ${cardTone} ${hasExtraParents && !isIncluded ? 'inactive-parent' : ''} ${isCollapsed ? 'collapsed-parent' : ''}`}
            >
              <div className="parent-card-title-row">
                <label className="parent-card-heading-label">
                  {hasExtraParents && (
                    <input
                      type="checkbox"
                      checked={isIncluded}
                      disabled={isIncluded && displayedSpouseIds.length <= 1}
                      aria-label={`${ui.spousalTabLabel}: ${pLabel}`}
                      onChange={(e) => onToggleSpouseParticipation(p.id, e.target.checked)}
                    />
                  )}
                  <h3 className="parent-card-title">{pLabel}</h3>
                </label>
                {hasExtraParents && (
                  <div className="parent-card-actions">
                    {!isIncluded && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        aria-expanded={!isCollapsed}
                        aria-label={collapseToggleLabel(isCollapsed, pLabel)}
                        title={collapseToggleLabel(isCollapsed, pLabel)}
                        onClick={() => onToggleInactiveParentExpanded(p.id)}
                      >
                        {isCollapsed ? '▸' : '▾'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm"
                      aria-label={`${ui.btnRemoveParent} ${pLabel}`}
                      title={ui.btnRemoveParent}
                      onClick={() => onRemoveParent(p.id)}
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
              {isCollapsed ? (
                <div className="parent-collapsed-meta">
                  <span>{fmt(p.netAnnual)}</span>
                </div>
              ) : (
                <>
                  <div className="field">
                    {renderNetFieldHeader(`spousal-${p.id}-net`, p.id)}
                    <WheelNumberInput
                      id={`spousal-${p.id}-net`}
                      min={0}
                      step={100}
                      shiftStep={1000}
                      value={p.netAnnual}
                      onValueChange={(next) => onParentNetChange(p.id, next)}
                    />
                  </div>
                  <div className="parent-card-preview">
                    <span>{ui.spousalChildDeductionLabel}</span>
                    <strong>{fmt(pTotals?.totalChildContribution ?? 0)}</strong>
                  </div>
                  <div className="parent-card-preview">
                    <span>{ui.spousalPostChildBaseLabel}</span>
                    <strong>{fmt(pTotals?.postChildBase ?? 0)}</strong>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {pendingSingleSpouse && (
        <div className="direct-child-notice" role="note">
          {ui.spousalSelectSecondHint}
        </div>
      )}

      <div className="spousal-mode-row" role="group" aria-label={ui.spousalModeLabel}>
        <button
          type="button"
          className={`btn btn-sm ${spousalMode === 'income_diff_pct' ? 'btn-primary' : ''}`}
          onClick={() =>
            onUpdateSpousal(safeSpousalIndex, buildSpousalPatch({ mode: 'income_diff_pct' }))
          }
        >
          {isNationalModel ? ui.spousalNationalModeLabel : ui.spousalModeDiffPct}
        </button>
        <button
          type="button"
          className={`btn btn-sm ${spousalMode === 'manual' ? 'btn-primary' : ''}`}
          onClick={() =>
            onUpdateSpousal(safeSpousalIndex, buildSpousalPatch({ mode: 'manual' }))
          }
        >
          {ui.spousalModeManual}
        </button>
      </div>

      {spousalMode === 'manual' ? (
        <div className="field-row-2">
          <div className="field">
            <label htmlFor="spousal-manual-amount">
              {ui.spousalManualAmountLabel} ({currency})
            </label>
            <input
              ref={spousalManualWheelRef}
              id="spousal-manual-amount"
              type="number"
              min={0}
              step={100}
              value={spousalManualAnnual}
              onChange={(e) =>
                onUpdateSpousal(
                  safeSpousalIndex,
                  buildSpousalPatch({
                    mode: 'manual',
                    manualAnnual: Math.max(0, Number(e.target.value) || 0),
                  }),
                )
              }
            />
          </div>
          <div className="field">
            <label htmlFor="spousal-manual-payer">{ui.spousalManualPayerLabel}</label>
            <select
              id="spousal-manual-payer"
              value={spousalManualPayer}
              onChange={(e) =>
                onUpdateSpousal(
                  safeSpousalIndex,
                  buildSpousalPatch({
                    mode: 'manual',
                    manualPayer: e.target.value,
                  }),
                )
              }
            >
              <option value={spouseFirst}>{spouseFlowAToBLabel}</option>
              <option value={spouseSecond}>{spouseFlowBToALabel}</option>
            </select>
          </div>
        </div>
      ) : isNationalModel ? (
        <div className="direct-child-notice" role="note">
          <strong>{sketchLabel}</strong>
          <p className="hint-text" style={{ margin: '4px 0 0' }}>
            {formatParentName(spouseFirst, locale)}:{' '}
            {fmt(activeSpousalResult?.postChildBaseA ?? 0)} ·{' '}
            {formatParentName(spouseSecond, locale)}:{' '}
            {fmt(activeSpousalResult?.postChildBaseB ?? 0)}
          </p>
          <p className="hint-text" style={{ margin: '4px 0 0' }}>
            {ui.spousalNationalSwitchManualHint}
          </p>
        </div>
      ) : (
        <div className="field">
          <label htmlFor="spousal-diff-pct">{ui.spousalDiffPctLabel}</label>
          <input
            ref={spousalDiffWheelRef}
            id="spousal-diff-pct"
            type="number"
            min={0}
            max={100}
            step={0.5}
            value={spousalDiffPct}
            onChange={(e) =>
              onUpdateSpousal(
                safeSpousalIndex,
                buildSpousalPatch({
                  mode: 'income_diff_pct',
                  diffPct: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                }),
              )
            }
          />
          <div className="gn-quick-add" style={{ paddingTop: 4 }}>
            <span className="hint-text">{ui.spousalDiffPresetsLabel}</span>
            {[33, 40, 45].map((pct) => (
              <button
                key={pct}
                type="button"
                className={`btn btn-sm ${spousalDiffPct === pct ? 'btn-primary' : ''}`}
                onClick={() =>
                  onUpdateSpousal(
                    safeSpousalIndex,
                    buildSpousalPatch({
                      mode: 'income_diff_pct',
                      diffPct: pct,
                    }),
                  )
                }
              >
                {pct} %
              </button>
            ))}
          </div>
          <p className="hint-text">
            {formatParentName(spouseFirst, locale)}:{' '}
            {fmt(activeSpousalResult?.postChildBaseA ?? 0)} ·{' '}
            {formatParentName(spouseSecond, locale)}:{' '}
            {fmt(activeSpousalResult?.postChildBaseB ?? 0)}
          </p>
        </div>
      )}

      <p className="hint-text">{ui.spousalDisclaimerNote}</p>
    </>
  );
}
