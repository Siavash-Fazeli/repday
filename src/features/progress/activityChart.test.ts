import { describe, expect, it } from 'vitest';

import { createActivityBars } from './activityChartModel';
import { WorkoutEntry } from '@/types/domain';

function entry(date: string): WorkoutEntry {
  return { id: date, profileId: 'p1', date, type: 'STRENGTH', createdAt: '', updatedAt: '' };
}

describe('activity chart data', () => {
  it('creates seven localized daily bars for a week and marks future days', () => {
    const bars = createActivityBars([entry('2026-08-17'), entry('2026-08-19')], 'week', '2026-08-17', '2026-08-23', '2026-08-01', '2026-08-20', 'en-GB');
    expect(bars).toHaveLength(7);
    expect(bars.map((bar) => bar.value)).toEqual([1, 0, 1, 0, 0, 0, 0]);
    expect(bars[4]!.future).toBe(true);
  });

  it('excludes dates before tracking began', () => {
    const bars = createActivityBars([entry('2026-08-03'), entry('2026-08-12')], 'month', '2026-08-01', '2026-08-31', '2026-08-10', '2026-08-20', 'en-GB');
    expect(bars[2]).toMatchObject({ value: 0, tracked: false });
    expect(bars[11]).toMatchObject({ value: 1, tracked: true });
  });

  it('groups a year into twelve monthly totals', () => {
    const bars = createActivityBars([entry('2026-01-03'), entry('2026-01-05'), entry('2026-08-12')], 'year', '2026-01-01', '2026-12-31', '2026-01-01', '2026-08-20', 'en-GB');
    expect(bars).toHaveLength(12);
    expect(bars[0]!.value).toBe(2);
    expect(bars[7]!.value).toBe(1);
    expect(bars[8]!.future).toBe(true);
  });
});
