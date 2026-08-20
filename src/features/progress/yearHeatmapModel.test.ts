import { describe, expect, it } from 'vitest';

import { WorkoutEntry, WorkoutType } from '@/types/domain';
import {
  buildHeatmapWeeks,
  calculateHeatmapScrollOffset,
  findHeatmapFocusWeek,
  heatmapMonthLabels,
  heatmapWeekdayLabels,
} from './yearHeatmapModel';

function workout(date: string, type: WorkoutType = 'STRENGTH'): WorkoutEntry {
  return { id: date, profileId: 'p1', date, type, createdAt: '', updatedAt: '' };
}

describe('year heatmap model', () => {
  it('builds a Monday-first grid containing every day of a normal year', () => {
    const weeks = buildHeatmapWeeks(2026);
    const dates = weeks.flat().filter((date): date is string => date !== null);

    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(dates).toHaveLength(365);
    expect(dates[0]).toBe('2026-01-01');
    expect(dates.at(-1)).toBe('2026-12-31');
    expect(weeks[0]?.slice(0, 3)).toEqual([null, null, null]);
  });

  it('includes leap day in leap years', () => {
    const dates = buildHeatmapWeeks(2024).flat().filter(Boolean);
    expect(dates).toHaveLength(366);
    expect(dates).toContain('2024-02-29');
  });

  it('focuses the latest completed workout and ignores future entries', () => {
    const weeks = buildHeatmapWeeks(2026);
    const entries = [workout('2026-03-02'), workout('2026-08-12'), workout('2026-12-01')];
    const index = findHeatmapFocusWeek(weeks, entries, '2026-08-14');

    expect(weeks[index]).toContain('2026-08-12');
    expect(weeks[index]).not.toContain('2026-12-01');
  });

  it('can focus the end of a past year when that year has no workouts', () => {
    const weeks = buildHeatmapWeeks(2025);
    const index = findHeatmapFocusWeek(weeks, [], '2025-12-31');

    expect(weeks[index]).toContain('2025-12-31');
  });

  it('clamps automatic scrolling to the available horizontal range', () => {
    expect(calculateHeatmapScrollOffset(0, 320, 882)).toBe(0);
    expect(calculateHeatmapScrollOffset(32, 320, 882)).toBeGreaterThan(0);
    expect(calculateHeatmapScrollOffset(52, 320, 882)).toBe(560);
    expect(calculateHeatmapScrollOffset(10, 900, 882)).toBe(0);
  });

  it('returns all seven localized weekday labels', () => {
    const labels = heatmapWeekdayLabels('tr-TR');
    expect(labels).toHaveLength(7);
    expect(new Set(labels).size).toBe(7);
    expect(labels.every((label) => label.length > 0)).toBe(true);
  });

  it('places all twelve localized month labels on their starting weeks', () => {
    const labels = heatmapMonthLabels(buildHeatmapWeeks(2026), 'tr-TR').filter(Boolean);
    expect(labels).toHaveLength(12);
    expect(labels[0]).toMatch(/oca/i);
    expect(labels.at(-1)).toMatch(/ara/i);
  });
});
