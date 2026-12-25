import type { AgeBracket } from './types';

export interface ParsedBirthDate {
  year: number;
  month?: number;
  day?: number;
}

export interface DerivedAgeInfo {
  ageAtYearStart: number;
  ageAtYearEnd: number;
  bracketAtYearStart: AgeBracket;
  bracketAtYearEnd: AgeBracket;
  crossesBracketMidYear: boolean;
  switchMonth?: number;
}

const BIRTH_DATE_RE = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/;
const MIN_YEAR = 1900;
const MAX_YEAR = 2200;

export function daysInMonth(year: number, month: number): number {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return 0;
  }
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function parseBirthDate(raw: string): ParsedBirthDate | null {
  if (typeof raw !== 'string') return null;
  const match = BIRTH_DATE_RE.exec(raw.trim());
  if (!match) return null;

  const year = Number(match[1]);
  if (!Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) return null;

  if (match[2] === undefined) {
    return { year };
  }

  const month = Number(match[2]);
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;

  if (match[3] === undefined) {
    return { year, month };
  }

  const day = Number(match[3]);
  const maxDay = daysInMonth(year, month);
  if (!Number.isInteger(day) || day < 1 || day > maxDay) return null;

  return { year, month, day };
}

export function formatBirthDate(parts: {
  year?: number | null;
  month?: number | null;
  day?: number | null;
}): string | undefined {
  const { year, month, day } = parts;
  if (year == null || !Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) {
    return undefined;
  }
  const yyyy = String(year).padStart(4, '0');
  if (month == null || !Number.isInteger(month) || month < 1 || month > 12) {
    return yyyy;
  }
  const mm = String(month).padStart(2, '0');
  if (day == null || !Number.isInteger(day)) {
    return `${yyyy}-${mm}`;
  }
  const maxDay = daysInMonth(year, month);
  if (day < 1 || day > maxDay) {
    return `${yyyy}-${mm}`;
  }
  const dd = String(day).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function ageToAgeBracket(age: number): AgeBracket {
  if (age <= 2) return '0-2';
  if (age <= 9) return '3-9';
  if (age <= 18) return '10-18';
  return '19+';
}

export function deriveAgeInfoForYear(birth: string, referenceYear: number): DerivedAgeInfo | null {
  const parsed = parseBirthDate(birth);
  if (!parsed || !Number.isInteger(referenceYear)) return null;

  const ageAtYearEnd = Math.max(0, referenceYear - parsed.year);
  const ageAtYearStart =
    parsed.month !== undefined && parsed.month > 1 ? Math.max(0, ageAtYearEnd - 1) : ageAtYearEnd;

  const bracketAtYearStart = ageToAgeBracket(ageAtYearStart);
  const bracketAtYearEnd = ageToAgeBracket(ageAtYearEnd);
  const crossesBracketMidYear = bracketAtYearStart !== bracketAtYearEnd;

  const info: DerivedAgeInfo = {
    ageAtYearStart,
    ageAtYearEnd,
    bracketAtYearStart,
    bracketAtYearEnd,
    crossesBracketMidYear,
  };
  if (crossesBracketMidYear && parsed.month !== undefined) {
    info.switchMonth = parsed.month;
  }
  return info;
}
