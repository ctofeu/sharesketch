import type { NextAgeTransition } from '../domain/ageTransitions';
import type { ChildBenefitCode, ChildBenefitsSummary } from '../domain/childBenefits';
import type { ExampleScenarioId } from '../domain/exampleScenarios';
import type { V2RulesetCalculationResult } from '../domain/rulesetAdapter';
import { getRulesetTableGitHubUrl } from '../domain/rulesets/tableMeta';
import type { SpecialNeedsSummary } from '../domain/specialNeeds';
import type { SpousalSketchCode } from '../domain/v2Types';
import {
  compareNaturalId,
  formatChildName,
  formatFlowArrow,
  formatParentName,
  getChildSingularWord,
} from '../i18n/entityLabels';
import { getJurisdictionNotice, resolveJurisdictionKey } from '../i18n/coreLegalCatalog';
import { getDeclutterLabels } from '../i18n/declutterLabels';
import { formatCurrency, formatPercent, type Locale } from '../i18n/locale';
import { formatRuntimeRulesetWarning, getLegalCatalog } from '../i18n/localeLoader';
import type { UiCatalog } from '../i18n/uiCatalog';

interface ResultPanelProps {
  result: V2RulesetCalculationResult;
  modelId: string;
  primaryCountry: string | undefined;
  localRegion?: string;
  showMonthly: boolean;
  onToggleMonthly: (show: boolean) => void;
  childBenefits: ChildBenefitsSummary;
  specialNeeds?: SpecialNeedsSummary;
  ageTransitions?: readonly NextAgeTransition[];
  onToggleChildBenefitsPool: (enabled: boolean) => void;
  isAllIncomesZero?: boolean;
  onLoadExample?: (id: ExampleScenarioId) => void;
  locale: Locale;
  ui: UiCatalog;
}

function benefitLabel(code: ChildBenefitCode, ui: UiCatalog, fallbackLabel: string): string {
  switch (code) {
    case 'at_familienbeihilfe_kab':
      return ui.benefitLabelAtFbhKab;
    case 'at_schulstartgeld':
      return ui.benefitLabelAtSchulstart;
    case 'at_familienbonus_plus':
      return ui.benefitLabelAtFabo;
    case 'at_unterhaltsabsetzbetrag':
      return ui.benefitLabelAtUhab;
    case 'de_kindergeld':
      return ui.benefitLabelDeKindergeld;
    case 'ch_familienzulage':
      return ui.benefitLabelChFamilienzulage;
    case 'li_familienzulage':
      return ui.benefitLabelLiFamilienzulage;
    case 'lu_allocation_familiale':
      return ui.benefitLabelLuAllocation;
    case 'be_kindergeld':
      return ui.benefitLabelBeKindergeld;
    case 'it_assegno_unico':
      return ui.benefitLabelItAssegnoUnico;
    case 'it_bz_landeskindergeld':
      return ui.benefitLabelItBzLandeskindergeld;
    case 'fr_allocations_familiales':
      return ui.benefitLabelFrCaf;
    case 'nl_kinderbijslag':
      return ui.benefitLabelNlKinderbijslag;
    case 'ie_child_benefit':
      return ui.benefitLabelIeChildBenefit;
    case 'mt_childrens_allowance':
      return ui.benefitLabelMtAllowance;
    case 'uk_child_benefit':
      return ui.benefitLabelUkChildBenefit;
    case 'us_child_tax_credit':
      return ui.benefitLabelUsCtc;
    case 'ca_canada_child_benefit':
      return ui.benefitLabelCaCcb;
    case 'au_family_tax_benefit':
      return ui.benefitLabelAuFtb;
    case 'es_complemento_infancia':
      return ui.benefitLabelEsInfancia;
    case 'nz_family_tax_credit':
      return ui.benefitLabelNzFtc;
    case 'dk_boerne_ungeydelse':
      return ui.benefitLabelDkYdelse;
    case 'se_barnbidrag':
      return ui.benefitLabelSeBarnbidrag;
    case 'no_barnetrygd':
      return ui.benefitLabelNoBarnetrygd;
    case 'fi_lapsilisa':
      return ui.benefitLabelFiLapsilisa;
    case 'is_barnabatur':
      return ui.benefitLabelIsBarnabatur;
    case 'hr_doplatak_za_djecu':
      return ui.benefitLabelHrDoplatak;
    case 'ba_djeciji_dodatak':
      return ui.benefitLabelBaDodatak;
    case 'rs_deciji_dodatak':
      return ui.benefitLabelRsDodatak;
    case 'me_dodatak_za_djecu':
      return ui.benefitLabelMeDodatak;
    case 'si_otroski_dodatek':
      return ui.benefitLabelSiDodatak;
    default:
      return fallbackLabel;
  }
}

