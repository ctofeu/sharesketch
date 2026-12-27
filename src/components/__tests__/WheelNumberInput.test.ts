import { describe, expect, it } from 'vitest';
import { finalizeNumericValue, sanitizeNumericInput } from '../WheelNumberInput';

describe('sanitizeNumericInput', () => {
  it('strips redundant leading zeros while preserving valid decimals', () => {
    expect(sanitizeNumericInput('01200', { allowDecimal: true, allowNegative: false })).toBe('1200');
    expect(sanitizeNumericInput('01', { allowDecimal: true, allowNegative: false })).toBe('1');
    expect(sanitizeNumericInput('00', { allowDecimal: true, allowNegative: false })).toBe('0');
    expect(sanitizeNumericInput('-05', { allowDecimal: true, allowNegative: true })).toBe('-5');
    expect(sanitizeNumericInput('0.5', { allowDecimal: true, allowNegative: false })).toBe('0.5');
    expect(sanitizeNumericInput('0,5', { allowDecimal: true, allowNegative: false })).toBe('0,5');
    expect(sanitizeNumericInput('00.5', { allowDecimal: true, allowNegative: false })).toBe('0.5');
    expect(sanitizeNumericInput('-00,5', { allowDecimal: true, allowNegative: true })).toBe('-0,5');
  });

  it('strips whitespace and supports empty string and intermediate tokens', () => {
    expect(sanitizeNumericInput('1 200', { allowDecimal: false, allowNegative: false })).toBe('1200');
    expect(sanitizeNumericInput('', { allowDecimal: false, allowNegative: false })).toBe('');
    expect(sanitizeNumericInput('-', { allowDecimal: true, allowNegative: true })).toBe('-');
    expect(sanitizeNumericInput(',', { allowDecimal: true, allowNegative: false })).toBe(',');
    expect(sanitizeNumericInput('-.', { allowDecimal: true, allowNegative: true })).toBe('-.');
  });

  it('rejects disallowed characters, negatives, decimals, and multiple separators', () => {
    expect(sanitizeNumericInput('12a', { allowDecimal: true, allowNegative: false })).toBeNull();
    expect(sanitizeNumericInput('1.2.3', { allowDecimal: true, allowNegative: false })).toBeNull();
    expect(sanitizeNumericInput('1,2.3', { allowDecimal: true, allowNegative: false })).toBeNull();
    expect(sanitizeNumericInput('-5', { allowDecimal: true, allowNegative: false })).toBeNull();
    expect(sanitizeNumericInput('1-2', { allowDecimal: true, allowNegative: true })).toBeNull();
    expect(sanitizeNumericInput('12,5', { allowDecimal: false, allowNegative: false })).toBeNull();
  });
});

describe('finalizeNumericValue', () => {
  it('parses comma decimals, clamps bounds, rounds, and normalizes -0', () => {
    expect(
      finalizeNumericValue('12,345', { min: 0, max: 100, decimals: 2, fallback: 0 }),
    ).toBe(12.35);
    expect(
      finalizeNumericValue('150', { min: 0, max: 100, decimals: 1, fallback: 0 }),
    ).toBe(100);
    expect(
      finalizeNumericValue('-10', { min: 0, max: 100, decimals: 0, fallback: 0 }),
    ).toBe(0);
    expect(
      finalizeNumericValue('', { min: 0, decimals: 0, fallback: 0 }),
    ).toBe(0);
    expect(
      finalizeNumericValue('-', { min: -100, max: 100, decimals: 0, fallback: 0 }),
    ).toBe(0);
    expect(
      finalizeNumericValue('-0', { min: -100, max: 100, decimals: 0, fallback: 0 }),
    ).toBe(0);
  });

  it('preserves low-unit FX rates such as HUF 0.0025', () => {
    expect(
      finalizeNumericValue('0,0025', { min: 0.0001, max: 20, decimals: 4, fallback: 0.0001 }),
    ).toBe(0.0025);
    expect(
      finalizeNumericValue('', { min: 0.0001, max: 20, decimals: 4, fallback: 0.0001 }),
    ).toBe(0.0001);
  });
});
