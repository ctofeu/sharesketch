import { useEffect, useMemo, useRef, useState } from 'react';
import {
  exportPrivateGrossNetJson,
  importPrivateGrossNetJson,
} from '../domain/grossNet/codec';
import { calculateGrossNet } from '../domain/grossNet/engine';
import {
  defaultAtReliefs,
  defaultChReliefs,
  defaultDeReliefs,
  defaultPaymentsForCountry,
  type AtFamilienbonusMode,
  type ChAgeBand,
  type DeTaxClass,
  type DeWorkExpensesMode,
  type GrossNetCountry,
  type GrossNetEmploymentMode,
  type GrossNetInput,
  type GrossNetScenarioContext,
  type SelfEmployedProfitMode,
} from '../domain/grossNet/types';
import { formatParentName } from '../i18n/entityLabels';
import { formatCurrency, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';
import { WheelNumberInput } from './WheelNumberInput';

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

function stepLabel(labelKey: string, ui: UiCatalog): string {
  switch (labelKey) {
    case 'grossTotal':
      return ui.grossNetStepGrossTotal;
    case 'socialSecurity':
      return ui.grossNetStepSocialSecurity;
    case 'grundfreibetrag':
      return ui.grossNetStepGrundfreibetrag;
    case 'pendlerpauschale':
      return ui.grossNetStepPendlerpauschale;
    case 'entlastungsbetrag':
      return ui.grossNetStepEntlastungsbetrag;
    case 'pillar3a':
      return ui.grossNetStepPillar3a;
    case 'childDeduction':
      return ui.grossNetStepChildDeduction;
    case 'extraDeductible':
      return ui.grossNetStepExtraDeductible;
    case 'taxableBase':
      return ui.grossNetStepTaxableBase;
    case 'incomeTax':
      return ui.grossNetStepIncomeTax;
    case 'taxCredits':
      return ui.grossNetStepTaxCredits;
    case 'familienbonusPlus':
      return ui.grossNetStepFamilienbonusPlus;
    case 'unterhaltsabsetzbetrag':
      return ui.grossNetStepUnterhaltsabsetzbetrag;
    case 'workExpenses':
      return ui.grossNetStepWorkExpenses;
    case 'customMaintenanceAdjustment':
      return ui.grossNetStepCustomMaintAdj;
    default:
      return labelKey;
  }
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
  const fileRef = useRef<HTMLInputElement | null>(null);
  const dirtyRef = useRef(false);

  const result = useMemo(
    () => calculateGrossNet(input, context.localRegion),
    [input, context.localRegion],
  );
  const fmt = (amount: number) => formatCurrency(amount, locale, result.currency);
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const at = input.at ?? defaultAtReliefs(context);
  const de = input.de ?? defaultDeReliefs(context);
  const ch = input.ch ?? defaultChReliefs(context);

  const showEmployed = input.mode === 'employed' || input.mode === 'combined';
  const showSelfEmployed = input.mode === 'self_employed' || input.mode === 'combined';
  const profitYears = input.selfEmployedProfitYears ?? [0, 0, 0];

  const handleCountryChange = (nextCountry: GrossNetCountry) => {
    updateInput((prev) => ({
      ...prev,
      country: nextCountry,
      salaryPaymentsPerYear: defaultPaymentsForCountry(nextCountry),
    }));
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

  const handleDelete = () => {
    onDeletePrivate();
    dirtyRef.current = false;
    setStatus({ tone: 'ok', text: ui.grossNetStatusDeleted });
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
      <div className="modal-card modal-card-wide gross-net-modal">
        <div className="modal-header">
          <div>
            <h2 id="gross-net-modal-title">
              {ui.grossNetModalTitle} — {parentLabel}
            </h2>
            <p className="modal-subtitle">{ui.grossNetModalSubtitle}</p>
          </div>
          <div className="gross-net-badges">
            <span className="badge badge-model">
              {input.country} · {result.tableYear} · {result.currency}
            </span>
            {context.localRegion && (
              <span className="badge badge-local">{context.localRegion}</span>
            )}
          </div>
        </div>

        <div className="gross-net-privacy-banner" role="note">
          <strong>{ui.grossNetPrivacyBanner}</strong>
          <span>{ui.grossNetDisclaimer}</span>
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

        <div className="gross-net-top-controls">
          <div className="field">
            <label htmlFor="gn-country">{ui.grossNetCountryLabel}</label>
            <select
              id="gn-country"
              value={input.country}
              onChange={(e) => handleCountryChange(e.target.value as GrossNetCountry)}
            >
              <option value="AT">AT (EUR)</option>
              <option value="DE">DE (EUR)</option>
              <option value="CH">CH (CHF)</option>
            </select>
          </div>

          <div className="field">
            <span className="field-static-label">{ui.grossNetYearLabel}</span>
            <div className="static-value-box">{input.year}</div>
          </div>

          <div className="field gross-net-mode-field">
            <span className="field-static-label">&nbsp;</span>
            <div className="segmented-toggle" role="group" aria-label="Employment mode">
              {(['employed', 'self_employed', 'combined'] as GrossNetEmploymentMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={input.mode === m ? 'active' : ''}
                  aria-pressed={input.mode === m}
                  onClick={() => updateInput((prev) => ({ ...prev, mode: m }))}
                >
                  {m === 'employed'
                    ? ui.grossNetModeEmployed
                    : m === 'self_employed'
                      ? ui.grossNetModeSelfEmployed
                      : ui.grossNetModeCombined}
                </button>
              ))}
            </div>
          </div>
        </div>

        {showEmployed && (
          <div className="gross-net-section">
            <div className="gross-net-row">
              <div className="field">
                <label htmlFor="gn-employed-gross">
                  {ui.grossNetEmployedGrossLabel} ({result.currency})
                </label>
                <WheelNumberInput
                  id="gn-employed-gross"
                  min={0}
                  step={500}
                  shiftStep={2000}
                  value={input.employedGrossAnnual}
                  onValueChange={(next) =>
                    updateInput((prev) => ({ ...prev, employedGrossAnnual: next }))
                  }
                />
                <span className="hint-text">
                  {ui.grossNetMonthlyHintPrefix}{' '}
                  {fmt(input.employedGrossAnnual / input.salaryPaymentsPerYear)} ×{' '}
                  {input.salaryPaymentsPerYear}
                </span>
              </div>
              <div className="field" style={{ maxWidth: 160 }}>
                <label htmlFor="gn-payments">{ui.grossNetPaymentsLabel}</label>
                <select
                  id="gn-payments"
                  value={input.salaryPaymentsPerYear}
                  onChange={(e) =>
                    updateInput((prev) => ({
                      ...prev,
                      salaryPaymentsPerYear: Number(e.target.value) as 12 | 13 | 14,
                    }))
                  }
                >
                  <option value={12}>12</option>
                  <option value={13}>13</option>
                  <option value={14}>14</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {showSelfEmployed && (
          <div className="gross-net-section">
            <div className="field">
              <label htmlFor="gn-profit-mode">{ui.grossNetProfitModeLabel}</label>
              <select
                id="gn-profit-mode"
                value={input.selfEmployedProfitMode}
                onChange={(e) =>
                  updateInput((prev) => ({
                    ...prev,
                    selfEmployedProfitMode: e.target.value as SelfEmployedProfitMode,
                  }))
                }
              >
                <option value="direct">{ui.grossNetProfitDirect}</option>
                <option value="revenue_minus_expenses">{ui.grossNetProfitRevExp}</option>
                <option value="three_year_avg">{ui.grossNetProfitThreeYear}</option>
              </select>
            </div>

            {input.selfEmployedProfitMode === 'direct' && (
              <div className="field">
                <label htmlFor="gn-profit-direct">
                  {ui.grossNetProfitAnnualLabel} ({result.currency})
                </label>
                <WheelNumberInput
                  id="gn-profit-direct"
                  min={0}
                  step={500}
                  shiftStep={2000}
                  value={input.selfEmployedProfitAnnual}
                  onValueChange={(next) =>
                    updateInput((prev) => ({ ...prev, selfEmployedProfitAnnual: next }))
                  }
                />
              </div>
            )}

            {input.selfEmployedProfitMode === 'revenue_minus_expenses' && (
              <div className="gross-net-row">
                <div className="field">
                  <label htmlFor="gn-revenue">{ui.grossNetRevenueLabel}</label>
                  <WheelNumberInput
                    id="gn-revenue"
                    min={0}
                    step={500}
                    shiftStep={2000}
                    value={input.selfEmployedRevenueAnnual ?? 0}
                    onValueChange={(next) =>
                      updateInput((prev) => ({ ...prev, selfEmployedRevenueAnnual: next }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="gn-expenses">{ui.grossNetExpensesLabel}</label>
                  <WheelNumberInput
                    id="gn-expenses"
                    min={0}
                    step={500}
                    shiftStep={2000}
                    value={input.selfEmployedExpensesAnnual ?? 0}
                    onValueChange={(next) =>
                      updateInput((prev) => ({ ...prev, selfEmployedExpensesAnnual: next }))
                    }
                  />
                </div>
              </div>
            )}

            {input.selfEmployedProfitMode === 'three_year_avg' && (
              <div className="gross-net-row-3">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="field">
                    <label htmlFor={`gn-profit-y${idx}`}>
                      {ui.grossNetYearProfitLabel} {input.year - (2 - idx)}
                    </label>
                    <WheelNumberInput
                      id={`gn-profit-y${idx}`}
                      min={0}
                      step={500}
                      shiftStep={2000}
                      value={profitYears[idx]}
                      onValueChange={(next) =>
                        updateInput((prev) => {
                          const cur = [...(prev.selfEmployedProfitYears ?? [0, 0, 0])] as [
                            number,
                            number,
                            number,
                          ];
                          cur[idx] = next;
                          return { ...prev, selfEmployedProfitYears: cur };
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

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
                        at: {
                          ...at,
                          familienbonusMode: e.target.value as AtFamilienbonusMode,
                        },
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
                {showSelfEmployed && (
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
                  <input
                    id="gn-at-custom-sv"
                    type="number"
                    min={0}
                    step={100}
                    placeholder="auto"
                    value={at.customSvAnnual ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value;
                      updateInput((prev) => ({
                        ...prev,
                        at: {
                          ...at,
                          customSvAnnual: raw === '' ? undefined : Math.max(0, Number(raw) || 0),
                        },
                      }));
                    }}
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
                {showSelfEmployed && (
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
                  <input
                    id="gn-ch-rate"
                    type="number"
                    min={0}
                    max={60}
                    step={0.1}
                    placeholder={ui.grossNetChTaxRatePlaceholder}
                    value={ch.effectiveTaxRatePct ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value;
                      updateInput((prev) => ({
                        ...prev,
                        ch: {
                          ...ch,
                          effectiveTaxRatePct:
                            raw === '' ? undefined : Math.min(60, Math.max(0, Number(raw) || 0)),
                        },
                      }));
                    }}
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
                  <input
                    id="gn-ch-bvg"
                    type="number"
                    min={0}
                    step={100}
                    placeholder="auto"
                    value={ch.customBvgAnnual ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value;
                      updateInput((prev) => ({
                        ...prev,
                        ch: {
                          ...ch,
                          customBvgAnnual: raw === '' ? undefined : Math.max(0, Number(raw) || 0),
                        },
                      }));
                    }}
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

        <div className="gross-net-dual-grid">
          <div className="gross-net-result-card">
            <span className="gross-net-result-label">{ui.grossNetActualNetTitle}</span>
            <strong className="gross-net-result-primary">
              {fmt(result.actualNetMonthly)} <small>{ui.grossNetPerMonthSuffix}</small>
            </strong>
            <span className="gross-net-result-sub">
              {fmt(result.actualNetAnnual)} {ui.grossNetPerYearSuffix}
            </span>
          </div>
          <div className="gross-net-result-card is-maintenance">
            <span className="gross-net-result-label">{ui.grossNetMaintNetTitle}</span>
            <strong className="gross-net-result-primary">
              {fmt(result.maintenanceNetMonthly)} <small>{ui.grossNetPerMonthSuffix}</small>
            </strong>
            <span className="gross-net-result-sub">
              {fmt(result.maintenanceNetAnnual)} {ui.grossNetPerYearSuffix}
            </span>
          </div>
        </div>

        {result.maintenanceAdjustmentDeltaAnnual !== 0 && (
          <div className="gross-net-delta-note">
            {ui.grossNetDeltaLabel}:{' '}
            <strong>
              {result.maintenanceAdjustmentDeltaAnnual > 0 ? '+' : ''}
              {fmt(result.maintenanceAdjustmentDeltaAnnual)} {ui.grossNetPerYearSuffix}
            </strong>
          </div>
        )}

        <details className="gross-net-details">
          <summary>{ui.grossNetWaterfallTitle}</summary>
          <div className="gross-net-details-body">
            <table className="gross-net-waterfall">
              <tbody>
                {result.steps.map((step) => (
                  <tr key={step.id}>
                    <td>
                      {stepLabel(step.labelKey, ui)}
                      {step.note ? <span className="hint-text"> ({step.note})</span> : null}
                    </td>
                    <td className="num">{fmt(step.amountAnnual)}</td>
                  </tr>
                ))}
                <tr className="summary-row">
                  <td>{ui.grossNetActualNetTitle}</td>
                  <td className="num">{fmt(result.actualNetAnnual)}</td>
                </tr>
                <tr className="summary-row">
                  <td>{ui.grossNetMaintNetTitle}</td>
                  <td className="num">{fmt(result.maintenanceNetAnnual)}</td>
                </tr>
              </tbody>
            </table>

            {result.warnings.length > 0 && (
              <ul className="gross-net-warnings">
                {result.warnings.map((w, idx) => (
                  <li key={`${w.code}-${idx}`}>
                    {w.originalTerm ? <strong>{w.originalTerm}: </strong> : null}
                    {w.message}
                  </li>
                ))}
              </ul>
            )}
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
              <button type="button" className="btn btn-sm" onClick={handleDelete}>
                {ui.grossNetBtnDeletePrivate}
              </button>
            )}
          </div>
          <div className="gross-net-apply-actions">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                dirtyRef.current = false;
                onApplyNet(Math.round(result.actualNetAnnual), input);
              }}
            >
              {ui.grossNetBtnApplyActual}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                dirtyRef.current = false;
                onApplyNet(Math.round(result.maintenanceNetAnnual), input);
              }}
            >
              {ui.grossNetBtnApplyMaintenance}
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
