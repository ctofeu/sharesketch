import type { V2CalculationResult } from '../domain/v2Types';
import {
  compareNaturalId,
  formatChildName,
  formatFlowArrow,
  formatParentName,
} from '../i18n/entityLabels';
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

  const { childSupport, spousalSupport, parentNetSummaries, parentTotals } = result;
  const sortedPerChild = [...childSupport.perChild].sort((a, b) =>
    compareNaturalId(a.childId, b.childId),
  );
  const hasMultipleChildren = sortedPerChild.length > 1;
  const parentIds = Object.keys(parentTotals).sort(compareNaturalId);
  const hasExtraParents = parentIds.length > 2;
  const betweenChildren = sortedPerChild.filter((c) => c.payoutMode === 'between_parents');
  const directChildren = sortedPerChild.filter((c) => c.payoutMode === 'direct_to_child');
  const extraInterParentTransfers = [...childSupport.interParentTransfers]
    .filter(
      (t) =>
        !(
          (t.from === 'parent_a' && t.to === 'parent_b') ||
          (t.from === 'parent_b' && t.to === 'parent_a')
        ),
    )
    .sort((a, b) => compareNaturalId(a.from, b.from) || compareNaturalId(a.to, b.to));
  const showStandardABCard =
    betweenChildren.some(
      (c) => c.parentBreakdown.parent_a !== undefined && c.parentBreakdown.parent_b !== undefined,
    ) ||
    (betweenChildren.length > 0 && extraInterParentTransfers.length === 0);

  const labelA = formatParentName('parent_a', locale);
  const labelB = formatParentName('parent_b', locale);
  const flowAToBText = formatFlowArrow('parent_a', 'parent_b', locale);
  const flowBToAText = formatFlowArrow('parent_b', 'parent_a', locale);

  const bpDirection =
    childSupport.betweenParentsTransfer === null
      ? 'balanced'
      : childSupport.betweenParentsTransfer.from === 'parent_a'
        ? 'a_to_b'
        : 'b_to_a';

  const bpArrow = bpDirection === 'a_to_b' ? '→' : bpDirection === 'b_to_a' ? '←' : '⇌';
  const bpSummaryText =
    bpDirection === 'a_to_b'
      ? flowAToBText
      : bpDirection === 'b_to_a'
        ? flowBToAText
        : ui.flowBalanced;

  const hasMultipleSpousals = spousalSupport.claims.length > 1;

  return (
    <section className="panel" aria-labelledby="result-heading">
      <h2 id="result-heading" className="panel-heading">
        {ui.sectionResult}
      </h2>

      {showStandardABCard && (
        <div className={`flow-card ${bpDirection}`} role="status" aria-live="polite">
          <span className="flow-label">
            {hasMultipleChildren
              ? `${ui.childFlowBadge} · ${labelA} ↔ ${labelB}`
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
              {labelA}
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
              {labelB}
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

      {extraInterParentTransfers.map((transfer) => (
        <div
          key={`${transfer.from}-${transfer.to}`}
          className="flow-card a_to_b"
          role="status"
          aria-live="polite"
        >
          <span className="flow-label">
            {ui.childFlowBadge} · {ui.interParentFlowTitle}
          </span>
          <div className="flow-diagram">
            <div className="flow-node active-payer">{formatParentName(transfer.from, locale)}</div>
            <div className="flow-arrow" aria-hidden="true">→</div>
            <div className="flow-node active-receiver">{formatParentName(transfer.to, locale)}</div>
          </div>
          <div className="flow-summary-text">{formatFlowArrow(transfer.from, transfer.to, locale)}</div>
          <div className="amount-block">
            <div className="amount-primary" style={{ fontSize: '1.6rem' }}>
              {formatCurrency(transfer.annualAmount, locale)}
            </div>
            {showMonthly && (
              <div className="amount-secondary">
                {ui.monthlySecondaryLabel}:{' '}
                <strong>{formatCurrency(transfer.monthlyAmount, locale)}</strong>
              </div>
            )}
          </div>
        </div>
      ))}

      {directChildren.map((child) => {
        const childLabel = formatChildName(child.childId, locale);
        const participants = Object.entries(child.parentBreakdown).sort(([a], [b]) =>
          compareNaturalId(a, b),
        );
        const isTwoParentDirect = participants.length === 2;
        return (
          <div key={child.childId} className="flow-card direct_to_child" role="status" aria-live="polite">
            <span className="flow-label">
              {ui.childFlowBadge} · {ui.directToChildSummary.replace('child_1', childLabel)}
            </span>

            {isTwoParentDirect ? (
              <div className="direct-child-diagram">
                <div className="direct-child-leg">
                  <div className="flow-node active-payer">
                    {formatParentName(participants[0][0], locale)}
                  </div>
                  <div className="direct-leg-amount">
                    <strong>{formatCurrency(participants[0][1].contribution, locale)}</strong>
                    {showMonthly && (
                      <span>{formatCurrency(participants[0][1].contribution / 12, locale)} / mo</span>
                    )}
                  </div>
                  <div className="flow-arrow" aria-hidden="true">→</div>
                </div>

                <div className="flow-node child-node">{childLabel}</div>

                <div className="direct-child-leg">
                  <div className="flow-arrow" aria-hidden="true">←</div>
                  <div className="direct-leg-amount">
                    <strong>{formatCurrency(participants[1][1].contribution, locale)}</strong>
                    {showMonthly && (
                      <span>{formatCurrency(participants[1][1].contribution / 12, locale)} / mo</span>
                    )}
                  </div>
                  <div className="flow-node active-payer">
                    {formatParentName(participants[1][0], locale)}
                  </div>
                </div>
              </div>
            ) : (
              <div className="direct-multi-list">
                {participants.map(([pid, info]) => (
                  <div key={pid} className="direct-multi-row">
                    <span>
                      <strong>{formatParentName(pid, locale)}</strong> →{' '}
                      <span className="badge badge-model">{childLabel}</span>
                    </span>
                    <strong>
                      {formatCurrency(info.contribution, locale)}
                      {showMonthly ? ` (${formatCurrency(info.contribution / 12, locale)} / mo)` : ''}
                    </strong>
                  </div>
                ))}
              </div>
            )}

            <div className="amount-block">
              <div className="amount-caption">
                {ui.directToChildTotalLabel.replace('child_1', childLabel)}
              </div>
              <div
                className="amount-primary"
                style={hasMultipleChildren ? { fontSize: '1.65rem' } : undefined}
              >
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
        );
      })}

      {spousalSupport.claims.map((claim, idx) => {
        const [sFirst, sSecond] = claim.spouseIds;
        const sLabelA = formatParentName(sFirst, locale);
        const sLabelB = formatParentName(sSecond, locale);
        const sArrow =
          claim.direction === 'a_to_b' ? '→' : claim.direction === 'b_to_a' ? '←' : '⇌';
        const sSummaryText =
          claim.direction === 'a_to_b'
            ? formatFlowArrow(sFirst, sSecond, locale)
            : claim.direction === 'b_to_a'
              ? formatFlowArrow(sSecond, sFirst, locale)
              : ui.flowBalanced;
        return (
          <div key={claim.id} className="flow-card spousal-card" role="status" aria-live="polite">
            <span className="flow-label">
              {hasMultipleSpousals ? `${ui.spousalFlowTitle} #${idx + 1}` : ui.spousalFlowTitle}
            </span>

            <div className="flow-diagram">
              <div
                className={`flow-node ${
                  claim.direction === 'a_to_b'
                    ? 'active-payer'
                    : claim.direction === 'b_to_a'
                      ? 'active-receiver'
                      : ''
                }`}
              >
                {sLabelA}
              </div>
              <div className="flow-arrow" aria-hidden="true">
                {sArrow}
              </div>
              <div
                className={`flow-node ${
                  claim.direction === 'b_to_a'
                    ? 'active-payer'
                    : claim.direction === 'a_to_b'
                      ? 'active-receiver'
                      : ''
                }`}
              >
                {sLabelB}
              </div>
            </div>

            <div className="flow-summary-text">{sSummaryText}</div>

            <div className="amount-block">
              <div className="amount-primary" style={{ fontSize: '1.55rem' }}>
                {formatCurrency(claim.transfer?.annualAmount ?? 0, locale)}
              </div>
              {showMonthly && (
                <div className="amount-secondary">
                  {ui.monthlySecondaryLabel}:{' '}
                  <strong>{formatCurrency(claim.transfer?.monthlyAmount ?? 0, locale)}</strong>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {parentNetSummaries.map((summary) => {
        const [nFirst, nSecond] = summary.pairIds ?? ['parent_a', 'parent_b'];
        const nPairLabel = `${formatParentName(nFirst, locale)} ↔ ${formatParentName(nSecond, locale)}`;
        const nArrow =
          summary.direction === 'a_to_b' ? '→' : summary.direction === 'b_to_a' ? '←' : '⇌';
        const nSummaryText =
          summary.direction === 'a_to_b'
            ? formatFlowArrow(nFirst, nSecond, locale)
            : summary.direction === 'b_to_a'
              ? formatFlowArrow(nSecond, nFirst, locale)
              : ui.flowBalanced;
        return (
          <div key={`${nFirst}|${nSecond}`} className="net-summary-box" role="note">
            <div className="net-summary-header">
              <strong>{ui.netSummaryTitle.replace('parent_a ↔ parent_b', nPairLabel)}</strong>
              <span>
                {nArrow} {nSummaryText}: {formatCurrency(summary.annualNet, locale)}
                {showMonthly ? ` (${formatCurrency(summary.monthlyNet, locale)} / mo)` : ''}
              </span>
            </div>
            <span className="hint-text">{ui.netSummaryNote}</span>
          </div>
        );
      })}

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
              {sortedPerChild.map((c) => {
                const cLabel = formatChildName(c.childId, locale);
                const pIds = Object.keys(c.parentBreakdown).sort(compareNaturalId);
                return (
                  <tr key={c.childId}>
                    <td>
                      <strong>{cLabel}</strong>
                      {c.ageBracket ? ` (${c.ageBracket})` : ''} ·{' '}
                      {c.payoutMode === 'direct_to_child'
                        ? `→ ${cLabel}`
                        : pIds
                            .map((pid) => `${formatParentName(pid, locale)} ${formatPercent((c.parentBreakdown[pid]?.careShare ?? 0) * 100, locale)}%`)
                            .join(' / ')}
                    </td>
                    <td>
                      {c.payoutMode === 'direct_to_child'
                        ? formatCurrency(c.totalDemand, locale)
                        : c.transfers.length === 0
                          ? formatCurrency(0, locale)
                          : c.transfers
                              .map(
                                (t) =>
                                  `${t.from.replace('parent_', '').toUpperCase()}→${t.to.replace('parent_', '').toUpperCase()} ${formatCurrency(t.annualAmount, locale)}`,
                              )
                              .join(', ')}
                    </td>
                  </tr>
                );
              })}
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
            {parentIds.map((pid) => (
              <tr key={pid}>
                <td>
                  {hasMultipleChildren
                    ? `${ui.contributionPreview} ${formatParentName(pid, locale)} (${ui.breakdownInKindSuffix})`
                    : `${ui.contributionPreview} ${formatParentName(pid, locale)}`}
                </td>
                <td>{formatCurrency(parentTotals[pid].totalChildContribution, locale)}</td>
              </tr>
            ))}
            <tr className="total-row">
              <td>
                {hasExtraParents || hasMultipleChildren
                  ? ui.breakdownTotalDemandMulti
                  : ui.breakdownTotalDemand}
              </td>
              <td>{formatCurrency(childSupport.totalDemand, locale)}</td>
            </tr>
            {!hasExtraParents && !hasMultipleChildren && betweenChildren.length > 0 && (
              <>
                <tr>
                  <td>
                    {`${labelA} (${formatPercent(childSupport.careShareA * 100, locale)} %)`}
                  </td>
                  <td>{formatCurrency(childSupport.expectedByCareA, locale)}</td>
                </tr>
                <tr>
                  <td>
                    {`${labelB} (${formatPercent(childSupport.careShareB * 100, locale)} %)`}
                  </td>
                  <td>{formatCurrency(childSupport.expectedByCareB, locale)}</td>
                </tr>
              </>
            )}
            {showStandardABCard && (
              <tr className="total-row">
                <td>{ui.breakdownDeltaA}</td>
                <td>{formatCurrency(childSupport.deltaA, locale)}</td>
              </tr>
            )}
          </tbody>
        </table>
        {showStandardABCard && (
          <p className="hint-text" style={{ marginTop: 6 }}>
            {locale === 'de'
              ? `Positiv: ${flowAToBText} · Negativ: ${flowBToAText}`
              : `Positive: ${flowAToBText} · Negative: ${flowBToAText}`}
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
        {jurisdiction.officialLinks.length > 0 && (
          <div className="legal-links-row">
            {jurisdiction.officialLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="legal-ext-link"
              >
                {link.label} ↗
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
