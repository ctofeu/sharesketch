import { useEffect, useRef, useState } from 'react';
import {
  computeCareShareFromRatio,
  computeRatioEdit,
  formatCalcNumber,
  stepRatioPreservingSum,
} from '../domain/calculator';
import { applyWheelStep, useWheelStep } from '../hooks/useWheelStep';
import { formatParentName } from '../i18n/entityLabels';
import { formatPercent, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';

interface CareShareControlProps {
  careShareA: number; // 0..1
  onChange: (nextCareShareA: number) => void;
  locale: Locale;
  ui: UiCatalog;
  parentALabel?: string;
  parentBLabel?: string;
}

interface CarePreset {
  label: string;
  value: number;
  ratioA: string;
  ratioB: string;
}

const PRESETS: readonly CarePreset[] = [
  { label: '50 / 50', value: 0.5, ratioA: '50', ratioB: '50' },
  { label: '2 / 5', value: Math.round((2 / 7) * 10000) / 10000, ratioA: '2', ratioB: '5' },
  { label: '4 / 3', value: Math.round((4 / 7) * 10000) / 10000, ratioA: '4', ratioB: '3' },
  { label: '70 / 30', value: 0.7, ratioA: '70', ratioB: '30' },
  { label: '100 / 0', value: 1, ratioA: '100', ratioB: '0' },
  { label: '0 / 100', value: 0, ratioA: '0', ratioB: '100' },
];

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value * 10) / 10));
}

export function CareShareControl({
  careShareA,
  onChange,
  locale,
  ui,
  parentALabel,
  parentBLabel,
}: CareShareControlProps) {
  const pctA = clampPercent(careShareA * 100);
  const pctB = clampPercent(100 - pctA);

  const [ratioA, setRatioA] = useState<string>(() => formatCalcNumber(pctA));
  const [ratioB, setRatioB] = useState<string>(() => formatCalcNumber(pctB));
  const [suppressField, setSuppressField] = useState<'a' | 'b' | null>(null);
  const selectOnMouseUpRef = useRef<'a' | 'b' | null>(null);

  // Sync local ratio fields only when careShareA changes externally (e.g. Reset, JSON/hash import)
  useEffect(() => {
    const localShare = computeCareShareFromRatio(ratioA, ratioB);
    if (localShare === null || Math.abs(localShare - careShareA) > 0.001) {
      setRatioA(formatCalcNumber(pctA));
      setRatioB(formatCalcNumber(pctB));
      setSuppressField(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [careShareA]);

  const applySliderShare = (nextShare: number) => {
    const nextPctA = clampPercent(nextShare * 100);
    const nextPctB = clampPercent(100 - nextPctA);
    setRatioA(formatCalcNumber(nextPctA));
    setRatioB(formatCalcNumber(nextPctB));
    setSuppressField(null);
    onChange(nextPctA / 100);
  };

  const handleRatioEdit = (field: 'a' | 'b', raw: string) => {
    const normalizedRaw = raw.replace(/^0+(\d)/, '$1');
    const { nextA, nextB, nextSuppressField, share } = computeRatioEdit(
      field,
      normalizedRaw,
      ratioA,
      ratioB,
      suppressField,
    );
    setRatioA(nextA);
    setRatioB(nextB);
    setSuppressField(nextSuppressField);
    if (share !== null) {
      onChange(share);
    }
  };

  const handleRatioBlur = (field: 'a' | 'b') => {
    if (selectOnMouseUpRef.current === field) {
      selectOnMouseUpRef.current = null;
    }
    if (suppressField === field) {
      setSuppressField(null);
    }
  };

  const sliderWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const nextShare = applyWheelStep(careShareA, deltaSteps, {
      step: 0.01,
      min: 0,
      max: 1,
      decimals: 4,
    });
    applySliderShare(nextShare);
  });

  const ratioAWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const stepped = stepRatioPreservingSum('a', deltaSteps, ratioA, ratioB, 1);
    if (!stepped) return;
    setRatioA(stepped.nextA);
    setRatioB(stepped.nextB);
    setSuppressField(null);
    onChange(stepped.share);
  });

  const ratioBWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const stepped = stepRatioPreservingSum('b', deltaSteps, ratioA, ratioB, 1);
    if (!stepped) return;
    setRatioA(stepped.nextA);
    setRatioB(stepped.nextB);
    setSuppressField(null);
    onChange(stepped.share);
  });

  return (
    <div className="care-box">
      <div className="care-header">
        <label htmlFor="care-share-slider">{ui.careShareLabel}</label>
        <span className="badge">
          {formatPercent(pctA, locale)} % / {formatPercent(pctB, locale)} %
        </span>
      </div>

      <input
        ref={sliderWheelRef}
        id="care-share-slider"
        className="care-slider"
        type="range"
        min={0}
        max={100}
        step={1}
        value={pctA}
        onChange={(e) => applySliderShare(clampPercent(Number(e.target.value)) / 100)}
        aria-label={ui.careShareLabel}
      />

      <div className="care-split-inputs">
        <div className="field">
          <label htmlFor="care-ratio-a">
            {formatParentName(parentALabel ?? 'parent_a', locale)} (%)
          </label>
          <input
            ref={ratioAWheelRef}
            id="care-ratio-a"
            type="text"
            inputMode="decimal"
            value={ratioA}
            onFocus={(e) => {
              if (e.currentTarget.value === '0') {
                e.currentTarget.select();
                selectOnMouseUpRef.current = 'a';
              }
            }}
            onMouseUp={(e) => {
              if (selectOnMouseUpRef.current === 'a') {
                selectOnMouseUpRef.current = null;
                e.preventDefault();
              }
            }}
            onChange={(e) => handleRatioEdit('a', e.target.value)}
            onBlur={() => handleRatioBlur('a')}
          />
        </div>
        <div className="field">
          <label htmlFor="care-ratio-b">
            {formatParentName(parentBLabel ?? 'parent_b', locale)} (%)
          </label>
          <input
            ref={ratioBWheelRef}
            id="care-ratio-b"
            type="text"
            inputMode="decimal"
            value={ratioB}
            onFocus={(e) => {
              if (e.currentTarget.value === '0') {
                e.currentTarget.select();
                selectOnMouseUpRef.current = 'b';
              }
            }}
            onMouseUp={(e) => {
              if (selectOnMouseUpRef.current === 'b') {
                selectOnMouseUpRef.current = null;
                e.preventDefault();
              }
            }}
            onChange={(e) => handleRatioEdit('b', e.target.value)}
            onBlur={() => handleRatioBlur('b')}
          />
        </div>
      </div>

      <div className="preset-row">
        <span className="preset-label">{ui.careSharePresets}:</span>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className={`btn btn-sm ${Math.abs(careShareA - preset.value) < 0.001 ? 'btn-primary' : ''}`}
            onClick={() => {
              setRatioA(preset.ratioA);
              setRatioB(preset.ratioB);
              setSuppressField(null);
              onChange(preset.value);
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}
