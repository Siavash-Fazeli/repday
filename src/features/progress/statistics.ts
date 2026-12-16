import { WeeklyGoalChange, WorkoutEntry } from '@/types/domain';
import {
  addDays,
  addMonths,
  daysInclusive,
  endOfMonthKey,
  endOfWeekKey,
  endOfYearKey,
  startOfMonthKey,
  startOfWeekKey,
  startOfYearKey,
} from '@/utils/date';

export type ProgressPeriod = 'week' | 'month' | 'year';

export interface PeriodBounds {
  start: string;
  end: string;
}

export interface PeriodStats {
  workoutDays: number;
  strengthDays: number;
  cardioDays: number;
}

export interface ProgressPeriodStats extends PeriodStats {
  active: boolean;
  current: boolean;
  periodStart: string;
  periodEnd: string;
  activeStart: string | null;
  elapsedEnd: string | null;
  totalGoal: number;
  paceGoal: number;
  goalPercentage: number;
  remainingGoal: number;
  remainingCalendarDays: number;
  paceDifference: number;
  averagePerWeek: number;
}

function inRange(date: string, start: string, end: string): boolean {
  return date >= start && date <= end;
}

function roundOne(value: number): number {
  return Math.round(value * 10) / 10;
}

export function countWorkoutDays(entries: WorkoutEntry[], start: string, end: string): PeriodStats {
  const unique = new Map(entries.filter((entry) => inRange(entry.date, start, end)).map((entry) => [entry.date, entry]));
  const values = [...unique.values()];
  return {
    workoutDays: values.length,
    strengthDays: values.filter(
      (entry) => entry.type === 'STRENGTH' || entry.type === 'STRENGTH_CARDIO',
    ).length,
    cardioDays: values.filter(
      (entry) => entry.type === 'CARDIO' || entry.type === 'STRENGTH_CARDIO',
    ).length,
  };
}

export function goalCompletion(workoutDays: number, goal: number): number {
  if (!Number.isFinite(goal) || goal <= 0) return 0;
  return Math.round((workoutDays / goal) * 100);
}

export function boundsForPeriod(period: ProgressPeriod, anchorDate: string): PeriodBounds {
  if (period === 'week') {
    return { start: startOfWeekKey(anchorDate), end: endOfWeekKey(anchorDate) };
  }
  if (period === 'month') {
    return { start: startOfMonthKey(anchorDate), end: endOfMonthKey(anchorDate) };
  }
  return { start: startOfYearKey(anchorDate), end: endOfYearKey(anchorDate) };
}

export function shiftPeriod(period: ProgressPeriod, anchorDate: string, amount: number): string {
  if (period === 'week') return addDays(anchorDate, amount * 7);
  if (period === 'month') return `${addMonths(anchorDate.slice(0, 7), amount)}-01`;
  return `${Number(anchorDate.slice(0, 4)) + amount}-01-01`;
}

export function isCurrentPeriod(period: ProgressPeriod, anchorDate: string, today: string): boolean {
  const selected = boundsForPeriod(period, anchorDate);
  return today >= selected.start && today <= selected.end;
}

function sortedGoalHistory(goalHistory: WeeklyGoalChange[]): WeeklyGoalChange[] {
  return [...goalHistory].sort((left, right) => left.effectiveFrom.localeCompare(right.effectiveFrom));
}

function goalForDate(history: WeeklyGoalChange[], fallbackGoal: number, date: string): number {
  let goal = history[0]?.weeklyGoal ?? fallbackGoal;
  for (const change of history) {
    if (change.effectiveFrom > date) break;
    goal = change.weeklyGoal;
  }
  return goal;
}

export function plannedGoal(
  weeklyGoal: number,
  goalHistory: WeeklyGoalChange[],
  start: string,
  end: string,
  minimum = 1,
  vacationDates: ReadonlySet<string> = new Set(),
): number {
  if (end < start) return 0;
  const history = sortedGoalHistory(goalHistory);
  let weeklyGoalDays = 0;
  for (let date = start; date <= end; date = addDays(date, 1)) {
    if (!vacationDates.has(date)) weeklyGoalDays += goalForDate(history, weeklyGoal, date);
  }
  if (weeklyGoalDays === 0) return 0;
  return Math.max(minimum, Math.round(weeklyGoalDays / 7));
}

export function calculateProgressPeriodStats(
  entries: WorkoutEntry[],
  weeklyGoal: number,
  goalHistory: WeeklyGoalChange[],
  period: ProgressPeriod,
  anchorDate: string,
  trackingStartDate: string,
  today: string,
  vacationDates: ReadonlySet<string> = new Set(),
): ProgressPeriodStats {
  const bounds = boundsForPeriod(period, anchorDate);
  const current = today >= bounds.start && today <= bounds.end;
  const elapsedEnd = bounds.end < today ? bounds.end : today;
  const activeStart = bounds.start > trackingStartDate ? bounds.start : trackingStartDate;

  if (bounds.start > today || elapsedEnd < activeStart) {
    return {
      workoutDays: 0,
      strengthDays: 0,
      cardioDays: 0,
      active: false,
      current,
      periodStart: bounds.start,
      periodEnd: bounds.end,
      activeStart: null,
      elapsedEnd: null,
      totalGoal: 0,
      paceGoal: 0,
      goalPercentage: 0,
      remainingGoal: 0,
      remainingCalendarDays: 0,
      paceDifference: 0,
      averagePerWeek: 0,
    };
  }

  const counts = countWorkoutDays(entries.filter((entry) => !vacationDates.has(entry.date)), activeStart, elapsedEnd);
  const totalGoal = plannedGoal(weeklyGoal, goalHistory, activeStart, bounds.end, 1, vacationDates);
  const paceGoal = plannedGoal(weeklyGoal, goalHistory, activeStart, elapsedEnd, 0, vacationDates);
  const holidays = [...vacationDates];
  const elapsedDays = daysInclusive(activeStart, elapsedEnd) - holidays.filter((date) => inRange(date, activeStart, elapsedEnd)).length;
  const remainingCalendarDays = current && today < bounds.end
    ? daysInclusive(addDays(today, 1), bounds.end) - holidays.filter((date) => date > today && date <= bounds.end).length
    : 0;

  return {
    ...counts,
    active: true,
    current,
    periodStart: bounds.start,
    periodEnd: bounds.end,
    activeStart,
    elapsedEnd,
    totalGoal,
    paceGoal,
    goalPercentage: goalCompletion(counts.workoutDays, totalGoal),
    remainingGoal: Math.max(0, totalGoal - counts.workoutDays),
    remainingCalendarDays,
    paceDifference: counts.workoutDays - paceGoal,
    averagePerWeek: roundOne(counts.workoutDays / Math.max(1, elapsedDays / 7)),
  };
}
