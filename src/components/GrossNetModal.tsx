import { useMemo, useRef, useState } from 'react';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { GROSS_NET_TABLES_GITHUB_URL } from '../domain/rulesets/tableMeta';
import {
  exportPrivateGrossNetJson,
  importPrivateGrossNetJson,
} from '../domain/grossNet/codec';
import { calculateGrossNet } from '../domain/grossNet/engine';
import {
  ALL_GROSS_NET_COUNTRIES,
  convertCurrencyAmount,
  createGrossNetPosition,
  currencyForCountry,
  defaultAtReliefs,
  defaultChReliefs,
  defaultDeReliefs,
  defaultPositionConfig,
  GROSS_NET_POSITION_CURRENCIES,
  MAX_GROSS_NET_POSITIONS,
  resolveAllFxRatesToEur,
  type AtFamilienbonusMode,
  type ChAgeBand,
  type DeTaxClass,
  type DeWorkExpensesMode,
  type GrossNetAmountBasis,
  type GrossNetCountry,
  type GrossNetForeignCurrency,
  type GrossNetInput,
  type GrossNetPosition,
  type GrossNetPositionCurrency,
  type GrossNetPositionKind,
  type GrossNetScenarioContext,
} from '../domain/grossNet/types';
import {
  fetchEcbLatestRate,
  fetchEcbYearAverageRate,
  type EcbFxQuote,
} from '../services/ecbFxRates';
import { formatParentName } from '../i18n/entityLabels';
import { formatCurrency, getIntlLocaleTag, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';
import { formatRuntimeRulesetWarning } from '../i18n/localeLoader';
import { getGrossNetForeignHint } from '../i18n/grossNetForeignHint';
import { WheelNumberInput, WheelOptionalNumberInput } from './WheelNumberInput';

interface GrossNetModalProps {
  context: GrossNetScenarioContext;
  initialInput: GrossNetInput;
  hasSavedRecord: boolean;
  locale: Locale;
  ui: UiCatalog;
  onSaveInput: (input: GrossNetInput) => void;
  onDeletePrivate: () => void;
  onApplyNet: (netAnnual: number, input: GrossNetInput) => void;
  onClose: () => void;
}

const POSITION_KIND_ORDER: readonly GrossNetPositionKind[] = [
  'employed',
  'self_employed',
  'childcare_benefit',
  'unemployment_benefit',
  'other_taxable',
  'other_net',
];

function kindLabel(kind: GrossNetPositionKind, ui: UiCatalog): string {
  switch (kind) {
    case 'employed':
      return ui.gnKindEmployed;
    case 'self_employed':
      return ui.gnKindSelfEmployed;
    case 'childcare_benefit':
      return ui.gnKindChildcare;
    case 'unemployment_benefit':
      return ui.gnKindUnemployment;
    case 'other_taxable':
      return ui.gnKindOtherTaxable;
    case 'other_net':
      return ui.gnKindOtherNet;
  }
}

function formatMultiplier(m: number): string {
  return Number.isInteger(m) ? `${m}×` : `${String(m).replace('.', ',')}×`;
}

function formatPct(pct: number, locale: Locale): string {
  return `${pct.toLocaleString(getIntlLocaleTag(locale), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} %`;
}

export function GrossNetModal({
  context,
  initialInput,
  hasSavedRecord,
  locale,
  ui,
  onSaveInput,
  onDeletePrivate,
  onApplyNet,
  onClose,
}: GrossNetModalProps) {
  const [input, setInput] = useState<GrossNetInput>(initialInput);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [fxLoadingMap, setFxLoadingMap] = useState<Partial<Record<GrossNetForeignCurrency, boolean>>>({});
  const [fxQuoteMap, setFxQuoteMap] = useState<Partial<Record<GrossNetForeignCurrency, EcbFxQuote>>>({});
  const [fxErrorMap, setFxErrorMap] = useState<Partial<Record<GrossNetForeignCurrency, string>>>({});
  const fileRef = useRef<HTMLInputElement | null>(null);
  const dirtyRef = useRef(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  const result = useMemo(
    () => calculateGrossNet(input, context.localRegion),
    [input, context.localRegion],
  );
  const fmt = (amount: number) => formatCurrency(amount, locale, result.currency);
  const fmtScenario = (amount: number) => formatCurrency(amount, locale, context.currency);
  const fxRates = resolveAllFxRatesToEur(input);
  const calcCurrency = currencyForCountry(input.country);
  const needsScenarioConversion = result.currency !== context.currency;
  const activeFxCurrencies: GrossNetForeignCurrency[] = ([
    'CHF',
    'USD',
    'GBP',
    'CAD',
    'AUD',
    'NZD',
    'DKK',
    'SEK',
    'NOK',
    'ISK',
    'BAM',
    'RSD',
    'PLN',
    'CZK',
    'HUF',
    'RON',
  ] as const).filter(
    (cur) => {
      if (input.positions.some((p) => (p.currency ?? calcCurrency) === cur && cur !== calcCurrency)) {
        return true;
      }
      if (needsScenarioConversion && context.currency === cur) {
        return true;
      }
      if (cur === 'CHF') {
        if (needsScenarioConversion) return true;
        if (
          calcCurrency === 'CHF' &&
          input.positions.some((p) => (p.currency ?? calcCurrency) !== 'CHF')
        ) {
          return true;
        }
      }
      return false;
    },
  );
  const showFxControl = activeFxCurrencies.length > 0;
  const convertedMaintenanceNet = convertCurrencyAmount(
    result.maintenanceNetAnnual,
    result.currency,
    context.currency,
    fxRates,
  );
  const convertedActualNet = convertCurrencyAmount(
    result.actualNetAnnual,
    result.currency,
    context.currency,
    fxRates,
  );
  const parentLabel = formatParentName(context.parentId, locale);

  const updateInput = (updater: (prev: GrossNetInput) => GrossNetInput) => {
    dirtyRef.current = true;
    setInput((prev) => updater(prev));
  };

  const handleClose = () => {
    if (dirtyRef.current) {
      onSaveInput(input);
    }
    onClose();
  };

  useDialogFocus(dialogRef, handleClose);

  const at = input.at ?? defaultAtReliefs(context);
  const de = input.de ?? defaultDeReliefs(context);
  const ch = input.ch ?? defaultChReliefs(context);
  const hasSelfEmployedGross = input.positions.some(
    (p) => p.kind === 'self_employed' && p.basis === 'gross',
  );
  const canAddMore = input.positions.length < MAX_GROSS_NET_POSITIONS;
  const hasNetDifference = Math.abs(result.actualNetAnnual - result.maintenanceNetAnnual) >= 0.01;

  const updatePosition = (id: string, patch: Partial<GrossNetPosition>) => {
    updateInput((prev) => ({
      ...prev,
      positions: prev.positions.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const handleAddPosition = (kind: GrossNetPositionKind) => {
    if (!canAddMore) return;
    updateInput((prev) => ({
      ...prev,
      positions: [
        ...prev.positions,
        createGrossNetPosition(
          kind,
          prev.country,
          prev.positions.map((p) => p.id),
        ),
      ],
    }));
  };

  const handleRemovePosition = (id: string) => {
    if (input.positions.length <= 1) return;
    updateInput((prev) => ({
      ...prev,
      positions: prev.positions.filter((p) => p.id !== id),
    }));
  };

  const canFetchYearAvg = input.year >= 1999 && input.year < new Date().getFullYear();

  const handleFetchEcbRate = async (
    currency: GrossNetForeignCurrency,
    kind: 'latest' | 'year_average',
  ) => {
    setFxLoadingMap((prev) => ({ ...prev, [currency]: true }));
    setFxErrorMap((prev) => ({ ...prev, [currency]: undefined }));
    const res =
      kind === 'latest'
        ? await fetchEcbLatestRate(currency, 'EUR')
        : await fetchEcbYearAverageRate(currency, 'EUR', input.year);
    setFxLoadingMap((prev) => ({ ...prev, [currency]: false }));
    if (!res.ok) {
      setFxErrorMap((prev) => ({ ...prev, [currency]: res.error }));
      return;
    }
    setFxQuoteMap((prev) => ({ ...prev, [currency]: res.quote }));
    updateInput((prev) =>
      currency === 'CHF'
        ? { ...prev, chfToEurRate: res.quote.rate }
        : {
            ...prev,
            fxRatesToEur: {
              ...prev.fxRatesToEur,
              [currency]: res.quote.rate,
            },
          },
    );
  };

  const handleCountryChange = (nextCountry: GrossNetCountry) => {
    updateInput((prev) => ({ ...prev, country: nextCountry }));
  };

  const handleExportPrivate = () => {
    const json = exportPrivateGrossNetJson(input, true);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sharesketch-gross-net-private-${context.parentId}-${input.year}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onSaveInput(input);
    dirtyRef.current = false;
    setStatus({ tone: 'ok', text: ui.grossNetStatusExported });
  };

  const handleValidateAndLoad = (raw: string) => {
    const parsed = importPrivateGrossNetJson(raw);
    if (!parsed.ok) {
      setStatus({
        tone: 'error',
        text: `${ui.importErrorPrefix} ${parsed.issues.map((i) => i.message).join('; ')}`,
      });
      return;
    }
    setInput(parsed.input);
    onSaveInput(parsed.input);
    dirtyRef.current = false;
    setImportText('');
    setShowImport(false);
    setStatus({ tone: 'ok', text: ui.grossNetStatusImported });
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    void file.text().then((text) => {
      setImportText(text);
      handleValidateAndLoad(text);
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gross-net-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div ref={dialogRef} tabIndex={-1} className="modal-card modal-card-wide gross-net-modal">
        <div className="modal-header">
          <div>
            <h2 id="gross-net-modal-title">
              {ui.grossNetModalTitle} — {parentLabel}
            </h2>
            <p className="modal-subtitle">{ui.gnPrivacyOneLine}</p>
          </div>
          <div className="gross-net-badges">
            <select
              className="gn-country-select"
              aria-label={ui.grossNetCountryLabel}
              value={input.country}
              onChange={(e) => handleCountryChange(e.target.value as GrossNetCountry)}
            >
              <optgroup label={ui.modelGroupDach}>
                <option value="AT">AT · EUR</option>
                <option value="DE">DE · EUR</option>
                <option value="CH">CH · CHF</option>
                <option value="LI">LI · CHF</option>
              </optgroup>
              <optgroup label={ui.modelGroupEurope}>
                <option value="BE">BE · EUR</option>
                <option value="DK">DK · DKK</option>
                <option value="ES">ES · EUR</option>
                <option value="FI">FI · EUR</option>
                <option value="FR">FR · EUR</option>
                <option value="HR">HR · EUR</option>
                <option value="IE">IE · EUR</option>
                <option value="IS">IS · ISK</option>
                <option value="IT">IT · EUR</option>
                <option value="LU">LU · EUR</option>
                <option value="ME">ME · EUR</option>
                <option value="MT">MT · EUR</option>
                <option value="NL">NL · EUR</option>
                <option value="NO">NO · NOK</option>
                <option value="BA">BA · BAM</option>
                <option value="RS">RS · RSD</option>
                <option value="SE">SE · SEK</option>
                <option value="SI">SI · EUR</option>
                <option value="CZ">CZ · CZK</option>
                <option value="HU">HU · HUF</option>
                <option value="PL">PL · PLN</option>
                <option value="SK">SK · EUR</option>
                <option value="BG">BG · EUR</option>
                <option value="CY">CY · EUR</option>
                <option value="EE">EE · EUR</option>
                <option value="GR">GR · EUR</option>
                <option value="LT">LT · EUR</option>
                <option value="LV">LV · EUR</option>
                <option value="PT">PT · EUR</option>
                <option value="RO">RO · RON</option>
                <option value="UK">UK · GBP</option>
              </optgroup>
              <optgroup label={ui.modelGroupGlobal}>
                <option value="AU">AU · AUD</option>
                <option value="CA">CA · CAD</option>
                <option value="NZ">NZ · NZD</option>
                <option value="US">US · USD</option>
              </optgroup>
            </select>
            <span className="badge badge-model">{result.tableYear}</span>
            {context.localRegion && (
              <span className="badge badge-local">{context.localRegion}</span>
            )}
          </div>
        </div>

        {status && (
          <div className={`status-banner ${status.tone}`} role="status">
            <span>{status.text}</span>
            <button
              type="button"
              className="banner-dismiss"
              aria-label="Dismiss"
              onClick={() => setStatus(null)}
            >
              ×
            </button>
          </div>
        )}

        {context.scenarioCountry &&
          context.scenarioCountry !== 'GB' &&
          !ALL_GROSS_NET_COUNTRIES.includes(context.scenarioCountry as GrossNetCountry) && (
            <div className="direct-child-notice" role="note">
              {ui.gnApproxCountryNotice
                .replace('{country}', context.scenarioCountry)
                .replace('{engine}', input.country)}
            </div>
          )}

        <section className="gn-positions-section" aria-label={ui.gnPositionsHeading}>
          <div className="gn-section-title-row">
            <h3>{ui.gnPositionsHeading}</h3>
            <span className="hint-text">{ui.gnPositionsHint}</span>
          </div>

          <div className="gn-positions-list">
            {input.positions.map((pos) => {
              const isFixedNet = pos.kind === 'other_net';
              const posCurrency: GrossNetPositionCurrency = pos.currency ?? calcCurrency;
              const rawYear = pos.amount * pos.multiplier;
              return (
                <div key={pos.id} className="gn-position-row">
                  <div className="gn-pos-top">
                    <select
                      className="gn-pos-kind"
                      aria-label={ui.gnPositionTypeLabel}
                      value={pos.kind}
                      onChange={(e) => {
                        const nextKind = e.target.value as GrossNetPositionKind;
                        const def = defaultPositionConfig(nextKind, input.country);
                        updatePosition(pos.id, {
                          kind: nextKind,
                          basis: nextKind === 'other_net' ? 'net' : def.basis,
                          multiplier: def.multiplier,
                        });
                      }}
                    >
                      {POSITION_KIND_ORDER.map((k) => (
                        <option key={k} value={k}>
                          {kindLabel(k, ui)}
                        </option>
                      ))}
                    </select>

                    <div className="segmented-toggle gn-basis-toggle" role="group" aria-label="Gross or net">
                      {(['gross', 'net'] as GrossNetAmountBasis[]).map((basis) => (
                        <button
                          key={basis}
                          type="button"
                          disabled={isFixedNet && basis === 'gross'}
                          className={pos.basis === basis ? 'active' : ''}
                          aria-pressed={pos.basis === basis}
                          onClick={() => updatePosition(pos.id, { basis })}
                        >
                          {basis === 'gross' ? ui.gnBasisGross : ui.gnBasisNet}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="btn btn-sm gn-remove-btn"
                      disabled={input.positions.length <= 1}
                      aria-label={ui.gnBtnRemovePosition}
                      title={ui.gnBtnRemovePosition}
                      onClick={() => handleRemovePosition(pos.id)}
                    >
                      ×
                    </button>
                  </div>

                  <div className="gn-pos-bottom">
                    <div className="field">
                      <label htmlFor={`gn-amt-${pos.id}`}>{ui.gnFieldAmountLabel}</label>
                      <WheelNumberInput
                        id={`gn-amt-${pos.id}`}
                        min={0}
                        step={100}
                        shiftStep={500}
                        decimals={2}
                        value={pos.amount}
                        onValueChange={(next) => updatePosition(pos.id, { amount: next })}
                      />
                    </div>

                    <div className="field">
                      <label htmlFor={`gn-cur-${pos.id}`}>{ui.scenarioCurrencyLabel}</label>
                      <select
                        id={`gn-cur-${pos.id}`}
                        className="gn-pos-currency"
                        value={posCurrency}
                        onChange={(e) => {
                          const nextCur = e.target.value as GrossNetPositionCurrency;
                          updatePosition(pos.id, {
                            currency: nextCur === calcCurrency ? undefined : nextCur,
                          });
                        }}
                      >
                        {GROSS_NET_POSITION_CURRENCIES.map((cur) => (
                          <option key={cur} value={cur}>
                            {cur}
                          </option>
                        ))}
                      </select>
                    </div>

                    <span className="gn-times" aria-hidden="true">×</span>

                    <div className="field">
                      <label htmlFor={`gn-mult-${pos.id}`}>{ui.gnFieldMultiplierLabel}</label>
                      <WheelNumberInput
                        id={`gn-mult-${pos.id}`}
                        min={0}
                        max={36}
                        step={1}
                        decimals={2}
                        value={pos.multiplier}
                        onValueChange={(next) =>
                          updatePosition(pos.id, { multiplier: Math.min(36, Math.max(0, next)) })
                        }
                      />
                    </div>

                    <span className="gn-raw-year">= {formatCurrency(rawYear, locale, posCurrency)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {canAddMore && (
            <div className="gn-quick-add">
              <span className="hint-text">{ui.gnAddPositionLabel}</span>
              <button type="button" className="btn btn-sm" onClick={() => handleAddPosition('employed')}>
                + {ui.gnKindEmployed}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => handleAddPosition('self_employed')}>
                + {ui.gnKindSelfEmployed}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => handleAddPosition('childcare_benefit')}>
                + {ui.gnQuickAddChildcare}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => handleAddPosition('unemployment_benefit')}>
                + {ui.gnQuickAddUnemployment}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => handleAddPosition('other_net')}>
                + {ui.gnKindOtherNet}
              </button>
            </div>
          )}

          <p className="hint-text" style={{ margin: '4px 0 0' }}>
            {getGrossNetForeignHint(locale)}
          </p>

          {showFxControl && (
            <div className="gn-fx-box">
              {activeFxCurrencies.map((cur) => {
                const isLoading = Boolean(fxLoadingMap[cur]);
                const quote = fxQuoteMap[cur];
                const err = fxErrorMap[cur];
                return (
                  <div key={cur} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <div className="gn-fx-row">
                      <label htmlFor={`gn-fx-rate-${cur}`}>1 {cur} =</label>
                      <WheelNumberInput
                        id={`gn-fx-rate-${cur}`}
                        min={0.0001}
                        max={20}
                        step={fxRates[cur] < 0.05 ? 0.0005 : 0.01}
                        decimals={4}
                        value={fxRates[cur]}
                        onValueChange={(next) => {
                          const clamped = Math.min(20, Math.max(0.0001, next));
                          setFxQuoteMap((prev) => ({ ...prev, [cur]: undefined }));
                          setFxErrorMap((prev) => ({ ...prev, [cur]: undefined }));
                          updateInput((prev) =>
                            cur === 'CHF'
                              ? { ...prev, chfToEurRate: clamped }
                              : {
                                  ...prev,
                                  fxRatesToEur: {
                                    ...prev.fxRatesToEur,
                                    [cur]: clamped,
                                  },
                                },
                          );
                        }}
                      />
                      <span>EUR</span>
                      <div className="gn-fx-buttons">
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={isLoading}
                          onClick={() => {
                            void handleFetchEcbRate(cur, 'latest');
                          }}
                        >
                          {isLoading ? ui.gnFxLoading : ui.gnBtnFetchEcbLatest}
                        </button>
                        {canFetchYearAvg && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            disabled={isLoading}
                            onClick={() => {
                              void handleFetchEcbRate(cur, 'year_average');
                            }}
                          >
                            {ui.gnBtnFetchEcbYearAvg} {input.year}
                          </button>
                        )}
                      </div>
                    </div>
                    <span className="hint-text gn-fx-meta">
                      {err
                        ? `${ui.gnFxFetchErrorPrefix} ${err}`
                        : quote
                          ? quote.kind === 'latest'
                            ? `${ui.gnFxQuoteLatestPrefix} ${quote.asOf} (${quote.source})`
                            : `${ui.gnFxQuoteAvgPrefix} ${quote.asOf} (${quote.source})`
                          : ui.gnFxOptInHint}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="gn-overview-section" aria-label={ui.gnOverviewHeading}>
          <h3>{ui.gnOverviewHeading}</h3>
          <table className="gn-overview-table">
            <thead>
              <tr>
                <th>{ui.gnColPosition}</th>
                <th className="num">{ui.gnColShare}</th>
                <th className="num">{ui.gnColNetYear}</th>
                <th className="num">{ui.gnColNetMonth}</th>
              </tr>
            </thead>
            <tbody>
              {result.positionResults.map((pr) => (
                <tr key={pr.id}>
                  <td>
                    {kindLabel(pr.kind, ui)}{' '}
                    <span className="hint-text">
                      ({pr.basis === 'gross' ? ui.gnBasisGross : ui.gnBasisNet}, {formatMultiplier(pr.multiplier)})
                    </span>
                  </td>
                  <td className="num">{formatPct(pr.sharePct, locale)}</td>
                  <td className="num">{fmt(pr.netContributionAnnual)}</td>
                  <td className="num">{fmt(pr.netContributionMonthly)}</td>
                </tr>
              ))}
              {input.customMaintenanceAdjustmentAnnual !== 0 && (
                <tr>
                  <td>{ui.grossNetStepCustomMaintAdj}</td>
                  <td className="num">–</td>
                  <td className="num">{fmt(input.customMaintenanceAdjustmentAnnual)}</td>
                  <td className="num">{fmt(input.customMaintenanceAdjustmentAnnual / 12)}</td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                <td>{ui.gnOverviewTotalLabel}</td>
                <td className="num">{result.maintenanceNetAnnual > 0 ? formatPct(100, locale) : formatPct(0, locale)}</td>
                <td className="num">{fmt(result.maintenanceNetAnnual)}</td>
                <td className="num">{fmt(result.maintenanceNetMonthly)}</td>
              </tr>
            </tfoot>
          </table>

          {hasNetDifference && (
            <p className="gn-actual-note">
              {ui.gnActualNetInline}: <strong>{fmt(result.actualNetAnnual)}</strong> {ui.grossNetPerYearSuffix}{' '}
              ({fmt(result.actualNetMonthly)} {ui.grossNetPerMonthSuffix})
            </p>
          )}

          {needsScenarioConversion && (
            <p className="gn-fx-convert-note">
              {ui.gnConvertToScenarioLabel} ({context.currency}):{' '}
              <strong>{fmt(result.maintenanceNetAnnual)}</strong> →{' '}
              <strong>{fmtScenario(convertedMaintenanceNet)}</strong>
            </p>
          )}

          {result.warnings.length > 0 && (
            <ul className="gross-net-warnings">
              {result.warnings.map((w, idx) => (
                <li key={`${w.code}-${idx}`}>
                  {w.originalTerm ? <strong>{w.originalTerm}: </strong> : null}
                  {formatRuntimeRulesetWarning(w, locale)}
                </li>
              ))}
            </ul>
          )}
        </section>

        <details className="gross-net-details" open={false}>
          <summary>{ui.grossNetReliefsTitle}</summary>
          <div className="gross-net-details-body">
            {input.country === 'AT' && (
              <div className="gross-net-grid-2">
                <div className="field">
                  <label htmlFor="gn-at-fabo">{ui.grossNetAtFaboModeLabel}</label>
                  <select
                    id="gn-at-fabo"
                    value={at.familienbonusMode}
                    onChange={(e) =>
                      updateInput((prev) => ({
                        ...prev,
                        at: { ...at, familienbonusMode: e.target.value as AtFamilienbonusMode },
                      }))
                    }
                  >
                    <option value="none">{ui.grossNetAtFaboNone}</option>
                    <option value="half">{ui.grossNetAtFaboHalf}</option>
                    <option value="full">{ui.grossNetAtFaboFull}</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="gn-at-uhab">{ui.grossNetAtUhabChildrenLabel}</label>
                  <WheelNumberInput
                    id="gn-at-uhab"
                    min={0}
                    max={20}
                    step={1}
                    value={at.unterhaltsabsetzbetragChildren}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        at: { ...at, unterhaltsabsetzbetragChildren: Math.round(next) },
                      }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="gn-at-u18">{ui.grossNetAtChildrenU18Label}</label>
                  <WheelNumberInput
                    id="gn-at-u18"
                    min={0}
                    max={20}
                    step={1}
                    value={at.childrenUnder18}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        at: { ...at, childrenUnder18: Math.round(next) },
                      }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="gn-at-18p">{ui.grossNetAtChildren18PlusLabel}</label>
                  <WheelNumberInput
                    id="gn-at-18p"
                    min={0}
                    max={20}
                    step={1}
                    value={at.children18Plus}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        at: { ...at, children18Plus: Math.round(next) },
                      }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="gn-at-pendler">{ui.grossNetAtPendlerpauschaleLabel}</label>
                  <WheelNumberInput
                    id="gn-at-pendler"
                    min={0}
                    step={100}
                    value={at.pendlerpauschaleAnnual}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        at: { ...at, pendlerpauschaleAnnual: next },
                      }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="gn-at-peuro">{ui.grossNetAtPendlereuroLabel}</label>
                  <WheelNumberInput
                    id="gn-at-peuro"
                    min={0}
                    step={10}
                    value={at.pendlereuroAnnual}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        at: { ...at, pendlereuroAnnual: next },
                      }))
                    }
                  />
                </div>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={at.singleParentCredit}
                    onChange={(e) =>
                      updateInput((prev) => ({
                        ...prev,
                        at: { ...at, singleParentCredit: e.target.checked },
                      }))
                    }
                  />
                  <span>{ui.grossNetAtSingleParentLabel}</span>
                </label>
                {hasSelfEmployedGross && (
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={at.grundfreibetragEnabled}
                      onChange={(e) =>
                        updateInput((prev) => ({
                          ...prev,
                          at: { ...at, grundfreibetragEnabled: e.target.checked },
                        }))
                      }
                    />
                    <span>{ui.grossNetAtGrundfreibetragLabel}</span>
                  </label>
                )}
                <div className="field">
                  <label htmlFor="gn-at-custom-sv">{ui.grossNetAtCustomSvLabel}</label>
                  <WheelOptionalNumberInput
                    id="gn-at-custom-sv"
                    min={0}
                    step={100}
                    placeholder="auto"
                    value={at.customSvAnnual}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        at: {
                          ...at,
                          customSvAnnual: next === undefined ? undefined : Math.max(0, next),
                        },
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {input.country === 'DE' && (
              <div className="gross-net-grid-2">
                <div className="field">
                  <label htmlFor="gn-de-class">{ui.grossNetDeTaxClassLabel}</label>
                  <select
                    id="gn-de-class"
                    value={de.taxClass}
                    onChange={(e) =>
                      updateInput((prev) => ({
                        ...prev,
                        de: { ...de, taxClass: e.target.value as DeTaxClass },
                      }))
                    }
                  >
                    {(['I', 'II', 'III', 'IV', 'V'] as DeTaxClass[]).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                {de.taxClass === 'II' && (
                  <div className="field">
                    <label htmlFor="gn-de-spc">{ui.grossNetDeSingleParentChildrenLabel}</label>
                    <WheelNumberInput
                      id="gn-de-spc"
                      min={1}
                      max={20}
                      step={1}
                      value={de.singleParentChildren}
                      onValueChange={(next) =>
                        updateInput((prev) => ({
                          ...prev,
                          de: { ...de, singleParentChildren: Math.max(1, Math.round(next)) },
                        }))
                      }
                    />
                  </div>
                )}
                <div className="field">
                  <label htmlFor="gn-de-church">{ui.grossNetDeChurchTaxLabel}</label>
                  <select
                    id="gn-de-church"
                    value={de.churchTaxRate}
                    onChange={(e) =>
                      updateInput((prev) => ({
                        ...prev,
                        de: { ...de, churchTaxRate: Number(e.target.value) as 0 | 8 | 9 },
                      }))
                    }
                  >
                    <option value={0}>0 %</option>
                    <option value={8}>8 % (BY/BW)</option>
                    <option value={9}>9 %</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="gn-de-kvz">{ui.grossNetDeKvZusatzLabel}</label>
                  <WheelNumberInput
                    id="gn-de-kvz"
                    min={0}
                    max={10}
                    step={0.1}
                    decimals={1}
                    value={de.kvZusatzbeitragPct}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        de: { ...de, kvZusatzbeitragPct: next },
                      }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="gn-de-pv">{ui.grossNetDePvChildrenLabel}</label>
                  <WheelNumberInput
                    id="gn-de-pv"
                    min={0}
                    max={20}
                    step={1}
                    value={de.pvChildrenCount}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        de: { ...de, pvChildrenCount: Math.round(next) },
                      }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="gn-de-work-mode">{ui.grossNetDeWorkExpensesModeLabel}</label>
                  <select
                    id="gn-de-work-mode"
                    value={de.workExpensesMode}
                    onChange={(e) =>
                      updateInput((prev) => ({
                        ...prev,
                        de: { ...de, workExpensesMode: e.target.value as DeWorkExpensesMode },
                      }))
                    }
                  >
                    <option value="pauschale_5pct">{ui.grossNetDeWorkExpensesAuto}</option>
                    <option value="custom">{ui.grossNetDeWorkExpensesCustom}</option>
                    <option value="none">{ui.grossNetDeWorkExpensesNone}</option>
                  </select>
                </div>
                {de.workExpensesMode === 'custom' && (
                  <div className="field">
                    <label htmlFor="gn-de-work-custom">
                      {ui.grossNetDeCustomWorkExpensesLabel}
                    </label>
                    <WheelNumberInput
                      id="gn-de-work-custom"
                      min={0}
                      step={100}
                      value={de.customWorkExpensesAnnual ?? 0}
                      onValueChange={(next) =>
                        updateInput((prev) => ({
                          ...prev,
                          de: { ...de, customWorkExpensesAnnual: next },
                        }))
                      }
                    />
                  </div>
                )}
                {hasSelfEmployedGross && (
                  <div className="field">
                    <label htmlFor="gn-de-vorsorge">{ui.grossNetDeSelfVorsorgeLabel}</label>
                    <WheelNumberInput
                      id="gn-de-vorsorge"
                      min={0}
                      step={200}
                      value={de.selfEmployedVorsorgeAnnual}
                      onValueChange={(next) =>
                        updateInput((prev) => ({
                          ...prev,
                          de: { ...de, selfEmployedVorsorgeAnnual: next },
                        }))
                      }
                    />
                  </div>
                )}
              </div>
            )}

            {input.country === 'CH' && (
              <div className="gross-net-grid-2">
                <div className="field">
                  <label htmlFor="gn-ch-age">{ui.grossNetChAgeBandLabel}</label>
                  <select
                    id="gn-ch-age"
                    value={ch.ageBand}
                    onChange={(e) =>
                      updateInput((prev) => ({
                        ...prev,
                        ch: { ...ch, ageBand: e.target.value as ChAgeBand },
                      }))
                    }
                  >
                    <option value="under_25">&lt; 25 (0 % + 1 %)</option>
                    <option value="25_34">25–34 (3.5 % + 1 %)</option>
                    <option value="35_44">35–44 (5.0 % + 1 %)</option>
                    <option value="45_54">45–54 (7.5 % + 1 %)</option>
                    <option value="55_65">55–65 (9.0 % + 1 %)</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="gn-ch-rate">{ui.grossNetChTaxRateOverrideLabel}</label>
                  <WheelOptionalNumberInput
                    id="gn-ch-rate"
                    min={0}
                    max={60}
                    step={0.1}
                    decimals={1}
                    placeholder={ui.grossNetChTaxRatePlaceholder}
                    value={ch.effectiveTaxRatePct}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        ch: {
                          ...ch,
                          effectiveTaxRatePct:
                            next === undefined ? undefined : Math.min(60, Math.max(0, next)),
                        },
                      }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="gn-ch-3a">{ui.grossNetChPillar3aLabel}</label>
                  <WheelNumberInput
                    id="gn-ch-3a"
                    min={0}
                    step={200}
                    value={ch.pillar3aAnnual}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        ch: { ...ch, pillar3aAnnual: next },
                      }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="gn-ch-children">{ui.grossNetChChildDeductionLabel}</label>
                  <WheelNumberInput
                    id="gn-ch-children"
                    min={0}
                    max={20}
                    step={1}
                    value={ch.childTaxDeductionChildren}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        ch: { ...ch, childTaxDeductionChildren: Math.round(next) },
                      }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="gn-ch-bvg">{ui.grossNetChCustomBvgLabel}</label>
                  <WheelOptionalNumberInput
                    id="gn-ch-bvg"
                    min={0}
                    step={100}
                    placeholder="auto"
                    value={ch.customBvgAnnual}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        ch: {
                          ...ch,
                          customBvgAnnual: next === undefined ? undefined : Math.max(0, next),
                        },
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {input.country === 'US' && (
              <div className="gross-net-grid-2">
                <label className="checkbox-inline" htmlFor="gn-us-hoh">
                  <input
                    id="gn-us-hoh"
                    type="checkbox"
                    checked={Boolean(input.us?.headOfHousehold)}
                    onChange={(e) =>
                      updateInput((prev) => ({
                        ...prev,
                        us: { headOfHousehold: e.target.checked },
                      }))
                    }
                  />
                  <span>{ui.grossNetUsHohLabel}</span>
                </label>
              </div>
            )}

            {input.country === 'FR' && (
              <div className="gross-net-grid-2">
                <div className="field">
                  <label htmlFor="gn-fr-parts">{ui.grossNetFrChildPartsLabel}</label>
                  <WheelNumberInput
                    id="gn-fr-parts"
                    min={0}
                    max={6}
                    step={0.5}
                    value={input.fr?.childParts ?? 0}
                    onValueChange={(next) =>
                      updateInput((prev) => ({
                        ...prev,
                        fr: { childParts: Math.min(6, Math.max(0, next)) },
                      }))
                    }
                  />
                </div>
              </div>
            )}

            <hr className="gross-net-divider" />
            <div className="gross-net-grid-2">
              <div className="field">
                <label htmlFor="gn-extra-ded">{ui.grossNetExtraDeductibleLabel}</label>
                <WheelNumberInput
                  id="gn-extra-ded"
                  min={0}
                  step={100}
                  value={input.extraTaxDeductibleAnnual}
                  onValueChange={(next) =>
                    updateInput((prev) => ({ ...prev, extraTaxDeductibleAnnual: next }))
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="gn-extra-cred">{ui.grossNetExtraCreditLabel}</label>
                <WheelNumberInput
                  id="gn-extra-cred"
                  min={0}
                  step={50}
                  value={input.extraTaxCreditAnnual}
                  onValueChange={(next) =>
                    updateInput((prev) => ({ ...prev, extraTaxCreditAnnual: next }))
                  }
                />
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="gn-maint-adj">{ui.grossNetCustomMaintAdjLabel}</label>
                <WheelNumberInput
                  id="gn-maint-adj"
                  min={-1e7}
                  max={1e7}
                  step={100}
                  value={input.customMaintenanceAdjustmentAnnual}
                  onValueChange={(next) =>
                    updateInput((prev) => ({ ...prev, customMaintenanceAdjustmentAnnual: next }))
                  }
                />
                <span className="hint-text">{ui.grossNetCustomMaintAdjHint}</span>
              </div>
            </div>
          </div>
        </details>

        {showImport && (
          <div className="gross-net-import-box">
            <div className="field">
              <label htmlFor="gn-import-file">{ui.grossNetImportFileLabel}</label>
              <input
                ref={fileRef}
                id="gn-import-file"
                type="file"
                accept=".json,application/json"
                onChange={(e) => {
                  handleFileChange(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
            <textarea
              className="prompt-textarea"
              rows={5}
              value={importText}
              placeholder={ui.grossNetImportPastePlaceholder}
              onChange={(e) => setImportText(e.target.value)}
            />
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => handleValidateAndLoad(importText)}
              >
                {ui.grossNetImportSubmit}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowImport(false)}
              >
                {ui.importCancel}
              </button>
            </div>
          </div>
        )}

        <p className="hint-text gn-disclaimer-line">
          {ui.grossNetDisclaimer}{' '}
          <a
            href={GROSS_NET_TABLES_GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="legal-ext-link"
          >
            {ui.tableSourceLinkLabel} ↗
          </a>
        </p>

        <div className="gross-net-footer">
          <div className="gross-net-io-actions">
            <button type="button" className="btn btn-sm" onClick={handleExportPrivate}>
              {ui.grossNetBtnExportPrivate}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setShowImport((prev) => !prev)}
            >
              {ui.grossNetBtnImportPrivate}
            </button>
            {hasSavedRecord && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  onDeletePrivate();
                  dirtyRef.current = false;
                  setStatus({ tone: 'ok', text: ui.grossNetStatusDeleted });
                }}
              >
                {ui.grossNetBtnDeletePrivate}
              </button>
            )}
          </div>
          <div className="gross-net-apply-actions">
            {hasNetDifference && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  dirtyRef.current = false;
                  onApplyNet(Math.round(convertedActualNet), input);
                }}
              >
                {needsScenarioConversion
                  ? `${ui.grossNetBtnApplyActual} (${context.currency})`
                  : ui.grossNetBtnApplyActual}
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                dirtyRef.current = false;
                onApplyNet(Math.round(convertedMaintenanceNet), input);
              }}
            >
              {needsScenarioConversion
                ? ui.gnBtnApplyConvertedLabel.replace('{currency}', context.currency)
                : ui.gnBtnApplyNet}
            </button>
            <button type="button" className="btn" onClick={handleClose}>
              {ui.qrClose}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
