import { useEffect, useRef, useState, type RefCallback } from 'react';

export interface WheelStepOptions {
  step: number;
  min?: number;
  max?: number;
  decimals?: number;
}

/**
 * Pure helper applying discrete wheel steps with rounding and optional bounds clamping.
 */
export function applyWheelStep(
  current: number,
  deltaSteps: number,
  options: WheelStepOptions,
): number {
  const { step, min, max, decimals = 4 } = options;
  const safeCurrent = Number.isFinite(current) ? current : 0;
  let next = safeCurrent + deltaSteps * step;

  const factor = 10 ** decimals;
  next = Math.round(next * factor) / factor;

  if (min !== undefined && next < min) next = min;
  if (max !== undefined && next > max) next = max;

  return Object.is(next, -0) ? 0 : next;
}

/**
 * Returns a callback ref that attaches a non-passive `wheel` listener to the DOM element
 * whenever it mounts/remounts (surviving tab switches, card collapses, and model toggles).
 * Scroll up (`deltaY < 0`) passes `+1`, scroll down (`deltaY > 0`) passes `-1`.
 */
export function useWheelStep<T extends HTMLElement>(
  onStep: (deltaSteps: number, event: WheelEvent) => void,
  enabled = true,
): RefCallback<T> {
  const [element, setElement] = useState<T | null>(null);
  const callbackRef = useRef(onStep);
  callbackRef.current = onStep;

  useEffect(() => {
    if (!element || !enabled) return;

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY === 0) return;
      event.preventDefault();
      event.stopPropagation();
      callbackRef.current(event.deltaY < 0 ? 1 : -1, event);
    };

    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      element.removeEventListener('wheel', handleWheel);
    };
  }, [element, enabled]);

  return setElement;
}
