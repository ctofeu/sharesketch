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

  const { childSupport, spousalSupport, parentNetSummary } = result;
  const hasMultipleChildren = childSupport.perChild.length > 1;
  const betweenChildren = childSupport.perChild.filter((c) => c.payoutMode === 'between_parents');
  const directChildren = childSupport.perChild.filter((c) => c.payoutMode === 'direct_to_child');

  const bpDirection =
    childSupport.betweenParentsTransfer === null
      ? 'balanced'
      : childSupport.betweenParentsTransfer.from === 'parent_a'
        ? 'a_to_b'
        : 'b_to_a';

  const bpArrow = bpDirection === 'a_to_b' ? '→' : bpDirection === 'b_to_a' ? '←' : '⇌';
  const bpSummaryText =
    bpDirection === 'a_to_b'
      ? ui.flowAToB
      : bpDirection === 'b_to_a'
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

      {betweenChildren.length > 0 && (
        <div className={`flow-card ${bpDirection}`} role="status" aria-live="polite">
          <span className="flow-label">
            {hasMultipleChildren
              ? `${ui.betweenParentsSummaryTitle} (${betweenChildren.map((c) => c.childId).join(', ')})`
              : spousalSupport.enabled
                ? `${ui.childFlowBadge} · ${ui.flowTitle}`
                : ui.flowTitle}
          </span>

          <div className="flow-diagram">
            <div
              className={`flow-node ${
                bpDirection === 'a_to_b'
                  ? 'active-payer'
                  : bpDirection === 'b_to_a'
                    ? 'active-receiver'
                    : ''
              }`}
            >
              parent_a
            </div>
            <div className="flow-arrow" aria-hidden="true">
              {bpArrow}
            </div>
            <div
              className={`flow-node ${
                bpDirection === 'b_to_a'
                  ? 'active-payer'
                  : bpDirection === 'a_to_b'
                    ? 'active-receiver'
                    : ''
              }`}
            >
              parent_b
            </div>
          </div>

          <div className="flow-summary-text">{bpSummaryText}</div>

          <div className="amount-block">
            <div className="amount-caption">{ui.annualAmountLabel}</div>
            <div className="amount-primary">
              {formatCurrency(childSupport.betweenParentsTransfer?.annualAmount ?? 0, locale)}
            </div>

            {showMonthly && (
              <div className="amount-secondary">
                {ui.monthlySecondaryLabel}:{' '}
                <strong>
                  {formatCurrency(childSupport.betweenParentsTransfer?.monthlyAmount ?? 0, locale)}
                </strong>
              </div>
            )}
          </div>
        </div>
      )}

      {directChildren.map((child) => (
        <div key={child.childId} className="flow-card direct_to_child" role="status" aria-live="polite">
          <span className="flow-label">
            {ui.childFlowBadge} · {ui.directToChildSummary.replace('child_1', child.childId)}
          </span>

          <div className="direct-child-diagram">
            <div className="direct-child-leg">
              <div className="flow-node active-payer">parent_a</div>
              <div className="direct-leg-amount">
                <strong>{formatCurrency(child.contributionA, locale)}</strong>
                {showMonthly && (
                  <span>{formatCurrency(child.contributionA / 12, locale)} / mo</span>
                )}
              </div>
              <div className="flow-arrow" aria-hidden="true">→</div>
            </div>

            <div className="flow-node child-node">{child.childId}</div>

            <div className="direct-child-leg">
              <div className="flow-arrow" aria-hidden="true">←</div>
              <div className="direct-leg-amount">
                <strong>{formatCurrency(child.contributionB, locale)}</strong>
                {showMonthly && (
                  <span>{formatCurrency(child.contributionB / 12, locale)} / mo</span>
                )}
              </div>
              <div className="flow-node active-payer">parent_b</div>
            </div>
          </div>

          <div className="amount-block">
            <div className="amount-caption">
              {ui.directToChildTotalLabel.replace('child_1', child.childId)}
            </div>
            <div className="amount-primary" style={hasMultipleChildren ? { fontSize: '1.65rem' } : undefined}>
              {formatCurrency(child.totalDemand, locale)}
            </div>

            {showMonthly && (
              <div className="amount-secondary">
                {ui.monthlySecondaryLabel}:{' '}
                <strong>{formatCurrency(child.totalDemand / 12, locale)}</strong>
              </div>
            )}
          </div>
        </div>
      ))}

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

      {hasMultipleChildren && (
        <div>
          <h3 className="panel-heading" style={{ fontSize: '0.88rem', marginBottom: 6 }}>
            {ui.perChildBreakdownTitle}
          </h3>
          <table className="breakdown-table">
            <tbody>
              {childSupport.perChild.map((c) => (
                <tr key={c.childId}>
                  <td>
                    <strong>{c.childId}</strong>
                    {c.ageBracket ? ` (${c.ageBracket})` : ''} ·{' '}
                    {c.payoutMode === 'direct_to_child'
                      ? `→ ${c.childId}`
                      : `${formatPercent(c.careShareA * 100, locale)}/${formatPercent(c.careShareB * 100, locale)} %`}
                  </td>
                  <td>
                    {c.payoutMode === 'direct_to_child'
                      ? formatCurrency(c.totalDemand, locale)
                      : `${c.deltaA >= 0 ? 'A→B ' : 'B→A '}${formatCurrency(Math.abs(c.deltaA), locale)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
            {betweenChildren.length > 0 && !hasMultipleChildren && (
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
              </>
            )}
            {betweenChildren.length > 0 && (
              <tr className="total-row">
                <td>{ui.breakdownDeltaA}</td>
                <td>{formatCurrency(childSupport.deltaA, locale)}</td>
              </tr>
            )}
          </tbody>
        </table>
        {betweenChildren.length > 0 && (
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
