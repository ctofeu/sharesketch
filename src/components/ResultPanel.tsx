import type { V2CalculationResult } from '../domain/v2Types';
import { LEGAL_CATALOG, resolveJurisdictionKey } from '../i18n/legalCatalog';
import { formatCurrency, formatPercent, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';

interface ResultPanelProps {
  result: V2CalculationResult;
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

  const { childSupport, spousalSupport, parentNetSummary, payoutMode } = result;

  const childTransfer = childSupport.transfers[0];
  const arrowSymbol =
    childSupport.direction === 'a_to_b' ? '→' : childSupport.direction === 'b_to_a' ? '←' : '⇌';

  const summaryText =
    childSupport.direction === 'a_to_b'
      ? ui.flowAToB
      : childSupport.direction === 'b_to_a'
        ? ui.flowBToA
        : ui.flowBalanced;

  const spousalArrow =
    spousalSupport.direction === 'a_to_b' ? '→' : spousalSupport.direction === 'b_to_a' ? '←' : '⇌';
  const spousalSummaryText =
    spousalSupport.direction === 'a_to_b'
      ? ui.flowAToB
      : spousalSupport.direction === 'b_to_a'
        ? ui.flowBToA
        : ui.flowBalanced;

  const netArrow =
    parentNetSummary?.direction === 'a_to_b'
      ? '→'
      : parentNetSummary?.direction === 'b_to_a'
        ? '←'
        : '⇌';
  const netSummaryText =
    parentNetSummary?.direction === 'a_to_b'
      ? ui.flowAToB
      : parentNetSummary?.direction === 'b_to_a'
        ? ui.flowBToA
        : ui.flowBalanced;

  return (
    <section className="panel" aria-labelledby="result-heading">
      <h2 id="result-heading" className="panel-heading">
        {ui.sectionResult}
      </h2>

      {payoutMode === 'direct_to_child' ? (
        <div className="flow-card direct_to_child" role="status" aria-live="polite">
          <span className="flow-label">
            {ui.childFlowBadge} · {ui.directToChildSummary}
          </span>

          <div className="direct-child-diagram">
            <div className="direct-child-leg">
              <div className="flow-node active-payer">parent_a</div>
              <div className="direct-leg-amount">
                <strong>{formatCurrency(childSupport.contributionA, locale)}</strong>
                {showMonthly && (
                  <span>{formatCurrency(childSupport.contributionA / 12, locale)} / mo</span>
                )}
              </div>
              <div className="flow-arrow" aria-hidden="true">→</div>
            </div>

            <div className="flow-node child-node">child_1</div>

            <div className="direct-child-leg">
              <div className="flow-arrow" aria-hidden="true">←</div>
              <div className="direct-leg-amount">
                <strong>{formatCurrency(childSupport.contributionB, locale)}</strong>
                {showMonthly && (
                  <span>{formatCurrency(childSupport.contributionB / 12, locale)} / mo</span>
                )}
              </div>
              <div className="flow-node active-payer">parent_b</div>
            </div>
          </div>

          <div className="amount-block">
            <div className="amount-caption">{ui.directToChildTotalLabel}</div>
            <div className="amount-primary">{formatCurrency(childSupport.totalDemand, locale)}</div>

            {showMonthly && (
              <div className="amount-secondary">
                {ui.monthlySecondaryLabel}:{' '}
                <strong>{formatCurrency(childSupport.totalDemand / 12, locale)}</strong>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className={`flow-card ${childSupport.direction}`} role="status" aria-live="polite">
          <span className="flow-label">
            {spousalSupport.enabled ? `${ui.childFlowBadge} · ${ui.flowTitle}` : ui.flowTitle}
          </span>

          <div className="flow-diagram">
            <div
              className={`flow-node ${
                childSupport.direction === 'a_to_b'
                  ? 'active-payer'
                  : childSupport.direction === 'b_to_a'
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
                childSupport.direction === 'b_to_a'
                  ? 'active-payer'
                  : childSupport.direction === 'a_to_b'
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
            <div className="amount-primary">
              {formatCurrency(childTransfer?.annualAmount ?? 0, locale)}
            </div>

            {showMonthly && (
              <div className="amount-secondary">
                {ui.monthlySecondaryLabel}:{' '}
                <strong>{formatCurrency(childTransfer?.monthlyAmount ?? 0, locale)}</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {spousalSupport.enabled && (
        <div className="flow-card spousal-card" role="status" aria-live="polite">
          <span className="flow-label">{ui.spousalFlowTitle}</span>

          <div className="flow-diagram">
            <div
              className={`flow-node ${
                spousalSupport.direction === 'a_to_b'
                  ? 'active-payer'
                  : spousalSupport.direction === 'b_to_a'
                    ? 'active-receiver'
                    : ''
              }`}
            >
              parent_a
            </div>
            <div className="flow-arrow" aria-hidden="true">
              {spousalArrow}
            </div>
            <div
              className={`flow-node ${
                spousalSupport.direction === 'b_to_a'
                  ? 'active-payer'
                  : spousalSupport.direction === 'a_to_b'
                    ? 'active-receiver'
                    : ''
              }`}
            >
              parent_b
            </div>
          </div>

          <div className="flow-summary-text">{spousalSummaryText}</div>

          <div className="amount-block">
            <div className="amount-primary" style={{ fontSize: '1.55rem' }}>
              {formatCurrency(spousalSupport.transfer?.annualAmount ?? 0, locale)}
            </div>
            {showMonthly && (
              <div className="amount-secondary">
                {ui.monthlySecondaryLabel}:{' '}
                <strong>{formatCurrency(spousalSupport.transfer?.monthlyAmount ?? 0, locale)}</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {parentNetSummary && (
        <div className="net-summary-box" role="note">
          <div className="net-summary-header">
            <strong>{ui.netSummaryTitle}</strong>
            <span>
              {netArrow} {netSummaryText}: {formatCurrency(parentNetSummary.annualNet, locale)}
              {showMonthly ? ` (${formatCurrency(parentNetSummary.monthlyNet, locale)} / mo)` : ''}
            </span>
          </div>
          <span className="hint-text">{ui.netSummaryNote}</span>
        </div>
      )}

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
              <td>{formatCurrency(childSupport.contributionA, locale)}</td>
            </tr>
            <tr>
              <td>{ui.breakdownContributionB}</td>
              <td>{formatCurrency(childSupport.contributionB, locale)}</td>
            </tr>
            <tr className="total-row">
              <td>{ui.breakdownTotalDemand}</td>
              <td>{formatCurrency(childSupport.totalDemand, locale)}</td>
            </tr>
            {payoutMode === 'between_parents' && (
              <>
                <tr>
                  <td>
                    {ui.breakdownExpectedA} ({formatPercent(childSupport.careShareA * 100, locale)} %)
                  </td>
                  <td>{formatCurrency(childSupport.expectedByCareA, locale)}</td>
                </tr>
                <tr>
                  <td>
                    {ui.breakdownExpectedB} ({formatPercent(childSupport.careShareB * 100, locale)} %)
                  </td>
                  <td>{formatCurrency(childSupport.expectedByCareB, locale)}</td>
                </tr>
                <tr className="total-row">
                  <td>{ui.breakdownDeltaA}</td>
                  <td>{formatCurrency(childSupport.deltaA, locale)}</td>
                </tr>
              </>
            )}
          </tbody>
        </table>
        {payoutMode === 'between_parents' && (
          <p className="hint-text" style={{ marginTop: 6 }}>
            {ui.deltaFormulaNote}
          </p>
        )}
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
