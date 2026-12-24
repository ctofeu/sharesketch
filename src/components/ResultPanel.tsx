import type { CalculationResult } from '../domain/types';
import { LEGAL_CATALOG, resolveJurisdictionKey } from '../i18n/legalCatalog';
import { formatCurrency, formatPercent, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';

interface ResultPanelProps {
  result: CalculationResult;
  modelId: string;
  primaryCountry: string | undefined;
  localRegion?: string;
  showMonthly: boolean;
  onToggleMonthly: (show: boolean) => void;
  locale: Locale;
  ui: UiCatalog;
}

export function ResultPanel({
  result,
  modelId,
  primaryCountry,
  localRegion,
  showMonthly,
  onToggleMonthly,
  locale,
  ui,
}: ResultPanelProps) {
  const legal = LEGAL_CATALOG[locale];
  const jurisdictionKey = resolveJurisdictionKey(primaryCountry);
  const jurisdiction = legal.jurisdictions[jurisdictionKey];

  const arrowSymbol =
    result.direction === 'a_to_b' ? '→' : result.direction === 'b_to_a' ? '←' : '⇌';

  const summaryText =
    result.direction === 'a_to_b'
      ? ui.flowAToB
      : result.direction === 'b_to_a'
        ? ui.flowBToA
        : ui.flowBalanced;

  return (
    <section className="panel" aria-labelledby="result-heading">
      <h2 id="result-heading" className="panel-heading">
        {ui.sectionResult}
      </h2>

      <div className={`flow-card ${result.direction}`} role="status" aria-live="polite">
        <span className="flow-label">{ui.flowTitle}</span>

        <div className="flow-diagram">
          <div
            className={`flow-node ${
              result.direction === 'a_to_b'
                ? 'active-payer'
                : result.direction === 'b_to_a'
                  ? 'active-receiver'
                  : ''
            }`}
          >
            parent_a
          </div>
          <div className="flow-arrow" aria-hidden="true">
            {arrowSymbol}
          </div>
          <div
            className={`flow-node ${
              result.direction === 'b_to_a'
                ? 'active-payer'
                : result.direction === 'a_to_b'
                  ? 'active-receiver'
                  : ''
            }`}
          >
            parent_b
          </div>
        </div>

        <div className="flow-summary-text">{summaryText}</div>

        <div className="amount-block">
          <div className="amount-caption">{ui.annualAmountLabel}</div>
          <div className="amount-primary">{formatCurrency(result.annualTransfer, locale)}</div>

          {showMonthly && (
            <div className="amount-secondary">
              {ui.monthlySecondaryLabel}:{' '}
              <strong>{formatCurrency(result.monthlyTransfer, locale)}</strong>
            </div>
          )}
        </div>
      </div>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={showMonthly}
          onChange={(e) => onToggleMonthly(e.target.checked)}
        />
        {ui.monthlyToggleLabel}
      </label>

      <div>
        <h3 className="panel-heading" style={{ fontSize: '0.88rem', marginBottom: 6 }}>
          {ui.breakdownTitle}
        </h3>
        <table className="breakdown-table">
          <tbody>
            <tr>
              <td>{ui.breakdownContributionA}</td>
              <td>{formatCurrency(result.contributionA, locale)}</td>
            </tr>
            <tr>
              <td>{ui.breakdownContributionB}</td>
              <td>{formatCurrency(result.contributionB, locale)}</td>
            </tr>
            <tr className="total-row">
              <td>{ui.breakdownTotalDemand}</td>
              <td>{formatCurrency(result.totalDemand, locale)}</td>
            </tr>
            <tr>
              <td>
                {ui.breakdownExpectedA} ({formatPercent(result.careShareA * 100, locale)} %)
              </td>
              <td>{formatCurrency(result.expectedByCareA, locale)}</td>
            </tr>
            <tr>
              <td>
                {ui.breakdownExpectedB} ({formatPercent(result.careShareB * 100, locale)} %)
              </td>
              <td>{formatCurrency(result.expectedByCareB, locale)}</td>
            </tr>
            <tr className="total-row">
              <td>{ui.breakdownDeltaA}</td>
              <td>{formatCurrency(result.deltaA, locale)}</td>
            </tr>
          </tbody>
        </table>
        <p className="hint-text" style={{ marginTop: 6 }}>
          {ui.deltaFormulaNote}
        </p>
      </div>

      <div className="disclaimer-box" role="note">
        <strong>{legal.nonBindingDisclaimer}</strong>
        <span>{legal.modelScopeNote}</span>
        <div className="jurisdiction-meta">
          {ui.jurisdictionLabel}: {jurisdiction.label} (<code>{modelId}</code>) · {ui.originalTermLabel}:{' '}
          <em>{jurisdiction.originalTerm}</em>
          {localRegion ? ` · ${ui.localRegionBadgePrefix}: ${localRegion}` : ''}
        </div>
      </div>
    </section>
  );
}
