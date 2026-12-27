import { useEffect, useRef, useState } from 'react';
import { applyWheelStep, useWheelStep } from '../hooks/useWheelStep';

export interface SanitizeNumericOptions {
  allowDecimal: boolean;
  allowNegative: boolean;
}

export interface FinalizeNumericOptions {
  min?: number;
  max?: number;
  decimals: number;
  fallback: number;
}

const INTERMEDIATE_NUMERIC_TOKENS = new Set(['-', '.', ',', '-.', '-,']);

/**
 * Pure helper that strips whitespace, validates allowed numeric characters,
 * and normalizes redundant leading zeros while preserving decimals like `0.5` / `0,5`.
 * Returns `null` if the raw string contains disallowed characters or multiple separators.
 */
export function sanitizeNumericInput(
  raw: string,
  options: SanitizeNumericOptions,
): string | null {
  const compact = raw.replace(/\s+/g, '');
  if (compact === '') return '';

  const isNeg = compact.startsWith('-');
  if (isNeg && !options.allowNegative) return null;

  const body = isNeg ? compact.slice(1) : compact;
  if (body.includes('-')) return null;

  const allowedRe = options.allowDecimal ? /^[0-9.,]*$/ : /^[0-9]*$/;
  if (!allowedRe.test(body)) return null;

  if (options.allowDecimal) {
    const separators = body.match(/[.,]/g);
    if (separators && separators.length > 1) return null;
  }

  let normalized = (isNeg ? '-' : '') + body;
  normalized = normalized.replace(/^(-?)0+(\d)/, '$1$2');
  normalized = normalized.replace(/^(-?)0+(0[.,])/, '$1$2');
  return normalized;
}

/**
 * Pure helper that parses, clamps, and rounds a numeric draft string on blur.
 */
export function finalizeNumericValue(
  draft: string,
  options: FinalizeNumericOptions,
): number {
  const trimmed = draft.trim().replace(',', '.');
  const parsed = trimmed === '' || INTERMEDIATE_NUMERIC_TOKENS.has(trimmed) ? Number.NaN : Number(trimmed);
  let next = Number.isFinite(parsed) ? parsed : options.fallback;

  if (options.min !== undefined && next < options.min) next = options.min;
  if (options.max !== undefined && next > options.max) next = options.max;

  const factor = 10 ** options.decimals;
  next = Math.round(next * factor) / factor;

  if (options.min !== undefined && next < options.min) next = options.min;
  if (options.max !== undefined && next > options.max) next = options.max;

  return Object.is(next, -0) ? 0 : next;
}

interface CommonWheelNumberInputProps {
  id: string;
  min?: number;
  max?: number;
  step: number;
  shiftStep?: number;
  decimals?: number;
  disabled?: boolean;
  placeholder?: string;
}

interface BaseWheelNumberInputProps extends CommonWheelNumberInputProps {
  value: number | undefined;
  allowEmpty: boolean;
  onValueChange: (next: number | undefined) => void;
}

