import { describe, expect, it } from 'vitest';

import { WorkoutEntry, WorkoutType } from '@/types/domain';
import { calculateMonthStats, calculateWeekStats, calculateYearStats, countWorkoutDays, goalCompletion } from './statistics';

function workout(date: string, type: WorkoutType): WorkoutEntry {
  return { id: date, profileId: 'p1', date, type, createdAt: '', updatedAt: '' };
}

describe('workout statistics', () => {
  const entries = [
    workout('2026-08-10', 'STRENGTH'),
    workout('2026-08-11', 'CARDIO'),
    workout('2026-08-12', 'STRENGTH_CARDIO'),
    workout('2026-08-13', 'STRENGTH'),
  ];

  it('bases goal completion on the configured goal and preserves overachievement', () => {
    expect(goalCompletion(4, 4)).toBe(100);
    expect(goalCompletion(5, 4)).toBe(125);
  });

  it('counts a combined day once overall and in both categories', () => {
    expect(countWorkoutDays(entries, '2026-08-10', '2026-08-16')).toEqual({
      workoutDays: 4,
      strengthDays: 3,
      cardioDays: 2,
    });
  });

  it('uses Monday through Sunday for weekly statistics', () => {
    expect(calculateWeekStats(entries, 4, '2026-08-13')).toMatchObject({
      workoutDays: 4,
      strengthDays: 3,
      cardioDays: 2,
      goal: 4,
      goalPercentage: 100,
    });
  });

  it('calculates partial leap-month statistics', () => {
    const leapEntries = [
      workout('2024-02-01', 'STRENGTH'),
      workout('2024-02-10', 'CARDIO'),
      workout('2024-02-20', 'STRENGTH_CARDIO'),
      workout('2024-02-29', 'CARDIO'),
    ];
    const stats = calculateMonthStats(leapEntries, 4, '2024-02-29');
    expect(stats.workoutDays).toBe(4);
    expect(stats.strengthDays).toBe(2);
    expect(stats.cardioDays).toBe(3);
    expect(stats.averagePerWeek).toBe(1);
  });

  it('calculates a partial year without including future entries', () => {
    const yearEntries = [...entries, workout('2026-12-01', 'CARDIO')];
    const stats = calculateYearStats(yearEntries, 4, '2026-08-13');
    expect(stats.workoutDays).toBe(4);
    expect(stats.monthlyAverage).toBe(0.5);
  });
});