function spousalSketchLabel(code: SpousalSketchCode, ui: UiCatalog): string {
  switch (code) {
    case 'at_33':
      return ui.spousalSketchAt33;
    case 'at_40':
      return ui.spousalSketchAt40;
    case 'de_45':
      return ui.spousalSketchDe45;
    case 'de_50':
      return ui.spousalSketchDe50;
    case 'ch_two_stage':
      return ui.spousalSketchChTwoStage;
    case 'li_33':
      return ui.spousalSketchLi33;
    case 'li_40':
      return ui.spousalSketchLi40;
    case 'lu_33':
      return ui.spousalSketchLu33;
    case 'be_33':
      return ui.spousalSketchBe33;
    case 'it_30':
      return ui.spousalSketchIt30;
    case 'fr_30':
      return ui.spousalSketchFr30;
    case 'nl_30':
      return ui.spousalSketchNl30;
    case 'ie_30':
      return ui.spousalSketchIe30;
    case 'mt_30':
      return ui.spousalSketchMt30;
    case 'uk_30':
      return ui.spousalSketchUk30;
    case 'us_30':
      return ui.spousalSketchUs30;
    case 'ca_30':
      return ui.spousalSketchCa30;
    case 'au_30':
      return ui.spousalSketchAu30;
    case 'es_30':
      return ui.spousalSketchEs30;
    case 'nz_30':
      return ui.spousalSketchNz30;
    case 'dk_30':
      return ui.spousalSketchDk30;
    case 'se_30':
      return ui.spousalSketchSe30;
    case 'no_30':
      return ui.spousalSketchNo30;
    case 'fi_30':
      return ui.spousalSketchFi30;
    case 'is_30':
      return ui.spousalSketchIs30;
    case 'hr_30':
      return ui.spousalSketchHr30;
    case 'ba_30':
      return ui.spousalSketchBa30;
    case 'rs_30':
      return ui.spousalSketchRs30;
    case 'me_30':
      return ui.spousalSketchMe30;
    case 'si_30':
      return ui.spousalSketchSi30;
  }
}

