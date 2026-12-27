import type { ReactNode } from 'react';
import type {
  CurrencyCode,
  V2ParentInput,
  V2ParentTotals,
} from '../../domain/v2Types';
import { formatParentName } from '../../i18n/entityLabels';
import type { Locale } from '../../i18n/locale';
import type { UiCatalog } from '../../i18n/uiCatalog';
import { WheelNumberInput } from '../WheelNumberInput';

interface ParentCardProps {
  parentId: string;
  parent: V2ParentInput;
  cardClass: 'parent-a' | 'parent-b' | 'parent-extra';
  netInputId: string;
  pctInputId: string;
  showParticipationCheckbox: boolean;
  canRemoveParent: boolean;
  isIncluded: boolean;
  isCollapsed: boolean;
  disableUncheck: boolean;
  hasMultipleChildren: boolean;
  activeChildLabel: string;
  hidePct: boolean;
  isSingleParentChild: boolean;
  incomeInputPeriod: 'annual' | 'monthly';
  pctValue: number;
  contribution: number;
  totals?: V2ParentTotals;
  locale: Locale;
  currency: CurrencyCode;
  ui: UiCatalog;
  fmt: (amount: number) => string;
  collapseToggleLabel: (collapsed: boolean, parentLabel: string) => string;
  formatParentCashSummary: (
    totals: V2ParentTotals | undefined,
    locale: Locale,
    currency: CurrencyCode,
    ui: UiCatalog,
  ) => string;
  renderNetFieldHeader: (inputId: string, parentId: string) => ReactNode;
  renderIncomePeriodHint: (annualValue: number) => ReactNode;
  renderNationalParentFields: (parentId: string, parent: V2ParentInput) => ReactNode;
  onToggleParticipation: (parentId: string, included: boolean) => void;
  onToggleCollapsed: (parentId: string) => void;
  onRemoveParent: (parentId: string) => void;
  onNetChange: (parentId: string, annualValue: number) => void;
  onPctChange: (parentId: string, nextPct: number) => void;
}

export function ParentCard({
  parentId,
  parent,
  cardClass,
  netInputId,
  pctInputId,
  showParticipationCheckbox,
  canRemoveParent,
  isIncluded,
  isCollapsed,
  disableUncheck,
  hasMultipleChildren,
  activeChildLabel,
  hidePct,
  isSingleParentChild,
  incomeInputPeriod,
  pctValue,
  contribution,
  totals,
  locale,
  currency,
  ui,
  fmt,
  collapseToggleLabel,
  formatParentCashSummary,
  renderNetFieldHeader,
  renderIncomePeriodHint,
  renderNationalParentFields,
  onToggleParticipation,
  onToggleCollapsed,
  onRemoveParent,
  onNetChange,
  onPctChange,
}: ParentCardProps) {
  const parentLabel = formatParentName(parentId, locale);

  return (
    <div
      className={`parent-card ${cardClass} ${showParticipationCheckbox && !isIncluded ? 'inactive-parent' : ''} ${isCollapsed ? 'collapsed-parent' : ''}`}
    >
      <div className="parent-card-title-row">
        <label className="parent-card-heading-label">
          {showParticipationCheckbox && (
            <input
              type="checkbox"
              checked={isIncluded}
              disabled={disableUncheck}
              aria-label={`${ui.participatingParentsLabel}: ${parentLabel}`}
              onChange={(e) => onToggleParticipation(parentId, e.target.checked)}
            />
          )}
          <h3 className="parent-card-title">{parentLabel}</h3>
        </label>
        {(showParticipationCheckbox && !isIncluded) || canRemoveParent ? (
          <div className="parent-card-actions">
            {showParticipationCheckbox && !isIncluded && (
              <button
                type="button"
                className="btn btn-sm"
                aria-expanded={!isCollapsed}
                aria-label={collapseToggleLabel(isCollapsed, parentLabel)}
                title={collapseToggleLabel(isCollapsed, parentLabel)}
                onClick={() => onToggleCollapsed(parentId)}
              >
                {isCollapsed ? '▸' : '▾'}
              </button>
            )}
            {canRemoveParent && (
              <button
                type="button"
                className="btn btn-sm"
                aria-label={`${ui.btnRemoveParent} ${parentLabel}`}
                title={ui.btnRemoveParent}
                onClick={() => onRemoveParent(parentId)}
              >
                ×
              </button>
            )}
          </div>
        ) : null}
      </div>

      {isCollapsed ? (
        <div className="parent-collapsed-meta">
          <span>{fmt(parent.netAnnual)}</span>
          {hasMultipleChildren && (
            <span>
              {' · '}
              {formatParentCashSummary(totals, locale, currency, ui)}
            </span>
          )}
        </div>
      ) : (
        <>
          <div className="field">
            {renderNetFieldHeader(netInputId, parentId)}
            <WheelNumberInput
              id={netInputId}
              min={0}
              step={incomeInputPeriod === 'monthly' ? 50 : 100}
              shiftStep={incomeInputPeriod === 'monthly' ? 250 : 1000}
              decimals={incomeInputPeriod === 'monthly' ? 2 : 0}
              value={
                incomeInputPeriod === 'monthly'
                  ? Math.round((parent.netAnnual / 12) * 100) / 100
                  : parent.netAnnual
              }
              onValueChange={(next) =>
                onNetChange(
                  parentId,
                  incomeInputPeriod === 'monthly' ? Math.round(next * 12) : next,
                )
              }
            />
            {renderIncomePeriodHint(parent.netAnnual)}
          </div>
          {!hidePct && (
            <div className="field">
              <label htmlFor={pctInputId}>
                {hasMultipleChildren ? `${ui.pctLabel} (${activeChildLabel})` : ui.pctLabel}
              </label>
              <WheelNumberInput
                id={pctInputId}
                min={0}
                max={100}
                step={0.5}
                decimals={1}
                value={pctValue}
                disabled={!isIncluded}
                onValueChange={(next) => onPctChange(parentId, next)}
              />
            </div>
          )}
          {renderNationalParentFields(parentId, parent)}
          {!isSingleParentChild && (
            <div className="parent-card-preview">
              <span>
                {hasMultipleChildren
                  ? `${ui.contributionPreview} (${activeChildLabel})`
                  : ui.contributionPreview}
              </span>
              <strong>{fmt(contribution)}</strong>
            </div>
          )}
          {hasMultipleChildren && (
            <div className="parent-card-preview">
              <span>{ui.cashSummaryAllChildren}</span>
              <strong>{formatParentCashSummary(totals, locale, currency, ui)}</strong>
            </div>
          )}
        </>
      )}
    </div>
  );
}
