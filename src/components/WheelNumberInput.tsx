import { applyWheelStep, useWheelStep } from '../hooks/useWheelStep';

interface WheelNumberInputProps {
  id: string;
  value: number;
  min?: number;
  max?: number;
  step: number;
  shiftStep?: number;
  decimals?: number;
  disabled?: boolean;
  onValueChange: (next: number) => void;
}

export function WheelNumberInput({
  id,
  value,
  min,
  max,
  step,
  shiftStep,
  decimals = 0,
  disabled = false,
  onValueChange,
}: WheelNumberInputProps) {
  const wheelRef = useWheelStep<HTMLInputElement>((deltaSteps, event) => {
    const activeStep = shiftStep !== undefined && event.shiftKey ? shiftStep : step;
    const next = applyWheelStep(value, deltaSteps, {
      step: activeStep,
      min,
      max,
      decimals,
    });
    onValueChange(next);
  }, !disabled);

  return (
    <input
      ref={wheelRef}
      id={id}
      type="number"
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      onChange={(e) => {
        const raw = Number(e.target.value);
        let next = Number.isFinite(raw) ? raw : 0;
        if (min !== undefined && next < min) next = min;
        if (max !== undefined && next > max) next = max;
        onValueChange(next);
      }}
    />
  );
}
