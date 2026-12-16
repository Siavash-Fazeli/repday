import { addDays } from '@/utils/date';
import { Exercise, TrainingItem, TrainingSession, trainingType } from './model';

export type HistoryRange = 7 | 30 | 90 | 'ALL';
export type HistoryKind = 'ALL' | ReturnType<typeof trainingType>;
export interface HistoryFilter { range: HistoryRange; periodOffset: number; kind: HistoryKind; query: string }
export const emptyHistoryFilter = (): HistoryFilter => ({ range: 30, periodOffset: 0, kind: 'ALL', query: '' });
export const historyKindLabels = { ALL: 'allExercises', STRENGTH: 'historyStrengthOnly', CARDIO: 'historyCardioOnly', STRENGTH_CARDIO: 'strengthCardio' } as const;

// Periods are inclusive local calendar days, including across DST, month and year boundaries.
export function historyPeriod(range: HistoryRange, today: string, periodOffset = 0) {
  if (range === 'ALL') return { start: null, end: today };
  const end = addDays(today, Math.min(0, Math.trunc(periodOffset)) * range);
  return { start: addDays(end, 1 - range), end };
}

export function historyItemTotals(items: TrainingItem[]) {
  let sets = 0, reps = 0, volume = 0, minutes = 0, distance = 0, cardioEntries = 0, recordedDistances = 0;
  for (const item of items) {
    if (item.kind === 'STRENGTH') {
      sets += item.sets.length;
      for (const set of item.sets) { reps += set.reps; volume += set.weightKg * set.reps; }
    } else {
      cardioEntries += 1;
      minutes += item.durationMinutes ?? 0;
      if (item.distanceKm !== null) { distance += item.distanceKm; recordedDistances += 1; }
    }
  }
  return { sets, reps, volume, minutes, distanceKm: recordedDistances ? distance : null, cardioEntries, recordedDistances };
}

// The caller supplies the active profile's saved sessions. Search selects entire workouts,
// never individual sets; summaries and the unpaginated result always use the same records.
export function trainingHistory(sessions: TrainingSession[], exercises: Exercise[], filter: HistoryFilter, today: string, locale: string) {
  const period = historyPeriod(filter.range, today, filter.periodOffset);
  const query = filter.query.trim().toLocaleLowerCase(locale);
  const names = new Map(exercises.map((exercise) => [exercise.id, exercise.name]));
  const matches = sessions.filter((session) => {
    if (session.date > period.end || (period.start !== null && session.date < period.start)) return false;
    if (filter.kind !== 'ALL' && trainingType(session.items) !== filter.kind) return false;
    if (!query) return true;
    return [session.name, session.notes, ...session.items.flatMap((item) => [item.name, names.get(item.exerciseId) ?? ''])]
      .some((text) => text.toLocaleLowerCase(locale).includes(query));
  }).sort((a, b) => b.date.localeCompare(a.date));
  const total = historyItemTotals(matches.flatMap((session) => session.items));
  const start = period.start;
  return { sessions: matches, total: { workouts: matches.length, ...total }, period,
    hasEarlier: start !== null && sessions.some((session) => session.date < start) };
}
