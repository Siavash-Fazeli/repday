import { describe, expect, it } from 'vitest';
import { addDays, daysInclusive } from '@/utils/date';
import { builtinExercises, newTrainingItem, TrainingItem, TrainingSession } from './model';
import { emptyHistoryFilter, HistoryFilter, historyItemTotals, historyPeriod, trainingHistory } from './history';

const strength = { ...newTrainingItem(builtinExercises()[0]!), sets: [{ weightKg: 60, reps: 10 }, { weightKg: 70, reps: 5 }] };
const cardio = { ...newTrainingItem(builtinExercises().find((exercise) => exercise.id === 'builtin:run')!), durationMinutes: 20.5, distanceKm: 3.25 };
const session = (date: string, items: TrainingItem[] = [strength, cardio]): TrainingSession => ({ workoutId: date, profileId: 'p', date, name: 'Day', notes: '', items });
const view = (sessions: TrainingSession[], filter: Partial<HistoryFilter> = {}) => trainingHistory(sessions, builtinExercises(), { ...emptyHistoryFilter(), ...filter }, '2026-10-13', 'en-GB');

describe('detailed workout history', () => {
  it('uses adjacent inclusive local periods across year, leap-day and DST boundaries', () => {
    expect(historyPeriod(7, '2026-01-03')).toEqual({ start: '2025-12-28', end: '2026-01-03' });
    expect(historyPeriod(7, '2026-01-03', -1)).toEqual({ start: '2025-12-21', end: '2025-12-27' });
    expect(historyPeriod(7, '2024-03-01')).toEqual({ start: '2024-02-24', end: '2024-03-01' });
    for (const date of ['2026-03-30', '2026-10-26', '2027-01-02']) {
      for (const range of [7, 30, 90] as const) {
        const current = historyPeriod(range, date);
        const previous = historyPeriod(range, date, -1);
        expect(daysInclusive(current.start!, current.end)).toBe(range);
        expect(daysInclusive(previous.start!, previous.end)).toBe(range);
        expect(addDays(previous.end, 1)).toBe(current.start);
      }
    }
    expect(historyPeriod(7, '2026-10-13', 1)).toEqual(historyPeriod(7, '2026-10-13'));
    expect(historyPeriod('ALL', '2026-10-13', -4)).toEqual({ start: null, end: '2026-10-13' });
  });
  it('includes both bounds, excludes future entries and sorts without mutating sessions', () => {
    const sessions = [session('2026-10-07'), session('2026-10-06'), session('2026-10-13'), session('2026-10-14')];
    const before = JSON.stringify(sessions);
    const current = view(sessions, { range: 7 });
    expect(current.sessions.map((s) => s.date)).toEqual(['2026-10-13', '2026-10-07']);
    expect(current.hasEarlier).toBe(true);
    expect(view(sessions, { range: 7, periodOffset: -1 }).sessions.map((s) => s.date)).toEqual(['2026-10-06']);
    expect(view(sessions, { range: 'ALL' }).sessions).toHaveLength(3);
    expect(view(sessions, { range: 'ALL' }).hasEarlier).toBe(false);
    expect(JSON.stringify(sessions)).toBe(before);
  });
  it('separates strength-only, cardio-only and mixed workouts with exact totals', () => {
    const sessions = [session('2026-10-11', [strength]), session('2026-10-12', [cardio]), session('2026-10-13')];
    const all = view(sessions);
    expect(all.total).toEqual({ workouts: 3, sets: 4, reps: 30, volume: 1900, minutes: 41, distanceKm: 6.5, cardioEntries: 2, recordedDistances: 2 });
    expect(view(sessions, { kind: 'STRENGTH' }).total).toMatchObject({ workouts: 1, sets: 2, volume: 950, minutes: 0, distanceKm: null });
    expect(view(sessions, { kind: 'CARDIO' }).total).toMatchObject({ workouts: 1, sets: 0, reps: 0, volume: 0, minutes: 20.5, distanceKm: 3.25 });
    expect(view(sessions, { kind: 'STRENGTH_CARDIO' }).sessions.map((s) => s.date)).toEqual(['2026-10-13']);
  });
  it('distinguishes absent distance, recorded zero and partially recorded cardio totals', () => {
    const missing = { ...cardio, distanceKm: null };
    expect(historyItemTotals([missing])).toMatchObject({ minutes: 20.5, distanceKm: null, cardioEntries: 1, recordedDistances: 0 });
    expect(historyItemTotals([{ ...cardio, distanceKm: 0 }, missing])).toMatchObject({ minutes: 41, distanceKm: 0, cardioEntries: 2, recordedDistances: 1 });
    expect(historyItemTotals([cardio, missing])).toMatchObject({ distanceKm: 3.25, cardioEntries: 2, recordedDistances: 1 });
    expect(historyItemTotals([{ ...strength, sets: [{ weightKg: 0, reps: 12, rpe: 8 }] }])).toMatchObject({ sets: 1, reps: 12, volume: 0, distanceKm: null });
  });
  it('searches names, notes and exercise snapshots while retaining whole matching workouts', () => {
    const sessions = [{ ...session('2026-10-13'), name: 'Morning session', notes: 'Comfortable tempo' }, session('2026-10-12', [strength])];
    for (const query of [' morning ', 'TEMPO', 'Running']) {
      const result = view(sessions, { query });
      expect(result.sessions).toHaveLength(1);
      expect(result.total).toMatchObject({ sets: 2, volume: 950, minutes: 20.5 });
    }
    expect(view(sessions, { query: 'running', kind: 'STRENGTH' }).sessions).toHaveLength(0);
    expect(view(sessions, { query: '   ' }).total.workouts).toBe(2);
  });
  it('finds renamed and translated exercises by ID and handles Turkish casing', () => {
    const exercise = { ...builtinExercises()[0]!, id: 'custom:one', name: 'ISINMA İTİŞİ' };
    const saved = session('2026-10-13', [{ ...strength, exerciseId: exercise.id, name: 'Old press' }]);
    for (const query of ['ısınma', 'itişi', 'old press']) {
      const result = trainingHistory([saved], [exercise], { ...emptyHistoryFilter(), query }, '2026-10-13', 'tr-TR');
      expect(result.total.workouts).toBe(1);
      expect(result.sessions[0]!.items[0]!.name).toBe('Old press');
    }
    const translated = trainingHistory([session('2026-10-13')], builtinExercises('tr'), { ...emptyHistoryFilter(), query: 'koşu' }, '2026-10-13', 'tr-TR');
    expect(translated.total.workouts).toBe(1);
    expect(trainingHistory([saved], [{ ...exercise, id: 'other' }], { ...emptyHistoryFilter(), query: 'ısınma' }, '2026-10-13', 'tr-TR').sessions).toHaveLength(0);
  });
  it('keeps all matching totals even when the UI will display a page of 20', () => {
    const sessions = Array.from({ length: 100 }, (_, index) => session(addDays('2026-10-13', -index)));
    expect(view(sessions).total).toMatchObject({ workouts: 30, volume: 28500, sets: 60, minutes: 615 });
    expect(view(sessions, { range: 90 }).sessions).toHaveLength(90);
    expect(view(sessions, { range: 'ALL' }).total.workouts).toBe(100);
    expect(view(sessions, { range: 30, periodOffset: -1 }).total.workouts).toBe(30);
  });
  it('handles an empty period and recalculates edits and deletions from saved records', () => {
    expect(view([]).total).toEqual({ workouts: 0, sets: 0, reps: 0, volume: 0, minutes: 0, distanceKm: null, cardioEntries: 0, recordedDistances: 0 });
    const old = session('2025-10-13');
    expect(view([old]).total.workouts).toBe(0);
    expect(view([old]).hasEarlier).toBe(true);
    expect(view([old], { range: 'ALL' }).total.workouts).toBe(1);
    const current = session('2026-10-13');
    expect(view([current]).total.volume).toBe(950);
    const edited = { ...current, items: [{ ...strength, sets: [{ weightKg: 80, reps: 5 }] }] };
    expect(view([edited]).total).toMatchObject({ workouts: 1, volume: 400, sets: 1, minutes: 0 });
    expect(view([]).total.workouts).toBe(0);
  });
});
