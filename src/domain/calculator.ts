import type { V1ScenarioPayload } from './types';
import { getAllV2Children, type V2ScenarioPayload } from './v2Types';

export type CalcEvalResult =
  | { ok: true; value: number; formatted: string }
  | { ok: false; reason: 'empty' | 'syntax' | 'div_zero' | 'overflow' | 'too_complex' };

const MAX_EXPRESSION_LENGTH = 512;
const MAX_NESTING_DEPTH = 32;

type Token =
  | { type: 'number'; value: number }
  | { type: 'op'; value: '+' | '-' | '*' | '/' }
  | { type: 'lparen' }
  | { type: 'rparen' };

export function formatCalcNumber(value: number): string {
  if (!Number.isFinite(value)) return 'NaN';
  if (Math.abs(value) < 1e-12 || Object.is(value, -0)) return '0';
  const cleaned = Number(value.toPrecision(12));
  return Object.is(cleaned, -0) ? '0' : String(cleaned);
}

function normalizeExpression(input: string): string {
  return input
    .replace(/\u00d7/g, '*') // ×
    .replace(/\u00f7/g, '/') // ÷
    .replace(/[\u2212\u2013\u2014]/g, '-') // − – —
    .replace(/,/g, '.');
}

function tokenize(source: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;

  while (i < source.length) {
    const ch = source[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let seenDot = false;
      while (i < source.length) {
        const c = source[i];
        if (c >= '0' && c <= '9') {
          numStr += c;
          i++;
        } else if (c === '.' && !seenDot) {
          seenDot = true;
          numStr += c;
          i++;
        } else {
          break;
        }
      }
      if (numStr === '.' || !Number.isFinite(Number(numStr))) {
        return null;
      }
      // Reject immediately adjacent dot like 1.2.3
      if (i < source.length && source[i] === '.') {
        return null;
      }
      tokens.push({ type: 'number', value: Number(numStr) });
      continue;
    }

    return null;
  }

  return tokens;
}

/**
 * Pure recursive-descent arithmetic evaluator supporting +, -, *, /, unary +/-,
 * nested parentheses, dot/comma decimals, and Unicode ×/÷/−.
 * Never uses `eval` or `Function`.
 */
export function evaluateExpression(input: string): CalcEvalResult {
  if (typeof input !== 'string') return { ok: false, reason: 'syntax' };
  const trimmed = input.trim();
  if (trimmed.length === 0) return { ok: false, reason: 'empty' };
  if (trimmed.length > MAX_EXPRESSION_LENGTH) return { ok: false, reason: 'too_complex' };

  const tokens = tokenize(normalizeExpression(trimmed));
  if (!tokens || tokens.length === 0) return { ok: false, reason: 'syntax' };

  let pos = 0;
  let errorReason: 'syntax' | 'div_zero' | 'overflow' | 'too_complex' | null = null;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token | undefined => tokens[pos++];

  const parseExpression = (depth: number): number => {
    let left = parseTerm(depth);
    if (errorReason) return 0;

    while (!errorReason) {
      const tok = peek();
      if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        consume();
        const right = parseTerm(depth);
        if (errorReason) return 0;
        left = tok.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  const parseTerm = (depth: number): number => {
    let left = parseUnary(depth);
    if (errorReason) return 0;

    while (!errorReason) {
      const tok = peek();
      if (tok && tok.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        consume();
        const right = parseUnary(depth);
        if (errorReason) return 0;
        if (tok.value === '/') {
          if (right === 0) {
            errorReason = 'div_zero';
            return 0;
          }
          left /= right;
        } else {
          left *= right;
        }
      } else {
        break;
      }
    }
    return left;
  };

  const parseUnary = (depth: number): number => {
    if (depth > MAX_NESTING_DEPTH) {
      errorReason = 'too_complex';
      return 0;
    }
    const tok = peek();
    if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
      consume();
      const val = parseUnary(depth + 1);
      return tok.value === '-' ? -val : val;
    }
    return parsePrimary(depth);
  };

  const parsePrimary = (depth: number): number => {
    const tok = consume();
    if (!tok) {
      errorReason = 'syntax';
      return 0;
    }

    if (tok.type === 'number') {
      return tok.value;
    }

    if (tok.type === 'lparen') {
      if (depth + 1 > MAX_NESTING_DEPTH) {
        errorReason = 'too_complex';
        return 0;
      }
      const value = parseExpression(depth + 1);
      if (errorReason) return 0;
      const close = consume();
      if (!close || close.type !== 'rparen') {
        errorReason = 'syntax';
        return 0;
      }
      return value;
    }

    errorReason = 'syntax';
    return 0;
  };

  const value = parseExpression(0);
  if (errorReason) return { ok: false, reason: errorReason };
  if (pos !== tokens.length) return { ok: false, reason: 'syntax' };
  if (!Number.isFinite(value)) return { ok: false, reason: 'overflow' };

  const normalized = Math.abs(value) < 1e-12 || Object.is(value, -0) ? 0 : value;
  return { ok: true, value: normalized, formatted: formatCalcNumber(normalized) };
}

/**
 * Builds one combined arithmetic expression representing the active child-support calculation.
 * - In V1 / `between_parents` mode: computes `deltaA`.
 * - In V2 `direct_to_child` mode: computes total direct payments (`contributionA + contributionB`).
 * When `monthly` is true, wraps the annual expression with `(...) / 12`.
 */
export function buildScenarioExpression(
  payload: V1ScenarioPayload | V2ScenarioPayload,
  options: { monthly?: boolean } = {},
): string {
  const netA = formatCalcNumber(payload.parents.a.netAnnual);
  const netB = formatCalcNumber(payload.parents.b.netAnnual);

  if (payload.v === 2 && payload.children && payload.children.length > 0) {
    const all = getAllV2Children(payload);
    const hasBetween = all.some((c) => c.payoutMode === 'between_parents');
    const parts = hasBetween
      ? all
          .filter((c) => c.payoutMode === 'between_parents')
          .map((c) => {
            const pA = formatCalcNumber(c.pctA);
            const pB = formatCalcNumber(c.pctB);
            const csA = formatCalcNumber(c.careShareA);
            return `((${netA} * (${pA} / 100)) - (((${netA} * (${pA} / 100)) + (${netB} * (${pB} / 100))) * ${csA}))`;
          })
      : all.map((c) => {
          const pA = formatCalcNumber(c.pctA);
          const pB = formatCalcNumber(c.pctB);
          return `((${netA} * (${pA} / 100)) + (${netB} * (${pB} / 100)))`;
        });
    const combined = parts.join(' + ');
    return options.monthly ? `(${combined}) / 12` : combined;
  }

  const pctA = formatCalcNumber(payload.parents.a.pct);
  const pctB = formatCalcNumber(payload.parents.b.pct);

  const isDirectToChild =
    'payoutMode' in payload.child && payload.child.payoutMode === 'direct_to_child';

  if (isDirectToChild) {
    const totalAnnual = `(${netA} * (${pctA} / 100)) + (${netB} * (${pctB} / 100))`;
    return options.monthly ? `(${totalAnnual}) / 12` : totalAnnual;
  }

  const careShareA = formatCalcNumber(payload.child.careShareA);
  const annual = `(${netA} * (${pctA} / 100)) - (((${netA} * (${pctA} / 100)) + (${netB} * (${pctB} / 100))) * ${careShareA})`;
  return options.monthly ? `(${annual}) / 12` : annual;
}

/**
 * Parses two ratio inputs (e.g. "22" and "28") and returns parent_a's care share in [0, 1],
 * rounded to 4 decimals. Returns null if either input is invalid, negative, or sum is 0.
 */
export function computeCareShareFromRatio(rawA: string, rawB: string): number | null {
  const normA = rawA.trim().replace(',', '.');
  const normB = rawB.trim().replace(',', '.');
  if (normA === '' || normB === '') return null;

  const a = Number(normA);
  const b = Number(normB);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b < 0) return null;

  const sum = a + b;
  if (sum <= 0) return null;

  return Math.round((a / sum) * 10000) / 10000;
}

