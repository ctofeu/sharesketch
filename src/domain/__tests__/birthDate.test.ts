import { describe, expect, it } from 'vitest';
import {
  ageToAgeBracket,
  daysInMonth,
  deriveAgeInfoForYear,
  formatBirthDate,
  parseBirthDate,
} from '../birthDate';

describe('birthDate helpers', () => {
  it('validates daysInMonth including leap years', () => {
    expect(daysInMonth(2020, 2)).toBe(29);
    expect(daysInMonth(2021, 2)).toBe(28);
    expect(daysInMonth(2000, 2)).toBe(29);
    expect(daysInMonth(1900, 2)).toBe(28);
    expect(daysInMonth(2026, 4)).toBe(30);
    expect(daysInMonth(2026, 12)).toBe(31);
    expect(daysInMonth(2026, 13)).toBe(0);
  });

  it('parses valid YYYY, YYYY-MM, YYYY-MM-DD and rejects invalid dates', () => {
    expect(parseBirthDate('2016')).toEqual({ year: 2016 });
    expect(parseBirthDate('2016-07')).toEqual({ year: 2016, month: 7 });
    expect(parseBirthDate('2020-02-29')).toEqual({ year: 2020, month: 2, day: 29 });

    expect(parseBirthDate('2021-02-29')).toBeNull();
    expect(parseBirthDate('2016-00')).toBeNull();
    expect(parseBirthDate('2016-13')).toBeNull();
    expect(parseBirthDate('2016-04-31')).toBeNull();
    expect(parseBirthDate('1899')).toBeNull();
    expect(parseBirthDate('2201')).toBeNull();
    expect(parseBirthDate('16-07-01')).toBeNull();
    expect(parseBirthDate('2016-7')).toBeNull();
  });

  it('formats birth date parts cleanly and ignores day without month', () => {
    expect(formatBirthDate({ year: 2016 })).toBe('2016');
    expect(formatBirthDate({ year: 2016, month: 7 })).toBe('2016-07');
    expect(formatBirthDate({ year: 2016, month: 7, day: 5 })).toBe('2016-07-05');
    expect(formatBirthDate({ year: 2016, month: null, day: 5 })).toBe('2016');
    expect(formatBirthDate({ year: 2021, month: 2, day: 29 })).toBe('2021-02');
    expect(formatBirthDate({ year: null, month: 7 })).toBeUndefined();
  });

  it('maps ages to brackets and detects mid-year bracket transitions', () => {
    expect(ageToAgeBracket(0)).toBe('0-2');
    expect(ageToAgeBracket(2)).toBe('0-2');
    expect(ageToAgeBracket(3)).toBe('3-9');
    expect(ageToAgeBracket(9)).toBe('3-9');
    expect(ageToAgeBracket(10)).toBe('10-18');
    expect(ageToAgeBracket(15)).toBe('10-18');
    expect(ageToAgeBracket(19)).toBe('19+');

    expect(deriveAgeInfoForYear('2016-07', 2026)).toEqual({
      ageAtYearStart: 9,
      ageAtYearEnd: 10,
      bracketAtYearStart: '3-9',
      bracketAtYearEnd: '10-18',
      crossesBracketMidYear: true,
      switchMonth: 7,
    });

    expect(deriveAgeInfoForYear('2016-01', 2026)).toEqual({
      ageAtYearStart: 10,
      ageAtYearEnd: 10,
      bracketAtYearStart: '10-18',
      bracketAtYearEnd: '10-18',
      crossesBracketMidYear: false,
    });

    expect(deriveAgeInfoForYear('2016', 2026)).toEqual({
      ageAtYearStart: 10,
      ageAtYearEnd: 10,
      bracketAtYearStart: '10-18',
      bracketAtYearEnd: '10-18',
      crossesBracketMidYear: false,
    });

    expect(deriveAgeInfoForYear('invalid', 2026)).toBeNull();
  });
});
