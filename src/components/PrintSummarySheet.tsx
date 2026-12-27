import type { NextAgeTransition } from '../domain/ageTransitions';
import type { ChildBenefitCode, ChildBenefitsSummary } from '../domain/childBenefits';
import type { V2RulesetCalculationResult } from '../domain/rulesetAdapter';
import type { SpecialNeedsSummary } from '../domain/specialNeeds';
import {
  getAllV2Children,
  getAllV2Parents,
  type SpousalSketchCode,
  type V2ScenarioPayload,
} from '../domain/v2Types';
import {
  compareNaturalId,
  formatChildName,
  formatFlowArrow,
  formatParentName,
  getChildSingularWord,
} from '../i18n/entityLabels';
import { getJurisdictionNotice, resolveJurisdictionKey } from '../i18n/coreLegalCatalog';
import { getDeclutterLabels } from '../i18n/declutterLabels';
import { formatCurrency, formatPercent, getIntlLocaleTag, type Locale } from '../i18n/locale';
import { formatRuntimeRulesetWarning, getLegalCatalog } from '../i18n/localeLoader';
import type { UiCatalog } from '../i18n/uiCatalog';

interface PrintSummarySheetProps {
  payload: V2ScenarioPayload;
  result: V2RulesetCalculationResult;
  childBenefits: ChildBenefitsSummary;
  specialNeeds?: SpecialNeedsSummary;
  ageTransitions?: readonly NextAgeTransition[];
  primaryCountry: string;
  localRegion?: string;
  localLabel?: string;
  locale: Locale;
  ui: UiCatalog;
  qrDataUrl?: string | null;
  qrTooLong?: boolean;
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

export function PrintSummarySheet({
  payload,
  result,
  childBenefits,
  specialNeeds,
  ageTransitions,
  primaryCountry,
  localRegion,
  localLabel,
  locale,
  ui,
  qrDataUrl,
  qrTooLong,
}: PrintSummarySheetProps) {
  const legal = getLegalCatalog(locale);
  const declutter = getDeclutterLabels(locale);
  const jurisdictionKey =
    payload.modelId === 'generic_v1' ? 'generic' : resolveJurisdictionKey(primaryCountry);
  const jurisdiction = getJurisdictionNotice(legal, jurisdictionKey);
  const visibleWarnings = result.warnings.filter(
    (w) => !(payload.modelId === 'generic_v1' && w.code === 'generic_non_binding'),
  );
  const showChildBenefitsCard =
    childBenefits.items.length > 0 &&
    (payload.modelId !== 'generic_v1' || childBenefits.poolEnabled);
  const fmt = (amount: number) => formatCurrency(amount, locale, result.currency);
  const allParents = getAllV2Parents(payload);
  const allChildren = getAllV2Children(payload);
  const isGeneric = payload.modelId === 'generic_v1';
  const generatedAt = new Intl.DateTimeFormat(getIntlLocaleTag(locale), {
    dateStyle: 'medium',
  }).format(new Date());

  const childTransfers = [
    ...(result.childSupport.interParentTransfers ?? []),
    ...(result.childSupport.directChildTransfers ?? []),
  ];

  return (
    <article className="print-summary-sheet" aria-hidden="true">
      <header className="print-header">
        <div className="print-header-main">
          <h1>{ui.printSheetTitle}</h1>
          <div className="print-meta-line">
            <span>
              <strong>{payload.year}</strong>
            </span>
            <span>
              {payload.modelId} · {primaryCountry} · {result.currency}
            </span>
            {localLabel ? <span>{localLabel}</span> : null}
            {localRegion ? (
              <span>
                {ui.localRegionBadgePrefix}: {localRegion}
              </span>
            ) : null}
          </div>
          <div className="print-date">
            {ui.printGeneratedOn}: {generatedAt}
          </div>
        </div>
        {qrDataUrl ? (
          <div className="print-qr-box">
            <img className="print-qr-img" src={qrDataUrl} alt={ui.printQrCaption} />
            <span className="print-qr-caption">{ui.printQrCaption}</span>
          </div>
        ) : qrTooLong ? (
          <div className="print-qr-note">{ui.printQrTooLongNote}</div>
        ) : null}
      </header>

      <div className="print-grid-2">
        <section className="print-box">
          <h2>{ui.printParentsHeading}</h2>
          <table className="print-table">
            <thead>
              <tr>
                <th>{ui.compareMetric}</th>
                <th className="num">{ui.netAnnualLabel}</th>
                <th className="num">÷ 12</th>
                {isGeneric && <th className="num">%</th>}
              </tr>
            </thead>
            <tbody>
              {allParents.map((p) => (
                <tr key={p.id}>
                  <td>{formatParentName(p.id, locale)}</td>
                  <td className="num">{fmt(p.netAnnual)}</td>
                  <td className="num">{fmt(p.netAnnual / 12)}</td>
                  {isGeneric && <td className="num">{formatPercent(p.pct, locale)} %</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="print-box">
          <h2>{ui.printChildrenHeading}</h2>
          <table className="print-table">
            <thead>
              <tr>
                <th>{ui.compareMetric}</th>
                <th>{ui.printColAge}</th>
                <th>{ui.printColCare}</th>
              </tr>
            </thead>
            <tbody>
              {allChildren.map((ch) => {
                const ageText = ch.birth ?? ch.ageBracket ?? '–';
                const careText =
                  ch.parentIds.length === 1
                    ? `${formatParentName(ch.parentIds[0], locale)} (${declutter.singleParentObligationShort})`
                    : ch.payoutMode === 'direct_to_child'
                      ? ui.directToChildSummary.replace('child_1', formatChildName(ch.id, locale))
                      : ch.parentIds
                          .map((pid) => {
                            const shortLetter = pid.replace('parent_', '').toUpperCase();
                            const pct = formatPercent((ch.parentShares[pid] ?? 0) * 100, locale);
                            return `${shortLetter} ${pct} %`;
                          })
                          .join(' · ');
                return (
                  <tr key={ch.id}>
                    <td>{formatChildName(ch.id, locale)}</td>
                    <td>{ageText}</td>
                    <td>{careText}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>

      <section className="print-result-box">
        <h2>{ui.printResultsHeading}</h2>
        <div className="print-flows">
          {childTransfers.length === 0 ? (
            <div className="print-flow-row">
              <span>{ui.childFlowBadge}</span>
              <strong>
                {ui.flowBalanced} ({fmt(0)})
              </strong>
            </div>
          ) : (
            childTransfers.map((t, idx) => (
              <div key={`${t.from}-${t.to}-${idx}`} className="print-flow-row">
                <span>
                  {ui.childFlowBadge}: {formatFlowArrow(t.from, t.to, locale)}
                </span>
                <strong>
                  {fmt(t.annualAmount)} ({fmt(t.monthlyAmount)} {ui.grossNetPerMonthSuffix})
                </strong>
              </div>
            ))
          )}

          {result.spousalSupport.enabled &&
            result.spousalSupport.claims.map((claim, idx) =>
              claim.transfer ? (
                <div key={`sp-${claim.id}-${idx}`} className="print-flow-row">
                  <span>
                    {ui.spousalFlowTitle}: {formatFlowArrow(claim.transfer.from, claim.transfer.to, locale)}
                    {claim.sketchCode ? ` (${spousalSketchLabel(claim.sketchCode, ui)})` : ''}
                  </span>
                  <strong>
                    {fmt(claim.transfer.annualAmount)} ({fmt(claim.transfer.monthlyAmount)} {ui.grossNetPerMonthSuffix})
                  </strong>
                </div>
              ) : null,
            )}
        </div>

        {result.shortfalls && result.shortfalls.length > 0 && (
          <div className="print-shortfall">
            <strong>{ui.shortfallTitle}:</strong>{' '}
            {result.shortfalls
              .map(
                (sf) =>
                  `${formatParentName(sf.parentId, locale)}: ${fmt(sf.availableAnnual)} / ${fmt(sf.requiredAnnual)} (−${fmt(sf.shortfallAnnual)})`,
              )
              .join(' · ')}
          </div>
        )}
      </section>

      {result.childSupport.perChild.some((c) => c.chBreakdown !== undefined) && (
        <section className="print-box">
          <h2>{ui.chBreakdownTitle}</h2>
          <table className="print-table">
            <thead>
              <tr>
                <th>{ui.compareMetric}</th>
                <th className="num">{ui.chColBarunterhalt}</th>
                <th className="num">{ui.chColBetreuungsunterhalt}</th>
                <th className="num">{ui.chColSurplus}</th>
              </tr>
            </thead>
            <tbody>
              {[...result.childSupport.perChild]
                .filter((c) => c.chBreakdown !== undefined)
                .sort((a, b) => compareNaturalId(a.childId, b.childId))
                .map((c) => {
                  const bd = c.chBreakdown!;
                  return (
                    <tr key={`pch-${c.childId}`}>
                      <td>{formatChildName(c.childId, locale)}</td>
                      <td className="num">
                        {fmt(bd.barunterhaltAnnual)} ({fmt(bd.barunterhaltAnnual / 12)} {ui.grossNetPerMonthSuffix})
                      </td>
                      <td className="num">
                        {fmt(bd.betreuungsunterhaltAnnual)} ({fmt(bd.betreuungsunterhaltAnnual / 12)} {ui.grossNetPerMonthSuffix})
                      </td>
                      <td className="num">
                        {fmt(bd.surplusShareAnnual)} ({fmt(bd.surplusShareAnnual / 12)} {ui.grossNetPerMonthSuffix})
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
          {result.childSupport.perChild.some(
            (c) =>
              (c.chBreakdown?.barShortfallAnnual ?? 0) > 0 ||
              (c.chBreakdown?.betreuungShortfallAnnual ?? 0) > 0,
          ) && (
            <div className="print-shortfall">
              <strong>{ui.chMankoShortfallPrefix}:</strong>{' '}
              {[...result.childSupport.perChild]
                .filter(
                  (c) =>
                    (c.chBreakdown?.barShortfallAnnual ?? 0) > 0 ||
                    (c.chBreakdown?.betreuungShortfallAnnual ?? 0) > 0,
                )
                .sort((a, b) => compareNaturalId(a.childId, b.childId))
                .map((c) => {
                  const bd = c.chBreakdown!;
                  return `${formatChildName(c.childId, locale)} (${ui.chColBarunterhalt}: ${fmt(bd.barShortfallAnnual)}, ${ui.chColBetreuungsunterhalt}: ${fmt(bd.betreuungShortfallAnnual)})`;
                })
                .join(' · ')}
            </div>
          )}
        </section>
      )}

      {specialNeeds && specialNeeds.totalAnnual > 0 && (
        <section className="print-box">
          <h2>
            {ui.specialNeedsCardTitle} ({specialNeeds.currency})
          </h2>
          <table className="print-table">
            <thead>
              <tr>
                <th>{ui.compareMetric}</th>
                <th className="num">{ui.specialNeedsColTotal}</th>
                <th className="num">÷ 12</th>
                <th>{ui.specialNeedsColSplit}</th>
              </tr>
            </thead>
            <tbody>
              {specialNeeds.items.map((item) => (
                <tr key={`psn-${item.childId}`}>
                  <td>{formatChildName(item.childId, locale)}</td>
                  <td className="num">{fmt(item.totalAnnual)}</td>
                  <td className="num">{fmt(item.totalMonthly)}</td>
                  <td>
                    {item.shares
                      .map(
                        (s) =>
                          `${formatParentName(s.parentId, locale)} (${formatPercent(s.sharePct, locale)} %): ${fmt(s.annualAmount)}`,
                      )
                      .join(' · ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {specialNeeds.items.length > 1 && (
            <div className="print-totals-line">
              {ui.specialNeedsTotalsLabel}:{' '}
              {Object.entries(specialNeeds.totalsByParent)
                .sort(([a], [b]) => compareNaturalId(a, b))
                .map(([pid, amt]) => `${formatParentName(pid, locale)}: ${fmt(amt)}`)
                .join(' · ')}{' '}
              ({fmt(specialNeeds.totalAnnual)})
            </div>
          )}
        </section>
      )}

      {showChildBenefitsCard && (
        <section className="print-box">
          <h2>
            {ui.benefitsCardTitle} ({childBenefits.country} · {childBenefits.currency})
          </h2>
          <table className="print-table">
            <thead>
              <tr>
                <th>{ui.benefitsColMeasure}</th>
                <th className="num">{ui.benefitsColAnnual}</th>
                <th className="num">÷ 12</th>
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
                      {allChildren.length > 1 ? `${formatChildName(item.childId, locale)}: ` : ''}
                      {benefitLabel(item.code, ui, item.originalTerm)}
                    </td>
                    <td className="num">{fmt(item.amountAnnual)}</td>
                    <td className="num">{fmt(item.amountMonthly)}</td>
                    <td>{recipientText}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="print-totals-line">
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
          </div>

          {childBenefits.poolEnabled && childBenefits.pool && (
            <div className="print-pool-box">
              <strong>{ui.benefitsPoolResultTitle}:</strong>{' '}
              <span>
                {ui.benefitsPoolFormulaLabel}:{' '}
                {fmt(childBenefits.pool.totalParentContributionsAnnual)} +{' '}
                {fmt(childBenefits.pool.totalBenefitsAnnual)} ={' '}
                <strong>{fmt(childBenefits.pool.totalPoolAnnual)}</strong>
              </span>
              {childBenefits.pool.interParentTransfers.map((t, idx) => (
                <div key={`pp-${idx}`} className="print-flow-row">
                  <span>{formatFlowArrow(t.from, t.to, locale)}</span>
                  <strong>
                    {fmt(t.annualAmount)} ({fmt(t.monthlyAmount)} {ui.grossNetPerMonthSuffix})
                  </strong>
                </div>
              ))}
              {childBenefits.pool.directChildTransfers.map((t, idx) => (
                <div key={`pd-${idx}`} className="print-flow-row">
                  <span>{formatFlowArrow(t.from, t.to, locale)}</span>
                  <strong>
                    {fmt(t.annualAmount)} ({fmt(t.monthlyAmount)} {ui.grossNetPerMonthSuffix})
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {ageTransitions && ageTransitions.length > 0 && (
        <section className="print-box">
          <h2>{ui.ageTransitionTitle}</h2>
          <p style={{ margin: 0, fontSize: '0.85rem' }}>
            {ageTransitions
              .map((t) => {
                const when =
                  t.transitionMonth !== undefined
                    ? `${String(t.transitionMonth).padStart(2, '0')}/${t.transitionYear}`
                    : String(t.transitionYear);
                return `${formatChildName(t.childId, locale)} → ${t.nextAge} ${ui.ageTransitionAgeSuffix} (${ui.ageTransitionFromPrefix} ${when})`;
              })
              .join(' · ')}
          </p>
        </section>
      )}

      {visibleWarnings.length > 0 && (
        <section className="print-box">
          <h2>{ui.warningsTitle}</h2>
          <ul className="print-warnings">
            {visibleWarnings.map((w, idx) => (
              <li key={`${w.code}-${idx}`}>
                {w.originalTerm ? <em>[{w.originalTerm}] </em> : null}
                {formatRuntimeRulesetWarning(w, locale)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="print-disclaimer">
        <strong>{legal.nonBindingDisclaimer}</strong>
        <div>{legal.legalScopeNote}</div>
        <div>
          {ui.jurisdictionLabel}: {jurisdiction.label} (<code>{payload.modelId}</code>) ·{' '}
          {ui.printPrivateExcludedNote}
        </div>
      </footer>
    </article>
  );
}
