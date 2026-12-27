import type { ReactNode } from 'react';
import { GROSS_NET_POSITION_CURRENCIES } from '../../domain/grossNet/types';
import type { CountryPeriod } from '../../domain/types';
import type { CurrencyCode } from '../../domain/v2Types';
import type { UiCatalog } from '../../i18n/uiCatalog';

interface CountryRegionSectionProps {
  ui: UiCatalog;
  currency: CurrencyCode;
  isNationalModel: boolean;
  hasActiveRegionalEffect: boolean;
  hasMidYearSwitch: boolean;
  period1: CountryPeriod;
  period2: CountryPeriod;
  renderRegionField: () => ReactNode;
  onPrimaryCountryChange: (value: string) => void;
  onCurrencyChange?: (currency: CurrencyCode) => void;
  onToggleMidYear: (enabled: boolean) => void;
  onPeriodUpdate: (index: 0 | 1, part: 0 | 1 | 2, value: string) => void;
}

export function CountryRegionSection({
  ui,
  currency,
  isNationalModel,
  hasActiveRegionalEffect,
  hasMidYearSwitch,
  period1,
  period2,
  renderRegionField,
  onPrimaryCountryChange,
  onCurrencyChange,
  onToggleMidYear,
  onPeriodUpdate,
}: CountryRegionSectionProps) {
  return (
    <>
      {hasActiveRegionalEffect && (
        <div className="inline-region-bar">{renderRegionField()}</div>
      )}

      <details className="country-details">
        <summary>{ui.countrySectionTitle}</summary>
        <div className="country-details-body">
          <p className="hint-text">{ui.countrySectionHint}</p>

          <div className={hasActiveRegionalEffect ? 'field' : 'field-row-2'}>
            <div className="field">
              <label htmlFor="country-primary">{ui.primaryCountryLabel}</label>
              {isNationalModel ? (
                <div className="static-value-box">
                  {period1[0]} · {currency}
                </div>
              ) : (
                <div className="gn-country-currency-pair">
                  <input
                    id="country-primary"
                    type="text"
                    maxLength={2}
                    value={period1[0]}
                    placeholder="AT"
                    onChange={(e) => onPrimaryCountryChange(e.target.value)}
                  />
                  {onCurrencyChange && (
                    <select
                      aria-label={ui.scenarioCurrencyLabel}
                      value={currency}
                      onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                    >
                      {GROSS_NET_POSITION_CURRENCIES.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}
              {isNationalModel && <span className="hint-text">{ui.countryLockedHint}</span>}
            </div>

            {!hasActiveRegionalEffect && renderRegionField()}
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={hasMidYearSwitch}
              onChange={(e) => onToggleMidYear(e.target.checked)}
            />
            {ui.midYearSwitchToggle}
          </label>
          <p className="hint-text" style={{ margin: 0 }}>
            {ui.midYearSwitchExplanation}
          </p>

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
                    onChange={(e) => onPeriodUpdate(0, 0, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp1-from">{ui.fromMonthLabel}</label>
                  <input
                    id="cp1-from"
                    type="text"
                    placeholder="2026-01"
                    value={period1[1] ?? ''}
                    onChange={(e) => onPeriodUpdate(0, 1, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp1-to">{ui.toMonthLabel}</label>
                  <input
                    id="cp1-to"
                    type="text"
                    placeholder="2026-06"
                    value={period1[2] ?? ''}
                    onChange={(e) => onPeriodUpdate(0, 2, e.target.value)}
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
                    onChange={(e) => onPeriodUpdate(1, 0, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp2-from">{ui.fromMonthLabel}</label>
                  <input
                    id="cp2-from"
                    type="text"
                    placeholder="2026-07"
                    value={period2[1] ?? ''}
                    onChange={(e) => onPeriodUpdate(1, 1, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp2-to">{ui.toMonthLabel}</label>
                  <input
                    id="cp2-to"
                    type="text"
                    placeholder="2026-12"
                    value={period2[2] ?? ''}
                    onChange={(e) => onPeriodUpdate(1, 2, e.target.value)}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </details>
    </>
  );
}
