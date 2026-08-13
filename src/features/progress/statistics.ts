import { WorkoutEntry } from '@/types/domain';
import {
  daysInclusive,
  endOfMonthKey,
  endOfWeekKey,
  endOfYearKey,
  parseDateKey,
  startOfMonthKey,
  startOfWeekKey,
  startOfYearKey,
} from '@/utils/date';

export interface PeriodStats {
  workoutDays: number;
  strengthDays: number;
  cardioDays: number;
}

export interface GoalStats extends PeriodStats {
  goal: number;
  goalPercentage: number;
}

export interface MonthStats extends GoalStats {
  averagePerWeek: number;
}

export interface YearStats extends GoalStats {
  averagePerWeek: number;
  monthlyAverage: number;
}

function inRange(date: string, start: string, end: string): boolean {
  return date >= start && date <= end;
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

export function calculateWeekStats(
  entries: WorkoutEntry[],
  weeklyGoal: number,
  currentDate: string,
): GoalStats {
  const start = startOfWeekKey(currentDate);
  const end = endOfWeekKey(currentDate);
  const counts = countWorkoutDays(entries, start, end);
  return {
    ...counts,
    goal: weeklyGoal,
    goalPercentage: goalCompletion(counts.workoutDays, weeklyGoal),
  };
}

function proratedGoal(weeklyGoal: number, start: string, end: string): number {
  return Math.max(1, Math.round((weeklyGoal * daysInclusive(start, end)) / 7));
}

export function calculateMonthStats(
  entries: WorkoutEntry[],
  weeklyGoal: number,
  currentDate: string,
): MonthStats {
  const start = startOfMonthKey(currentDate);
  const monthEnd = endOfMonthKey(currentDate);
  const end = currentDate < monthEnd ? currentDate : monthEnd;
  const counts = countWorkoutDays(entries, start, end);
  const days = daysInclusive(start, end);
  const goal = proratedGoal(weeklyGoal, start, end);
  return {
    ...counts,
    goal,
    goalPercentage: goalCompletion(counts.workoutDays, goal),
    averagePerWeek: Math.round((counts.workoutDays / (days / 7)) * 10) / 10,
  };
}

export function calculateYearStats(
  entries: WorkoutEntry[],
  weeklyGoal: number,
  currentDate: string,
): YearStats {
  const start = startOfYearKey(currentDate);
  const yearEnd = endOfYearKey(currentDate);
  const end = currentDate < yearEnd ? currentDate : yearEnd;
  const counts = countWorkoutDays(entries, start, end);
  const days = daysInclusive(start, end);
  const goal = proratedGoal(weeklyGoal, start, end);
  const parsed = parseDateKey(end);
  const elapsedMonths = parsed.getMonth() + 1;
  return {
    ...counts,
    goal,
    goalPercentage: goalCompletion(counts.workoutDays, goal),
    averagePerWeek: Math.round((counts.workoutDays / (days / 7)) * 10) / 10,
    monthlyAverage: Math.round((counts.workoutDays / elapsedMonths) * 10) / 10,
  };
}
