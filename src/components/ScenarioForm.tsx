import { useEffect, useState } from 'react';
import { AGE_BRACKETS, type AgeBracket, type CountryPeriod } from '../domain/types';
import type {
  ChildPayoutMode,
  ParentPartyId,
  SpousalSupportInput,
  V2CalculationResult,
  V2ScenarioPayload,
} from '../domain/v2Types';
import { applyWheelStep, useWheelStep } from '../hooks/useWheelStep';
import { formatCurrency, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';
import { CareShareControl } from './CareShareControl';

interface ScenarioFormProps {
  payload: V2ScenarioPayload;
  result: V2CalculationResult;
  countryPeriods: CountryPeriod[];
  localRegion: string;
  locale: Locale;
  ui: UiCatalog;
  onYearChange: (year: number) => void;
  onAgeBracketChange: (ageBracket: AgeBracket | undefined) => void;
  onParentChange: (parent: 'a' | 'b', field: 'netAnnual' | 'pct', value: number) => void;
  onCareShareAChange: (careShareA: number) => void;
  onPayoutModeChange: (mode: ChildPayoutMode) => void;
  onSpousalChange: (spousal: SpousalSupportInput | undefined) => void;
  onCountryPeriodsChange: (periods: CountryPeriod[]) => void;
  onLocalRegionChange: (region: string) => void;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function ScenarioForm({
  payload,
  result,
  countryPeriods,
  localRegion,
  locale,
  ui,
  onYearChange,
  onAgeBracketChange,
  onParentChange,
  onCareShareAChange,
  onPayoutModeChange,
  onSpousalChange,
  onCountryPeriodsChange,
  onLocalRegionChange,
}: ScenarioFormProps) {
  const [yearDraft, setYearDraft] = useState<string>(() => String(payload.year));

  useEffect(() => {
    setYearDraft(String(payload.year));
  }, [payload.year]);

  const ageOptions: readonly (AgeBracket | undefined)[] = [undefined, ...AGE_BRACKETS];

  const yearWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const nextYear = applyWheelStep(payload.year, deltaSteps, {
      step: 1,
      min: 1900,
      max: 2200,
      decimals: 0,
    });
    onYearChange(nextYear);
    setYearDraft(String(nextYear));
  });

  const ageWheelRef = useWheelStep<HTMLSelectElement>((deltaSteps) => {
    const currentIndex = ageOptions.indexOf(payload.child.ageBracket);
    const safeIndex = currentIndex >= 0 ? currentIndex : 0;
    const nextIndex = applyWheelStep(safeIndex, deltaSteps, {
      step: 1,
      min: 0,
      max: ageOptions.length - 1,
      decimals: 0,
    });
    onAgeBracketChange(ageOptions[nextIndex]);
  });

  const parentANetWheelRef = useWheelStep<HTMLInputElement>((deltaSteps, event) => {
    const next = applyWheelStep(payload.parents.a.netAnnual, deltaSteps, {
      step: event.shiftKey ? 1000 : 100,
      min: 0,
      decimals: 0,
    });
    onParentChange('a', 'netAnnual', next);
  });

  const parentAPctWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const next = applyWheelStep(payload.parents.a.pct, deltaSteps, {
      step: 0.5,
      min: 0,
      max: 100,
      decimals: 1,
    });
    onParentChange('a', 'pct', next);
  });

  const parentBNetWheelRef = useWheelStep<HTMLInputElement>((deltaSteps, event) => {
    const next = applyWheelStep(payload.parents.b.netAnnual, deltaSteps, {
      step: event.shiftKey ? 1000 : 100,
      min: 0,
      decimals: 0,
    });
    onParentChange('b', 'netAnnual', next);
  });

  const parentBPctWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const next = applyWheelStep(payload.parents.b.pct, deltaSteps, {
      step: 0.5,
      min: 0,
      max: 100,
      decimals: 1,
    });
    onParentChange('b', 'pct', next);
  });

  const spousalEnabled = Boolean(payload.spousal?.enabled);
  const spousalMode = payload.spousal?.mode ?? 'income_diff_pct';
  const spousalManualAnnual = payload.spousal?.manualAnnual ?? 0;
  const spousalManualPayer: ParentPartyId = payload.spousal?.manualPayer ?? 'parent_a';
  const spousalDiffPct = payload.spousal?.diffPct ?? 20;

  const spousalManualWheelRef = useWheelStep<HTMLInputElement>((deltaSteps, event) => {
    const next = applyWheelStep(spousalManualAnnual, deltaSteps, {
      step: event.shiftKey ? 1000 : 100,
      min: 0,
      decimals: 0,
    });
    onSpousalChange({
      enabled: true,
      mode: 'manual',
      manualAnnual: next,
      manualPayer: spousalManualPayer,
    });
  }, spousalEnabled && spousalMode === 'manual');

  const spousalDiffWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const next = applyWheelStep(spousalDiffPct, deltaSteps, {
      step: 1,
      min: 0,
      max: 100,
      decimals: 1,
    });
    onSpousalChange({
      enabled: true,
      mode: 'income_diff_pct',
      diffPct: next,
    });
  }, spousalEnabled && spousalMode === 'income_diff_pct');

  const isDirectToChild = payload.child.payoutMode === 'direct_to_child';
  const hasMidYearSwitch = countryPeriods.length >= 2;
  const period1: CountryPeriod = countryPeriods[0] ?? ['AT'];
  const period2: CountryPeriod = countryPeriods[1] ?? ['DE', `${payload.year}-07`, `${payload.year}-12`];

  const handlePrimaryCountryChange = (raw: string) => {
    const code = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
    if (!hasMidYearSwitch) {
      onCountryPeriodsChange([[code || 'AT']]);
    } else {
      onCountryPeriodsChange([[code || 'AT', period1[1], period1[2]], period2]);
    }
  };

  const handleToggleMidYear = (enabled: boolean) => {
    if (enabled) {
      const p1Country = period1[0] || 'AT';
      const p2Country = p1Country === 'DE' ? 'AT' : 'DE';
      onCountryPeriodsChange([
        [p1Country, `${payload.year}-01`, `${payload.year}-06`],
        [p2Country, `${payload.year}-07`, `${payload.year}-12`],
      ]);
    } else {
      onCountryPeriodsChange([[period1[0] || 'AT']]);
    }
  };

  const handlePeriodUpdate = (index: 0 | 1, part: 0 | 1 | 2, raw: string) => {
    const next: CountryPeriod[] = [[...period1], [...period2]];
    if (part === 0) {
      next[index][0] = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
    } else {
      next[index][part] = raw.trim() || undefined;
    }
    onCountryPeriodsChange(next);
  };

  return (
    <section className="panel" aria-labelledby="inputs-heading">
      <h2 id="inputs-heading" className="panel-heading">
        {ui.sectionInputs}
      </h2>

      <div className="field-row-2">
        <div className="field">
          <label htmlFor="scenario-year">{ui.yearLabel}</label>
          <input
            ref={yearWheelRef}
            id="scenario-year"
            type="number"
            min={1900}
            max={2200}
            step={1}
            value={yearDraft}
            onChange={(e) => {
              const raw = e.target.value;
              setYearDraft(raw);
              if (raw.trim() === '') return;
              const num = Number(raw);
              if (Number.isInteger(num) && num >= 1900 && num <= 2200) {
                onYearChange(num);
              }
            }}
            onBlur={() => {
              const num = Number(yearDraft);
              if (yearDraft.trim() === '' || !Number.isFinite(num)) {
                setYearDraft(String(payload.year));
                return;
              }
              const clamped = Math.round(clamp(num, 1900, 2200));
              onYearChange(clamped);
              setYearDraft(String(clamped));
            }}
          />
        </div>

        <div className="field">
          <label htmlFor="child-age-bracket">{ui.ageBracketLabel}</label>
          <select
            ref={ageWheelRef}
            id="child-age-bracket"
            value={payload.child.ageBracket ?? ''}
            onChange={(e) => {
              const val = e.target.value;
              onAgeBracketChange(val ? (val as AgeBracket) : undefined);
            }}
          >
            <option value="">{ui.ageBracketNone}</option>
            {AGE_BRACKETS.map((bracket) => (
              <option key={bracket} value={bracket}>
                {bracket}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="parent-grid">
        <div className="parent-card parent-a">
          <h3 className="parent-card-title">{ui.parentALabel}</h3>
          <div className="field">
            <label htmlFor="parent-a-net">{ui.netAnnualLabel}</label>
            <input
              ref={parentANetWheelRef}
              id="parent-a-net"
              type="number"
              min={0}
              step={100}
              value={payload.parents.a.netAnnual}
              onChange={(e) => onParentChange('a', 'netAnnual', Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
          <div className="field">
            <label htmlFor="parent-a-pct">{ui.pctLabel}</label>
            <input
              ref={parentAPctWheelRef}
              id="parent-a-pct"
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={payload.parents.a.pct}
              onChange={(e) => onParentChange('a', 'pct', clamp(Number(e.target.value) || 0, 0, 100))}
            />
          </div>
          <div className="parent-card-preview">
            <span>{ui.contributionPreview}</span>
            <strong>{formatCurrency(result.childSupport.contributionA, locale)}</strong>
          </div>
        </div>

        <div className="parent-card parent-b">
          <h3 className="parent-card-title">{ui.parentBLabel}</h3>
          <div className="field">
            <label htmlFor="parent-b-net">{ui.netAnnualLabel}</label>
            <input
              ref={parentBNetWheelRef}
              id="parent-b-net"
              type="number"
              min={0}
              step={100}
              value={payload.parents.b.netAnnual}
              onChange={(e) => onParentChange('b', 'netAnnual', Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
          <div className="field">
            <label htmlFor="parent-b-pct">{ui.pctLabel}</label>
            <input
              ref={parentBPctWheelRef}
              id="parent-b-pct"
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={payload.parents.b.pct}
              onChange={(e) => onParentChange('b', 'pct', clamp(Number(e.target.value) || 0, 0, 100))}
            />
          </div>
          <div className="parent-card-preview">
            <span>{ui.contributionPreview}</span>
            <strong>{formatCurrency(result.childSupport.contributionB, locale)}</strong>
          </div>
        </div>
      </div>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={isDirectToChild}
          onChange={(e) =>
            onPayoutModeChange(e.target.checked ? 'direct_to_child' : 'between_parents')
          }
        />
        {ui.directToChildToggle}
      </label>

      {isDirectToChild ? (
        <div className="direct-child-notice" role="note">
          {ui.directToChildHint}
        </div>
      ) : (
        <CareShareControl
          careShareA={payload.child.careShareA}
          onChange={onCareShareAChange}
          locale={locale}
          ui={ui}
        />
      )}

      <details className="country-details spousal-details">
        <summary>
          <span>{ui.spousalSectionTitle}</span>
          {spousalEnabled && (
            <span className="badge badge-model" style={{ marginLeft: 8 }}>
              {ui.spousalActiveBadge}
            </span>
          )}
        </summary>
        <div className="country-details-body">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={spousalEnabled}
              onChange={(e) => {
                if (e.target.checked) {
                  onSpousalChange({
                    enabled: true,
                    mode: 'income_diff_pct',
                    diffPct: 20,
                  });
                } else {
                  onSpousalChange(undefined);
                }
              }}
            />
            {ui.spousalEnableToggle}
          </label>

          {spousalEnabled && (
            <>
              <div className="spousal-mode-row" role="group" aria-label={ui.spousalModeLabel}>
                <button
                  type="button"
                  className={`btn btn-sm ${spousalMode === 'income_diff_pct' ? 'btn-primary' : ''}`}
                  onClick={() =>
                    onSpousalChange({
                      enabled: true,
                      mode: 'income_diff_pct',
                      diffPct: spousalDiffPct,
                    })
                  }
                >
                  {ui.spousalModeDiffPct}
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${spousalMode === 'manual' ? 'btn-primary' : ''}`}
                  onClick={() =>
                    onSpousalChange({
                      enabled: true,
                      mode: 'manual',
                      manualAnnual: spousalManualAnnual,
                      manualPayer: spousalManualPayer,
                    })
                  }
                >
                  {ui.spousalModeManual}
                </button>
              </div>

              {spousalMode === 'manual' ? (
                <div className="field-row-2">
                  <div className="field">
                    <label htmlFor="spousal-manual-amount">{ui.spousalManualAmountLabel}</label>
                    <input
                      ref={spousalManualWheelRef}
                      id="spousal-manual-amount"
                      type="number"
                      min={0}
                      step={100}
                      value={spousalManualAnnual}
                      onChange={(e) =>
                        onSpousalChange({
                          enabled: true,
                          mode: 'manual',
                          manualAnnual: Math.max(0, Number(e.target.value) || 0),
                          manualPayer: spousalManualPayer,
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="spousal-manual-payer">{ui.spousalManualPayerLabel}</label>
                    <select
                      id="spousal-manual-payer"
                      value={spousalManualPayer}
                      onChange={(e) =>
                        onSpousalChange({
                          enabled: true,
                          mode: 'manual',
                          manualAnnual: spousalManualAnnual,
                          manualPayer: e.target.value as ParentPartyId,
                        })
                      }
                    >
                      <option value="parent_a">{ui.flowAToB}</option>
                      <option value="parent_b">{ui.flowBToA}</option>
                    </select>
                  </div>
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
                      onSpousalChange({
                        enabled: true,
                        mode: 'income_diff_pct',
                        diffPct: clamp(Number(e.target.value) || 0, 0, 100),
                      })
                    }
                  />
                  <p className="hint-text">
                    {ui.spousalBaseA}: {formatCurrency(result.spousalSupport.postChildBaseA, locale)} ·{' '}
                    {ui.spousalBaseB}: {formatCurrency(result.spousalSupport.postChildBaseB, locale)}
                  </p>
                </div>
              )}

              <p className="hint-text">{ui.spousalDisclaimerNote}</p>
            </>
          )}
        </div>
      </details>

      <details className="country-details">
        <summary>{ui.countrySectionTitle}</summary>
        <div className="country-details-body">
          <p className="hint-text">{ui.countrySectionHint}</p>

          <div className="field-row-2">
            <div className="field">
              <label htmlFor="country-primary">{ui.primaryCountryLabel}</label>
              <input
                id="country-primary"
                type="text"
                maxLength={2}
                value={period1[0]}
                placeholder="AT"
                onChange={(e) => handlePrimaryCountryChange(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="region-local">
                <span>{ui.regionLocalLabel}</span>
                <span className="badge badge-local">{ui.regionLocalBadge}</span>
              </label>
              <input
                id="region-local"
                type="text"
                maxLength={6}
                value={localRegion}
                placeholder={ui.regionLocalPlaceholder}
                onChange={(e) => onLocalRegionChange(e.target.value.toUpperCase())}
              />
            </div>
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={hasMidYearSwitch}
              onChange={(e) => handleToggleMidYear(e.target.checked)}
            />
            {ui.midYearSwitchToggle}
          </label>

          {hasMidYearSwitch && (
            <>
              <div className="period-grid">
                <div className="field">
                  <label htmlFor="cp1-country">{ui.period1Label}</label>
                  <input
                    id="cp1-country"
                    type="text"
                    maxLength={2}
                    value={period1[0]}
                    onChange={(e) => handlePeriodUpdate(0, 0, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp1-from">{ui.fromMonthLabel}</label>
                  <input
                    id="cp1-from"
                    type="text"
                    placeholder="2026-01"
                    value={period1[1] ?? ''}
                    onChange={(e) => handlePeriodUpdate(0, 1, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp1-to">{ui.toMonthLabel}</label>
                  <input
                    id="cp1-to"
                    type="text"
                    placeholder="2026-06"
                    value={period1[2] ?? ''}
                    onChange={(e) => handlePeriodUpdate(0, 2, e.target.value)}
                  />
                </div>
              </div>

              <div className="period-grid">
                <div className="field">
                  <label htmlFor="cp2-country">{ui.period2Label}</label>
                  <input
                    id="cp2-country"
                    type="text"
                    maxLength={2}
                    value={period2[0]}
                    onChange={(e) => handlePeriodUpdate(1, 0, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp2-from">{ui.fromMonthLabel}</label>
                  <input
                    id="cp2-from"
                    type="text"
                    placeholder="2026-07"
                    value={period2[1] ?? ''}
                    onChange={(e) => handlePeriodUpdate(1, 1, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp2-to">{ui.toMonthLabel}</label>
                  <input
                    id="cp2-to"
                    type="text"
                    placeholder="2026-12"
                    value={period2[2] ?? ''}
                    onChange={(e) => handlePeriodUpdate(1, 2, e.target.value)}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </details>
    </section>
  );
}
