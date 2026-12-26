import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { buildScenarioExpression, evaluateExpression } from '../domain/calculator';
import type { V1ScenarioPayload } from '../domain/types';
import type { V2ScenarioPayload } from '../domain/v2Types';
import type { UiCatalog } from '../i18n/uiCatalog';

interface SpartanCalculatorProps {
  payload: V1ScenarioPayload | V2ScenarioPayload;
  showMonthly: boolean;
  ui: UiCatalog;
}

export function SpartanCalculator({ payload, showMonthly, ui }: SpartanCalculatorProps) {
  const [text, setText] = useState('');
  const [showFormula, setShowFormula] = useState(false);
  const [hasError, setHasError] = useState(false);
  const supportsFormula =
    payload.v !== 2 || payload.modelId === 'generic_v1' || payload.modelId === 'at_stub';

  const scenarioFormula = useMemo(
    () => buildScenarioExpression(payload, { monthly: showMonthly }),
    [payload, showMonthly],
  );

  useEffect(() => {
    if (!supportsFormula && showFormula) {
      setShowFormula(false);
    }
  }, [supportsFormula, showFormula]);

  useEffect(() => {
    if (showFormula && supportsFormula) {
      setText(scenarioFormula);
      setHasError(false);
    }
  }, [showFormula, supportsFormula, scenarioFormula]);

  const handleEvaluate = () => {
    const res = evaluateExpression(text);
    if (!res.ok) {
      if (res.reason !== 'empty') {
        setHasError(true);
      }
      return;
    }
    setText(res.formatted);
    setHasError(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleEvaluate();
    }
  };

  const handleClear = () => {
    setText('');
    setHasError(false);
  };

  return (
    <section className="calc-bar" aria-label={ui.calcTitle}>
      <div className="calc-header">
        <label htmlFor="spartan-calc-input" className="share-bar-title">
          {ui.calcTitle}
        </label>
        {supportsFormula && (
          <label className="checkbox-label calc-toggle">
            <input
              type="checkbox"
              checked={showFormula}
              onChange={(e) => setShowFormula(e.target.checked)}
            />
            {ui.calcFormulaToggle}
          </label>
        )}
      </div>

      <div className="calc-input-row">
        <input
          id="spartan-calc-input"
          className="calc-input"
          type="text"
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          placeholder={ui.calcPlaceholder}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (hasError) setHasError(false);
          }}
          onKeyDown={handleKeyDown}
          aria-invalid={hasError}
        />
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleEvaluate}
          aria-label={ui.calcEvalLabel}
          title={ui.calcEvalLabel}
        >
          =
        </button>
        <button
          type="button"
          className="btn"
          onClick={handleClear}
          aria-label={ui.calcClearLabel}
          title={ui.calcClearLabel}
        >
          C
        </button>
      </div>

      {hasError && (
        <div className="calc-error" role="alert">
          {ui.calcError}
        </div>
      )}
    </section>
  );
}
