import { describe, expect, it } from 'vitest';
import { planForDate, plannedWorkoutLaunch, validPlanDay, validWeekday, weekdayForDate, weekdayLabel } from './weeklyPlan';

describe('weekly planning', () => {
  it('maps local Monday through Sunday consistently across month/year and clock-change boundaries', () => {
    expect(weekdayForDate('2026-10-12')).toBe(0);
    expect(weekdayForDate('2026-10-11')).toBe(6);
    expect(weekdayForDate('2026-03-29')).toBe(6);
    expect(weekdayForDate('2026-03-30')).toBe(0);
    expect(weekdayForDate('2027-01-01')).toBe(4);
    expect(weekdayLabel(0, 'en-GB')).toBe('Monday');
    expect(weekdayLabel(6, 'tr-TR')).toBe('Pazar');
  });
  it('distinguishes a recurring program, an explicit rest day and an open day', () => {
    const monday = { profileId: 'p', weekday: 0, programId: 'strength' };
    const tuesday = { profileId: 'p', weekday: 1, programId: null };
    expect(planForDate([monday, tuesday], '2026-10-12')).toEqual(monday);
    expect(planForDate([monday, tuesday], '2026-10-19')).toEqual(monday);
    expect(planForDate([monday, tuesday], '2026-10-13')).toEqual(tuesday);
    expect(planForDate([monday, tuesday], '2026-10-14')).toBeUndefined();
  });
  it('rejects invalid weekdays and incomplete plan records before storage', () => {
    for (const weekday of [-1, 7, 0.5, NaN, Infinity, '1', null, undefined]) expect(validWeekday(weekday)).toBe(false);
    for (const weekday of [0, 1, 2, 3, 4, 5, 6]) expect(validPlanDay({ profileId: 'p', weekday, programId: null })).toBe(true);
    expect(validPlanDay({ profileId: 'p', weekday: 0, programId: 'program' })).toBe(true);
    for (const day of [null, [], {}, { profileId: 'p', weekday: 0 }, { profileId: '', weekday: 0, programId: null }, { profileId: 'p', weekday: 0, programId: '' }]) expect(validPlanDay(day)).toBe(false);
  });
  it('opens existing work without passing a replacement program, giving drafts precedence', () => {
    const date = '2026-10-12';
    expect(plannedWorkoutLaunch(date, 'a', false, false)).toEqual({ label: 'startPlannedWorkout', params: { date, programId: 'a' } });
    expect(plannedWorkoutLaunch(date, 'a', true, false)).toEqual({ label: 'resumeWorkout', params: { date } });
    expect(plannedWorkoutLaunch(date, 'a', true, true)).toEqual({ label: 'resumeWorkout', params: { date } });
    expect(plannedWorkoutLaunch(date, 'a', false, true)).toEqual({ label: 'workoutDetails', params: { date } });
    expect(plannedWorkoutLaunch(date, null, false, false)).toBeNull();
    expect(plannedWorkoutLaunch(date, null, true, false)?.label).toBe('resumeWorkout');
  });
});