export function ResultPanel({
  result,
  modelId,
  primaryCountry,
  localRegion,
  showMonthly,
  onToggleMonthly,
  childBenefits,
  specialNeeds,
  ageTransitions,
  onToggleChildBenefitsPool,
  isAllIncomesZero,
  onLoadExample,
  locale,
  ui,
}: ResultPanelProps) {
  const legal = getLegalCatalog(locale);
  const jurisdictionKey =
    modelId === 'generic_v1' ? 'generic' : resolveJurisdictionKey(primaryCountry);
  const jurisdiction = getJurisdictionNotice(legal, jurisdictionKey);

  const { childSupport, spousalSupport, parentNetSummaries, parentTotals, currency, warnings, trace, shortfalls } = result;
  const visibleWarnings = warnings.filter(
    (w) => !(modelId === 'generic_v1' && w.code === 'generic_non_binding'),
  );
  const activeAlerts = visibleWarnings.filter((w) => w.severity === 'warning');
  const infoNotes = visibleWarnings.filter((w) => w.severity !== 'warning');
  const declutter = getDeclutterLabels(locale);
  const showChildBenefitsCard =
    childBenefits.items.length > 0 &&
    (modelId !== 'generic_v1' || childBenefits.poolEnabled);
  const fmt = (amount: number) => formatCurrency(amount, locale, currency);
  const sortedPerChild = [...childSupport.perChild].sort((a, b) =>
    compareNaturalId(a.childId, b.childId),
  );
  const hasMultipleChildren = sortedPerChild.length > 1;
  const parentIds = Object.keys(parentTotals).sort(compareNaturalId);
  const hasExtraParents = parentIds.length > 2;
  const betweenChildren = sortedPerChild.filter(
    (c) => !c.obligationOnly && c.payoutMode === 'between_parents',
  );
  const directChildren = sortedPerChild.filter(
    (c) => !c.obligationOnly && c.payoutMode === 'direct_to_child',
  );
  const allObligationOnly =
    sortedPerChild.length > 0 && sortedPerChild.every((c) => c.obligationOnly);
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
        : `${ui.flowBalanced} (${fmt(0)})`;

  const hasMultipleSpousals = spousalSupport.claims.length > 1;

  return (
    <section className="panel" aria-labelledby="result-heading">
      <h2 id="result-heading" className="panel-heading">
        {ui.sectionResult}
      </h2>

      {isAllIncomesZero && childSupport.totalDemand === 0 && onLoadExample && (
        <div className="direct-child-notice empty-start-hint" role="note">
          <span>{ui.emptyStartHint}</span>
          <div className="empty-start-actions">
            <button
              type="button"
              className="btn btn-sm"
              data-example="residenz"
              onClick={() => onLoadExample('residenz')}
            >
              {ui.exampleResidenz}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              data-example="wechselmodell"
              onClick={() => onLoadExample('wechselmodell')}
            >
              {ui.exampleWechselmodell}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              data-example="patchwork"
              onClick={() => onLoadExample('patchwork')}
            >
              {ui.examplePatchwork}
            </button>
          </div>
        </div>
      )}

      {allObligationOnly && (
        <div className="direct-child-notice" role="note">
          {declutter.singleParentObligationNotice.replace(
            '{parent}',
            formatParentName(
              Object.keys(sortedPerChild[0].parentBreakdown)[0] ?? 'parent_a',
              locale,
            ),
          )}
        </div>
      )}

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
              {fmt(childSupport.betweenParentsTransfer?.annualAmount ?? 0)}
            </div>

            {showMonthly && (
              <div className="amount-secondary">
                {ui.monthlySecondaryLabel}:{' '}
                <strong>
                  {fmt(childSupport.betweenParentsTransfer?.monthlyAmount ?? 0)}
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
              {fmt(transfer.annualAmount)}
            </div>
            {showMonthly && (
              <div className="amount-secondary">
                {ui.monthlySecondaryLabel}:{' '}
                <strong>{fmt(transfer.monthlyAmount)}</strong>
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
                    <strong>{fmt(participants[0][1].contribution)}</strong>
                    {showMonthly && (
                      <span>{fmt(participants[0][1].contribution / 12)} {ui.grossNetPerMonthSuffix}</span>
                    )}
                  </div>
                  <div className="flow-arrow" aria-hidden="true">→</div>
                </div>

                <div className="flow-node child-node">{childLabel}</div>

                <div className="direct-child-leg">
                  <div className="flow-arrow" aria-hidden="true">←</div>
                  <div className="direct-leg-amount">
                    <strong>{fmt(participants[1][1].contribution)}</strong>
                    {showMonthly && (
                      <span>{fmt(participants[1][1].contribution / 12)} {ui.grossNetPerMonthSuffix}</span>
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
                      {fmt(info.contribution)}
                      {showMonthly ? ` (${fmt(info.contribution / 12)} ${ui.grossNetPerMonthSuffix})` : ''}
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
                {fmt(child.totalDemand)}
              </div>

              {showMonthly && (
                <div className="amount-secondary">
                  {ui.monthlySecondaryLabel}:{' '}
                  <strong>{fmt(child.totalDemand / 12)}</strong>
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

            {claim.sketchCode && (
              <div className="hint-text">{spousalSketchLabel(claim.sketchCode, ui)}</div>
            )}

            <div className="amount-block">
              <div className="amount-primary" style={{ fontSize: '1.55rem' }}>
                {fmt(claim.transfer?.annualAmount ?? 0)}
              </div>
              {showMonthly && (
                <div className="amount-secondary">
                  {ui.monthlySecondaryLabel}:{' '}
                  <strong>{fmt(claim.transfer?.monthlyAmount ?? 0)}</strong>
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
                {nArrow} {nSummaryText}: {fmt(summary.annualNet)}
                {showMonthly ? ` (${fmt(summary.monthlyNet)} ${ui.grossNetPerMonthSuffix})` : ''}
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
                      {c.obligationOnly
                        ? formatParentName(pIds[0] ?? 'parent_a', locale)
                        : c.payoutMode === 'direct_to_child'
                          ? `→ ${cLabel}`
                          : pIds
                              .map((pid) => `${formatParentName(pid, locale)} ${formatPercent((c.parentBreakdown[pid]?.careShare ?? 0) * 100, locale)}%`)
                              .join(' / ')}
                    </td>
                    <td>
                      {c.obligationOnly
                        ? declutter.singleParentObligationShort
                        : c.payoutMode === 'direct_to_child'
                          ? fmt(c.totalDemand)
                          : c.transfers.length === 0
                            ? fmt(0)
                            : c.transfers
                                .map(
                                  (t) =>
                                    `${t.from.replace('parent_', '').toUpperCase()}→${t.to.replace('parent_', '').toUpperCase()} ${fmt(t.annualAmount)}`,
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
                <td>{fmt(parentTotals[pid].totalChildContribution)}</td>
              </tr>
            ))}
            <tr className="total-row">
              <td>
                {hasExtraParents || hasMultipleChildren
                  ? ui.breakdownTotalDemandMulti
                  : ui.breakdownTotalDemand}
              </td>
              <td>{fmt(childSupport.totalDemand)}</td>
            </tr>
            {!hasExtraParents && !hasMultipleChildren && betweenChildren.length > 0 && (
              <>
                <tr>
                  <td>
                    {`${labelA} (${formatPercent(childSupport.careShareA * 100, locale)} %)`}
                  </td>
                  <td>{fmt(childSupport.expectedByCareA)}</td>
                </tr>
                <tr>
                  <td>
                    {`${labelB} (${formatPercent(childSupport.careShareB * 100, locale)} %)`}
                  </td>
                  <td>{fmt(childSupport.expectedByCareB)}</td>
                </tr>
              </>
            )}
            {showStandardABCard && (
              <tr className="total-row">
                <td>{ui.breakdownDeltaA}</td>
                <td>{fmt(childSupport.deltaA)}</td>
              </tr>
            )}
          </tbody>
        </table>
        {showStandardABCard && (
          <p className="hint-text" style={{ marginTop: 6 }}>
            {`${ui.deltaPositivePrefix}: ${flowAToBText} · ${ui.deltaNegativePrefix}: ${flowBToAText}`}
          </p>
        )}
      </div>

      {sortedPerChild.some((c) => c.chBreakdown !== undefined) && (
        <div className="benefits-card">
          <div className="benefits-card-header">
            <strong>{ui.chBreakdownTitle}</strong>
            <span className="badge badge-model">BGE 147 III 265 · {currency}</span>
          </div>
          <table className="breakdown-table benefits-table">
            <thead>
              <tr>
                <th>{ui.compareMetric}</th>
                <th className="num">{ui.chColBarunterhalt}</th>
                <th className="num">{ui.chColBetreuungsunterhalt}</th>
                <th className="num">{ui.chColSurplus}</th>
              </tr>
            </thead>
            <tbody>
              {sortedPerChild
                .filter((c) => c.chBreakdown !== undefined)
                .map((c) => {
                  const bd = c.chBreakdown!;
                  return (
                    <tr key={`ch-${c.childId}`}>
                      <td>{formatChildName(c.childId, locale)}</td>
                      <td className="num">
                        {fmt(bd.barunterhaltAnnual)}
                        {showMonthly ? (
                          <div className="hint-text">{fmt(bd.barunterhaltAnnual / 12)} {ui.grossNetPerMonthSuffix}</div>
                        ) : null}
                      </td>
                      <td className="num">
                        {fmt(bd.betreuungsunterhaltAnnual)}
                        {showMonthly ? (
                          <div className="hint-text">{fmt(bd.betreuungsunterhaltAnnual / 12)} {ui.grossNetPerMonthSuffix}</div>
                        ) : null}
                      </td>
                      <td className="num">
                        {fmt(bd.surplusShareAnnual)}
                        {showMonthly ? (
                          <div className="hint-text">{fmt(bd.surplusShareAnnual / 12)} {ui.grossNetPerMonthSuffix}</div>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
          {sortedPerChild.some(
            (c) =>
              (c.chBreakdown?.barShortfallAnnual ?? 0) > 0 ||
              (c.chBreakdown?.betreuungShortfallAnnual ?? 0) > 0,
          ) && (
            <p className="hint-text" style={{ margin: 0 }}>
              {ui.chMankoShortfallPrefix}:{' '}
              {sortedPerChild
                .filter(
                  (c) =>
                    (c.chBreakdown?.barShortfallAnnual ?? 0) > 0 ||
                    (c.chBreakdown?.betreuungShortfallAnnual ?? 0) > 0,
                )
                .map((c) => {
                  const bd = c.chBreakdown!;
                  return `${formatChildName(c.childId, locale)} (${ui.chColBarunterhalt}: ${fmt(bd.barShortfallAnnual)}, ${ui.chColBetreuungsunterhalt}: ${fmt(bd.betreuungShortfallAnnual)})`;
                })
                .join(' · ')}
            </p>
          )}
        </div>
      )}

      {shortfalls && shortfalls.length > 0 && (
        <div className="shortfall-box" role="alert">
          <strong>{ui.shortfallTitle}</strong>
          <ul className="issue-list">
            {shortfalls.map((sf) => (
              <li key={sf.parentId}>
                <strong>{formatParentName(sf.parentId, locale)}:</strong>{' '}
                {fmt(sf.availableAnnual)} / {fmt(sf.requiredAnnual)} (−{fmt(sf.shortfallAnnual)})
              </li>
            ))}
          </ul>
        </div>
      )}

      {specialNeeds && specialNeeds.totalAnnual > 0 && (
        <div className="benefits-card">
          <div className="benefits-card-header">
            <strong>{ui.specialNeedsCardTitle}</strong>
            <span className="badge badge-model">{specialNeeds.currency}</span>
          </div>
          <p className="hint-text" style={{ margin: 0 }}>{ui.specialNeedsCardHint}</p>
          <table className="breakdown-table benefits-table">
            <thead>
              <tr>
                <th>{ui.compareMetric}</th>
                <th className="num">{ui.specialNeedsColTotal}</th>
                <th>{ui.specialNeedsColSplit}</th>
              </tr>
            </thead>
            <tbody>
              {specialNeeds.items.map((item) => (
                <tr key={`sn-${item.childId}`}>
                  <td>{formatChildName(item.childId, locale)}</td>
                  <td className="num">
                    {fmt(item.totalAnnual)}
                    {showMonthly ? (
                      <div className="hint-text">{fmt(item.totalMonthly)} {ui.grossNetPerMonthSuffix}</div>
                    ) : null}
                  </td>
                  <td>
                    {item.shares
                      .map((s) => {
                        const name = formatParentName(s.parentId, locale);
                        return `${name} (${formatPercent(s.sharePct, locale)} %): ${fmt(s.annualAmount)}${showMonthly ? ` (${fmt(s.monthlyAmount)} ${ui.grossNetPerMonthSuffix})` : ''}`;
                      })
                      .join(' · ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {specialNeeds.items.length > 1 && (
            <p className="hint-text benefits-totals">
              {ui.specialNeedsTotalsLabel}:{' '}
              {Object.entries(specialNeeds.totalsByParent)
                .sort(([a], [b]) => compareNaturalId(a, b))
                .map(([pid, amt]) => `${formatParentName(pid, locale)}: ${fmt(amt)}`)
                .join(' · ')}{' '}
              ({fmt(specialNeeds.totalAnnual)})
            </p>
          )}
        </div>
      )}

      {showChildBenefitsCard && (
        <div className="benefits-card">
          <div className="benefits-card-header">
            <strong>{ui.benefitsCardTitle}</strong>
            <span className="badge badge-model">
              {childBenefits.country} · {childBenefits.currency}
            </span>
          </div>
          <table className="breakdown-table benefits-table">
            <thead>
              <tr>
                <th>{ui.benefitsColMeasure}</th>
                <th className="num">{ui.benefitsColAnnual}</th>
                <th>{ui.benefitsColRecipient}</th>
              </tr>
            </thead>
            <tbody>
              {childBenefits.items.map((item) => {
                const recipientText = Object.entries(item.payoutShares)
                  .sort(([a], [b]) => compareNaturalId(a, b))
                  .map(([party, share]) => {
                    const name =
                      party === 'child'
                        ? formatChildName(item.childId, locale)
                        : formatParentName(party, locale);
                    return share >= 0.999
                      ? name
                      : `${name} (${formatPercent(share * 100, locale)} %)`;
                  })
                  .join(' · ');
                return (
                  <tr key={`${item.code}-${item.childId}`}>
                    <td>
                      {hasMultipleChildren ? `${formatChildName(item.childId, locale)}: ` : ''}
                      {benefitLabel(item.code, ui, item.originalTerm)}
                    </td>
                    <td className="num">
                      {fmt(item.amountAnnual)}
                      {showMonthly ? (
                        <div className="hint-text">{fmt(item.amountMonthly)} {ui.grossNetPerMonthSuffix}</div>
                      ) : null}
                    </td>
                    <td>{recipientText}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="hint-text benefits-totals">
            {ui.benefitsPayoutTotalsLabel}:{' '}
            {Object.entries(childBenefits.payoutTotalsByParty)
              .sort(([a], [b]) => compareNaturalId(a, b))
              .map(([party, amount]) => {
                const name =
                  party === 'child'
                    ? getChildSingularWord(locale)
                    : formatParentName(party, locale);
                return `${name}: ${fmt(amount)}`;
              })
              .join(' · ')}{' '}
            ({fmt(childBenefits.totalBenefitsAnnual)})
          </p>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={childBenefits.poolEnabled}
              onChange={(e) => onToggleChildBenefitsPool(e.target.checked)}
            />
            <span>{ui.benefitsPoolCheckbox}</span>
          </label>
          <p className="hint-text" style={{ margin: 0 }}>{ui.benefitsPoolHint}</p>

          {childBenefits.poolEnabled && childBenefits.pool && (
            <div className="pool-result-box" role="status">
              <strong>{ui.benefitsPoolResultTitle}</strong>
              <span className="hint-text">
                {ui.benefitsPoolFormulaLabel}:{' '}
                {fmt(childBenefits.pool.totalParentContributionsAnnual)} +{' '}
                {fmt(childBenefits.pool.totalBenefitsAnnual)} ={' '}
                <strong>{fmt(childBenefits.pool.totalPoolAnnual)}</strong>
              </span>
              {childBenefits.pool.interParentTransfers.length === 0 &&
                childBenefits.pool.directChildTransfers.length === 0 && (
                  <div className="pool-transfer-line">
                    {ui.flowBalanced} ({fmt(0)})
                  </div>
                )}
              {childBenefits.pool.interParentTransfers.map((t) => (
                <div key={`pool-${t.from}-${t.to}`} className="pool-transfer-line">
                  <span>{formatFlowArrow(t.from, t.to, locale)}</span>
                  <strong>
                    {fmt(t.annualAmount)}
                    {showMonthly ? ` (${fmt(t.monthlyAmount)} ${ui.grossNetPerMonthSuffix})` : ''}
                  </strong>
                </div>
              ))}
              {childBenefits.pool.directChildTransfers.map((t) => (
                <div key={`pool-direct-${t.from}-${t.to}`} className="pool-transfer-line">
                  <span>{formatFlowArrow(t.from, t.to, locale)}</span>
                  <strong>
                    {fmt(t.annualAmount)}
                    {showMonthly ? ` (${fmt(t.monthlyAmount)} ${ui.grossNetPerMonthSuffix})` : ''}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {ageTransitions && ageTransitions.length > 0 && (
        <div className="direct-child-notice" role="note">
          <strong>{ui.ageTransitionTitle}:</strong>{' '}
          {ageTransitions
            .map((t) => {
              const when =
                t.transitionMonth !== undefined
                  ? `${String(t.transitionMonth).padStart(2, '0')}/${t.transitionYear}`
                  : String(t.transitionYear);
              return `${formatChildName(t.childId, locale)} → ${t.nextAge} ${ui.ageTransitionAgeSuffix} (${ui.ageTransitionFromPrefix} ${when})`;
            })
            .join(' · ')}
        </div>
      )}

      {activeAlerts.length > 0 && (
        <div className="warnings-box" role="note">
          <strong>{ui.warningsTitle}</strong>
          <ul className="issue-list">
            {activeAlerts.map((w, idx) => (
              <li key={`${w.code}-${idx}`}>
                {w.originalTerm ? <em>[{w.originalTerm}] </em> : null}
                {formatRuntimeRulesetWarning(w, locale)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {infoNotes.length > 0 && (
        <details className="country-details legal-notes-details">
          <summary>
            {declutter.legalNotesDetailsTitle} ({infoNotes.length})
          </summary>
          <ul className="issue-list">
            {infoNotes.map((w, idx) => (
              <li key={`${w.code}-${idx}`}>
                {w.originalTerm ? <em>[{w.originalTerm}] </em> : null}
                {formatRuntimeRulesetWarning(w, locale)}
              </li>
            ))}
          </ul>
        </details>
      )}

      {trace.length > 0 && (
        <details className="country-details">
          <summary>{ui.traceTitle}</summary>
          <ul className="trace-list">
            {trace.map((step) => (
              <li key={step.code}>
                <strong>{step.label}</strong>
                {step.value !== undefined ? `: ${fmt(step.value)}` : ''}
                {step.formula ? <span className="hint-text"> ({step.formula})</span> : null}
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="disclaimer-box" role="note">
        <strong>{legal.nonBindingDisclaimer}</strong>
        <span>{modelId === 'generic_v1' ? legal.modelScopeNote : jurisdiction.note}</span>
        <span>{legal.legalScopeNote}</span>
        <div className="jurisdiction-meta">
          {ui.jurisdictionLabel}: {jurisdiction.label} (<code>{modelId}</code>) · {ui.originalTermLabel}:{' '}
          <em>{jurisdiction.originalTerm}</em>
          {' · '}
          <a
            href={getRulesetTableGitHubUrl(modelId)}
            target="_blank"
            rel="noopener noreferrer"
            className="legal-ext-link"
          >
            {ui.tableSourceLinkLabel} ↗
          </a>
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