function BaseWheelNumberInput({
  id,
  value,
  min,
  max,
  step,
  shiftStep,
  decimals = 0,
  disabled = false,
  placeholder,
  allowEmpty,
  onValueChange,
}: BaseWheelNumberInputProps) {
  const allowDecimal = decimals > 0;
  const allowNegative = min === undefined || min < 0;
  const inputMode = allowNegative ? 'text' : allowDecimal ? 'decimal' : 'numeric';
  const fallbackValue = min !== undefined && min > 0 ? min : 0;

  const [draft, setDraft] = useState<string>(() => (value === undefined ? '' : String(value)));
  const ownEditPendingRef = useRef(false);
  const selectOnMouseUpRef = useRef(false);

  useEffect(() => {
    if (!ownEditPendingRef.current) {
      setDraft(value === undefined ? '' : String(value));
    }
  }, [value]);

  useEffect(() => {
    ownEditPendingRef.current = false;
  });

  const applyStep = (deltaSteps: number, shiftKey: boolean) => {
    const normalizedDraft = draft.trim().replace(',', '.');
    const parsedDraft =
      normalizedDraft !== '' && !INTERMEDIATE_NUMERIC_TOKENS.has(normalizedDraft)
        ? Number(normalizedDraft)
        : Number.NaN;
    const base = Number.isFinite(parsedDraft)
      ? parsedDraft
      : (value ?? fallbackValue);
    const activeStep = shiftStep !== undefined && shiftKey ? shiftStep : step;
    const next = applyWheelStep(base, deltaSteps, {
      step: activeStep,
      min,
      max,
      decimals,
    });
    ownEditPendingRef.current = true;
    setDraft(String(next));
    onValueChange(next);
  };

  const wheelRef = useWheelStep<HTMLInputElement>((deltaSteps, event) => {
    applyStep(deltaSteps, event.shiftKey);
  }, !disabled);

  return (
    <input
      ref={wheelRef}
      id={id}
      type="text"
      inputMode={inputMode}
      autoComplete="off"
      spellCheck={false}
      placeholder={placeholder}
      value={draft}
      disabled={disabled}
      onFocus={(e) => {
        if (e.currentTarget.value === '0') {
          e.currentTarget.select();
          selectOnMouseUpRef.current = true;
        }
      }}
      onMouseUp={(e) => {
        if (selectOnMouseUpRef.current) {
          selectOnMouseUpRef.current = false;
          e.preventDefault();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          applyStep(1, e.shiftKey);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          applyStep(-1, e.shiftKey);
        }
      }}
      onChange={(e) => {
        const sanitized = sanitizeNumericInput(e.target.value, {
          allowDecimal,
          allowNegative,
        });
        if (sanitized === null) return;
        setDraft(sanitized);

        if (sanitized === '') {
          if (allowEmpty) {
            ownEditPendingRef.current = true;
            onValueChange(undefined);
          } else if (min === undefined || min <= 0) {
            ownEditPendingRef.current = true;
            onValueChange(0);
          }
          return;
        }

        if (INTERMEDIATE_NUMERIC_TOKENS.has(sanitized)) return;

        const parsed = Number(sanitized.replace(',', '.'));
        if (!Number.isFinite(parsed)) return;

        if (min !== undefined && parsed < min) {
          if (min <= 0) {
            ownEditPendingRef.current = true;
            onValueChange(min);
          }
          return;
        }

        let next = max !== undefined && parsed > max ? max : parsed;
        if (Object.is(next, -0)) next = 0;

        ownEditPendingRef.current = true;
        onValueChange(next);
      }}
      onBlur={() => {
        selectOnMouseUpRef.current = false;
        const trimmed = draft.trim();
        if (allowEmpty && (trimmed === '' || INTERMEDIATE_NUMERIC_TOKENS.has(trimmed))) {
          setDraft('');
          if (value !== undefined) {
            ownEditPendingRef.current = true;
            onValueChange(undefined);
          }
          return;
        }

        const finalized = finalizeNumericValue(draft, {
          min,
          max,
          decimals,
          fallback: fallbackValue,
        });
        setDraft(String(finalized));
        if (finalized !== value) {
          ownEditPendingRef.current = true;
          onValueChange(finalized);
        }
      }}
    />
  );
}

interface WheelNumberInputProps extends CommonWheelNumberInputProps {
  value: number;
  onValueChange: (next: number) => void;
}

export function WheelNumberInput({ onValueChange, ...props }: WheelNumberInputProps) {
  return (
    <BaseWheelNumberInput
      {...props}
      allowEmpty={false}
      onValueChange={(next) => {
        if (next !== undefined) onValueChange(next);
      }}
    />
  );
}

interface WheelOptionalNumberInputProps extends CommonWheelNumberInputProps {
  value: number | undefined;
  onValueChange: (next: number | undefined) => void;
}

export function WheelOptionalNumberInput({
  onValueChange,
  ...props
}: WheelOptionalNumberInputProps) {
  return (
    <BaseWheelNumberInput
      {...props}
      allowEmpty={true}
      onValueChange={onValueChange}
    />
  );
}
