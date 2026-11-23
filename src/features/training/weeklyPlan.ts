import { addDays, formatDisplayDate, parseDateKey } from '@/utils/date';

// Monday = 0, Sunday = 6. A null program is an explicit rest day; no row is unplanned.
export interface WeeklyPlanDay { profileId: string; weekday: number; programId: string | null }
export const weekdays = [0, 1, 2, 3, 4, 5, 6] as const;
export function validWeekday(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 6;
}
export function validPlanDay(value: unknown): value is WeeklyPlanDay {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Partial<WeeklyPlanDay>;
  return typeof item.profileId === 'string' && item.profileId.trim().length > 0 && validWeekday(item.weekday) &&
    (item.programId === null || (typeof item.programId === 'string' && item.programId.trim().length > 0));
}
export function weekdayForDate(date: string): number { return (parseDateKey(date).getDay() + 6) % 7; }
export function weekdayLabel(weekday: number, locale: string, short = false): string {
  return formatDisplayDate(addDays('2026-01-05', weekday), { weekday: short ? 'short' : 'long' }, locale);
}
export function planForDate(plan: WeeklyPlanDay[], date: string): WeeklyPlanDay | undefined {
  return plan.find((day) => day.weekday === weekdayForDate(date));
}
export function plannedWorkoutLaunch(date: string, programId: string | null, hasDraft: boolean, hasSession: boolean) {
  if (hasDraft) return { label: 'resumeWorkout' as const, params: { date } };
  if (hasSession) return { label: 'workoutDetails' as const, params: { date } };
  if (programId) return { label: 'startPlannedWorkout' as const, params: { date, programId } };
  return null;
}
