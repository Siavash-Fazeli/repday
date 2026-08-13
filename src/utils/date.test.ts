import { describe, expect, it } from 'vitest';

import { addDays, daysInclusive, endOfMonthKey, endOfWeekKey, isDateKey, startOfWeekKey } from './date';

describe('local calendar date utilities', () => {
  it('handles Monday weeks across a year boundary', () => {
    expect(startOfWeekKey('2026-01-01')).toBe('2025-12-29');
    expect(endOfWeekKey('2026-01-01')).toBe('2026-01-04');
  });

  it('handles leap years and month boundaries', () => {
    expect(endOfMonthKey('2024-02-10')).toBe('2024-02-29');
    expect(addDays('2024-02-29', 1)).toBe('2024-03-01');
    expect(daysInclusive('2024-02-28', '2024-03-01')).toBe(3);
  });

  it('rejects impossible calendar dates', () => {
    expect(isDateKey('2026-02-29')).toBe(false);
    expect(isDateKey('2026-13-01')).toBe(false);
    expect(isDateKey('13/08/2026')).toBe(false);
  });
});