/**
 * Symmetric ratio edit handler:
 * - If `suppressField !== editedField` and the entered value is in [10, 100],
 *   the other field is automatically set to `100 - value`.
 * - Marks the other field as `nextSuppressField` so immediately editing the other field
 *   next does NOT trigger auto-complement.
 */
export function computeRatioEdit(
  editedField: 'a' | 'b',
  rawValue: string,
  currentA: string,
  currentB: string,
  suppressField: 'a' | 'b' | null,
): {
  nextA: string;
  nextB: string;
  nextSuppressField: 'a' | 'b' | null;
  share: number | null;
} {
  const otherField: 'a' | 'b' = editedField === 'a' ? 'b' : 'a';
  let nextA = editedField === 'a' ? rawValue : currentA;
  let nextB = editedField === 'b' ? rawValue : currentB;
  let nextSuppressField: 'a' | 'b' | null;

  if (suppressField === editedField) {
    nextSuppressField = editedField;
  } else {
    const norm = rawValue.trim().replace(',', '.');
    const parsed = norm === '' ? Number.NaN : Number(norm);
    if (Number.isFinite(parsed) && parsed >= 10 && parsed <= 100) {
      const complement = formatCalcNumber(100 - parsed);
      if (otherField === 'a') {
        nextA = complement;
      } else {
        nextB = complement;
      }
    }
    nextSuppressField = otherField;
  }

  return {
    nextA,
    nextB,
    nextSuppressField,
    share: computeCareShareFromRatio(nextA, nextB),
  };
}

/**
 * Steps either ratio field by `deltaSteps * step` while keeping `a + b` constant.
 * Clamps cleanly within `[0, sum]`. Returns null if current sum is invalid or <= 0.
 */
export function stepRatioPreservingSum(
  scrolledField: 'a' | 'b',
  deltaSteps: number,
  rawA: string,
  rawB: string,
  step = 1,
): { nextA: string; nextB: string; share: number } | null {
  const parseNonNeg = (raw: string): number => {
    const num = Number(raw.trim().replace(',', '.'));
    return Number.isFinite(num) && num >= 0 ? num : 0;
  };

  const a = parseNonNeg(rawA);
  const b = parseNonNeg(rawB);
  const sum = Math.round((a + b) * 10000) / 10000;
  if (!Number.isFinite(sum) || sum <= 0) return null;

  let nextANum: number;
  let nextBNum: number;

  if (scrolledField === 'a') {
    nextANum = Math.min(sum, Math.max(0, Math.round((a + deltaSteps * step) * 10000) / 10000));
    nextBNum = Math.max(0, Math.round((sum - nextANum) * 10000) / 10000);
  } else {
    nextBNum = Math.min(sum, Math.max(0, Math.round((b + deltaSteps * step) * 10000) / 10000));
    nextANum = Math.max(0, Math.round((sum - nextBNum) * 10000) / 10000);
  }

  const nextA = formatCalcNumber(nextANum);
  const nextB = formatCalcNumber(nextBNum);
  const share = computeCareShareFromRatio(nextA, nextB);
  if (share === null) return null;

  return { nextA, nextB, share };
}
