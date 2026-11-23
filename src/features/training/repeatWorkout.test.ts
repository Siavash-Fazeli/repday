import { describe, expect, it } from 'vitest';
import { fromDraft } from './draft';
import { builtinExercises, Exercise, newTrainingItem, TrainingSession } from './model';
import { defaultRestSettings } from './restTimer';
import { repeatWorkoutStart } from './repeatWorkout';
import { WorkoutDraft } from './workoutDraft';

const custom: Exercise = { id: 'custom', profileId: 'p1', name: 'Renamed press', kind: 'STRENGTH' };
const library = [...builtinExercises('tr'), custom];
const strength = { ...newTrainingItem(custom), name: 'Original press', sets: [{ weightKg: 42.5, reps: 8, rpe: 8.5 }, { weightKg: 0, reps: 15 }] };
const run = { ...newTrainingItem(library.find((exercise) => exercise.id === 'builtin:run')!), name: 'Running', durationMinutes: 25.5 };
const walk = { ...newTrainingItem(library.find((exercise) => exercise.id === 'builtin:walk')!), durationMinutes: 12, distanceKm: 0 };
const source: TrainingSession = { workoutId: 'source', profileId: 'p1', date: '2026-08-01', name: 'Mixed day', notes: 'Only for that day', items: [strength, run, walk] };
const start = (sessions = [source], exercises = library, date = '2026-08-02', draft: WorkoutDraft | null = null) => repeatWorkoutStart('p1', date, 'source', sessions, exercises, draft);

describe('repeat a saved workout', () => {
  it('copies exact values and order into independent unchecked targets with current names and fresh notes/rest', () => {
    const before = structuredClone(source);
    const result = start();
    expect(result.kind).toBe('new');
    if (result.kind !== 'new') throw new Error('Expected new targets');
    expect(result.sourceDate).toBe('2026-08-01');
    expect(result.content).toEqual({ name: 'Mixed day', notes: '', rest: defaultRestSettings(), items: [
      { ...strength, name: 'Renamed press', durationMinutes: '', distanceKm: '', done: false, sets: [{ weightKg: '42.5', reps: '8', done: false }, { weightKg: '0', reps: '15', done: false }] },
      { ...run, name: 'Koşu', durationMinutes: '25.5', distanceKm: '', done: false },
      { ...walk, durationMinutes: '12', distanceKm: '0', done: false },
    ] });
    expect(fromDraft(result.content.items, false)).toEqual([]);
    result.content.items[0]!.sets[0]!.weightKg = '99'; result.content.items[1]!.durationMinutes = '40';
    expect(source).toEqual(before);
  });
  it('keeps an existing owned draft ahead of a saved log and even a missing source', () => {
    const draft: WorkoutDraft = { profileId: 'p1', date: '2026-08-02', updatedAt: '2026-08-02T10:00:00Z', name: 'Draft', notes: 'Keep', rest: defaultRestSettings(), items: [] };
    const owned = { ...source, workoutId: 'today', date: draft.date };
    const before = structuredClone(draft);
    expect(start([owned], library, draft.date, draft)).toEqual({ kind: 'draft' });
    expect(start([], library, draft.date, draft)).toEqual({ kind: 'draft' });
    expect(draft).toEqual(before);
    expect(start([owned], library, draft.date, { ...draft, profileId: 'other' })).toEqual({ kind: 'saved' });
  });
  it('opens the owned saved date without needing the requested source or another profile’s draft', () => {
    const owned = { ...source, workoutId: 'today', date: '2026-08-02' };
    expect(start([owned])).toEqual({ kind: 'saved' });
    expect(start([source], library, source.date)).toEqual({ kind: 'saved' });
    expect(() => start([{ ...owned, profileId: 'other' }])).toThrow('this profile');
    expect(() => start([{ ...source, profileId: 'other' }])).toThrow('this profile');
  });
  it('rejects missing, later, malformed or invalid saved sources and future/invalid target dates', () => {
    expect(() => start([])).toThrow('Earlier workout');
    expect(() => start([{ ...source, workoutId: 'different' }])).toThrow('Earlier workout');
    expect(() => start([{ ...source, date: '2026-08-03' }])).toThrow('Earlier workout');
    for (const date of ['2026-02-30', '', '2999-01-01']) expect(() => start([source], library, date)).toThrow('Invalid workout date');
    for (const invalid of [{ ...source, items: [] }, { ...source, date: 'bad' }, { ...source, items: [{ ...strength, sets: [{ weightKg: 10, reps: 8, rpe: 7.2 }] }] }]) {
      expect(() => start([invalid])).toThrow('Earlier workout');
    }
  });
  it('requires every referenced exercise to exist with the same kind in the active profile', () => {
    expect(() => start([source], builtinExercises())).toThrow('Exercise not found');
    expect(() => start([source], [...builtinExercises(), { ...custom, profileId: 'other' }])).toThrow('Exercise not found');
    expect(() => start([source], [...builtinExercises(), { ...custom, kind: 'CARDIO' }])).toThrow('Exercise not found');
  });
  it('supports strength-only and cardio-only repeats and ignores drafts from a different day', () => {
    const otherDay: WorkoutDraft = { profileId: 'p1', date: '2026-08-01', updatedAt: '2026-08-01T10:00:00Z', name: 'Old draft', notes: 'Old note', items: [], rest: defaultRestSettings() };
    for (const items of [[strength], [run], [walk]]) {
      const result = start([{ ...source, items }], library, '2026-08-02', otherDay);
      expect(result.kind).toBe('new');
      if (result.kind !== 'new') throw new Error('Expected new targets');
      expect(result.content.items.map((item) => item.exerciseId)).toEqual(items.map((item) => item.exerciseId));
      expect(fromDraft(result.content.items, false)).toEqual([]);
      expect(result.content.notes).toBe('');
    }
  });
});
