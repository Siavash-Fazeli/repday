import { describe, expect, it } from 'vitest';

import { WeeklyGoalChange, WorkoutEntry, WorkoutType } from '@/types/domain';
import { vacationDateSet } from '@/features/vacations/vacations';
import {
  boundsForPeriod,
  calculateProgressPeriodStats,
  countWorkoutDays,
  goalCompletion,
  isCurrentPeriod,
  plannedGoal,
  shiftPeriod,
} from './statistics';

function workout(date: string, type: WorkoutType): WorkoutEntry {
  return { id: date, profileId: 'p1', date, type, createdAt: '', updatedAt: '' };
}

function goal(effectiveFrom: string, weeklyGoal: number): WeeklyGoalChange {
  return { profileId: 'p1', effectiveFrom, weeklyGoal };
}

describe('workout statistics', () => {
  it('excludes a seven-day vacation from week, month and year totals and preserves the workout records', () => {
    const vacation = vacationDateSet([{ startDate: '2026-08-10', endDate: '2026-08-16' }], '2026-01-01', '2026-12-31');
    const logs = [workout('2026-08-12', 'STRENGTH_CARDIO'), workout('2026-08-17', 'CARDIO')];
    const stats = (period: 'week' | 'month' | 'year') => calculateProgressPeriodStats(logs, 7, [], period, '2026-08-12', '2026-01-01', '2026-08-20', vacation);
    expect(stats('week')).toMatchObject({ active: true, totalGoal: 0, paceGoal: 0, workoutDays: 0, averagePerWeek: 0, paceDifference: 0 });
    expect(stats('month')).toMatchObject({ totalGoal: 24, paceGoal: 13, workoutDays: 1, strengthDays: 0, cardioDays: 1, remainingGoal: 23 });
    expect(stats('year')).toMatchObject({ totalGoal: 358, paceGoal: 225, workoutDays: 1 });
    expect(logs).toHaveLength(2);
  });

  it('applies future vacation only to the full target and remaining days, using each day’s historical goal', () => {
    const dates = vacationDateSet([{ startDate: '2026-08-15', endDate: '2026-08-24' }], '2026-08-10', '2026-08-16');
    const stats = calculateProgressPeriodStats(
      [workout('2026-08-12', 'STRENGTH')], 7, [goal('2026-01-01', 3), goal('2026-08-14', 7)],
      'week', '2026-08-13', '2026-01-01', '2026-08-13', dates,
    );
    expect(stats).toMatchObject({ totalGoal: 3, paceGoal: 2, remainingCalendarDays: 1, workoutDays: 1, paceDifference: -1 });
  });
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

  it('uses calendar week, month, and year boundaries and navigates across years', () => {
    expect(boundsForPeriod('week', '2026-01-01')).toEqual({ start: '2025-12-29', end: '2026-01-04' });
    expect(boundsForPeriod('month', '2024-02-14')).toEqual({ start: '2024-02-01', end: '2024-02-29' });
    expect(boundsForPeriod('year', '2026-08-16')).toEqual({ start: '2026-01-01', end: '2026-12-31' });
    expect(shiftPeriod('week', '2026-01-01', -1)).toBe('2025-12-25');
    expect(shiftPeriod('month', '2026-01-15', -1)).toBe('2025-12-01');
    expect(shiftPeriod('year', '2026-08-16', -1)).toBe('2025-01-01');
    expect(isCurrentPeriod('month', '2026-08-01', '2026-08-16')).toBe(true);
  });

  it('calculates a full-period goal separately from the pace expected through today', () => {
    const stats = calculateProgressPeriodStats(
      entries,
      4,
      [goal('2026-01-01', 4)],
      'month',
      '2026-08-16',
      '2026-01-01',
      '2026-08-16',
    );

    expect(stats).toMatchObject({
      active: true,
      current: true,
      workoutDays: 4,
      totalGoal: 18,
      paceGoal: 9,
      remainingGoal: 14,
      remainingCalendarDays: 15,
      paceDifference: -5,
      goalPercentage: 22,
      averagePerWeek: 1.8,
    });
  });

  it('starts every period at profile tracking start instead of penalizing a new profile', () => {
    const newEntries = [workout('2026-08-16', 'STRENGTH')];
    const month = calculateProgressPeriodStats(
      newEntries,
      4,
      [goal('2026-08-15', 4)],
      'month',
      '2026-08-16',
      '2026-08-15',
      '2026-08-16',
    );
    const year = calculateProgressPeriodStats(
      newEntries,
      4,
      [goal('2026-08-15', 4)],
      'year',
      '2026-08-16',
      '2026-08-15',
      '2026-08-16',
    );

    expect(month).toMatchObject({ totalGoal: 10, paceGoal: 1, workoutDays: 1, paceDifference: 0, averagePerWeek: 1 });
    expect(year).toMatchObject({ totalGoal: 79, paceGoal: 1, workoutDays: 1, paceDifference: 0, averagePerWeek: 1 });
  });

  it('uses the complete target for a past period and marks pre-tracking periods inactive', () => {
    const history = [goal('2026-07-10', 4)];
    const july = calculateProgressPeriodStats(
      [workout('2026-07-10', 'CARDIO')],
      4,
      history,
      'month',
      '2026-07-01',
      '2026-07-10',
      '2026-08-16',
    );
    const june = calculateProgressPeriodStats(
      [],
      4,
      history,
      'month',
      '2026-06-01',
      '2026-07-10',
      '2026-08-16',
    );

    expect(july).toMatchObject({ current: false, totalGoal: 13, paceGoal: 13, workoutDays: 1 });
    expect(june.active).toBe(false);
  });

  it('keeps historical goals when the weekly goal changes', () => {
    const history = [goal('2026-07-01', 3), goal('2026-08-01', 4), goal('2026-08-15', 5)];
    expect(plannedGoal(5, history, '2026-07-01', '2026-07-31')).toBe(13);
    expect(plannedGoal(5, history, '2026-08-01', '2026-08-31')).toBe(20);
  });

  it('ignores future workout entries in the current period', () => {
    const stats = calculateProgressPeriodStats(
      [workout('2026-08-16', 'CARDIO'), workout('2026-08-20', 'STRENGTH')],
      4,
      [goal('2026-08-01', 4)],
      'month',
      '2026-08-16',
      '2026-08-01',
      '2026-08-16',
    );
    expect(stats.workoutDays).toBe(1);
  });

  it('does not mark a one-day-per-week goal behind on the first day', () => {
    const stats = calculateProgressPeriodStats(
      [],
      1,
      [goal('2026-08-10', 1)],
      'week',
      '2026-08-10',
      '2026-08-10',
      '2026-08-10',
    );

    expect(stats).toMatchObject({ totalGoal: 1, paceGoal: 0, paceDifference: 0 });
  });
});
