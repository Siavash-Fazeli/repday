import { describe, expect, it } from 'vitest';
import { fromDraft, ItemDraft, toDraft } from './draft';
import { builtinExercises, newTrainingItem, TrainingItem, TrainingSession } from './model';
import { copyPreviousValues, recentPerformances, undoPreviousCopy } from './previousPerformance';

const strength = newTrainingItem(builtinExercises()[0]!);
const cardio = newTrainingItem(builtinExercises().find((exercise) => exercise.kind === 'CARDIO')!);
const saved: TrainingItem = { ...strength, name: 'Old exercise name', sets: [{ weightKg: 42.5, reps: 8, rpe: 9 }, { weightKg: 40, reps: 10, rpe: 8 }] };
const session = (date: string, profileId = 'p1', item = saved): TrainingSession => ({ workoutId: `${profileId}:${date}`, profileId, date, name: 'Training', notes: '', items: [item] });

describe('previous workout references and copies', () => {
  it('selects at most five recent records for the same profile, exercise and kind, strictly before a backdated workout', () => {
    const records = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'].map((day) => session(`2026-03-${day}`));
    records.push(session('2026-03-07', 'p2'), session('2026-03-07', 'p1', { ...cardio, exerciseId: strength.exerciseId }), session('2026-03-07', 'p1', { ...strength, exerciseId: 'other' }));
    const original = structuredClone(records);
    const result = recentPerformances(records, 'p1', strength, '2026-03-08', '2026-03-10');
    expect(result.map((entry) => entry.date)).toEqual(['2026-03-07', '2026-03-06', '2026-03-05', '2026-03-04', '2026-03-03']);
    expect(result.every((entry) => entry.item === saved)).toBe(true);
    expect(records).toEqual(original);
    expect(recentPerformances(records, 'p1', strength, undefined, '2026-03-10')[0]!.date).toBe('2026-03-10');
    expect(recentPerformances(records, 'p1', strength, '2026-03-01', '2026-03-10')).toEqual([]);
  });

  it('preserves completed work and unmatched sets, clears copied effort and leaves all targets unchecked', () => {
    const draft: ItemDraft = { ...toDraft(strength), name: 'Current name', sets: [
      { weightKg: '65', reps: '6', done: true, rpe: '8.5' },
      { weightKg: '31,', reps: '', done: false, rpe: '7,' },
      { weightKg: '27.5', reps: '12', done: false, rpe: '' },
    ] };
    const snapshot = structuredClone(draft);
    const result = copyPreviousValues(draft, saved);
    expect(result.name).toBe('Current name');
    expect(result.sets).toEqual([draft.sets[0], { weightKg: '40', reps: '10', done: false }, draft.sets[2]]);
    expect(fromDraft([result], false)[0]!.sets).toEqual([{ weightKg: 65, reps: 6, rpe: 8.5 }]);
    expect(draft).toEqual(snapshot);
    expect(saved.sets[1]!.rpe).toBe(8);
  });

  it('copies a single corresponding set without changing any other set or extending a shorter program', () => {
    const draft = toDraft(saved);
    draft.sets.forEach((set) => { set.weightKg = '10'; set.rpe = '6'; });
    const result = copyPreviousValues(draft, saved, 1);
    expect(result.sets).toEqual([draft.sets[0], { weightKg: '40', reps: '10', done: false }]);
    expect(result.sets[0]).toBe(draft.sets[0]);
    expect(copyPreviousValues(toDraft(strength), saved).sets).toEqual([{ weightKg: '42.5', reps: '8', done: false }]);
    for (const index of [-1, 0.5, 4, NaN]) expect(copyPreviousValues(draft, saved, index)).toBe(draft);
  });

  it('retains zero bodyweight and exact decimal loads while stripping historical effort', () => {
    const previous = { ...saved, sets: [{ weightKg: 0, reps: 20, rpe: 9 }, { weightKg: 22.25, reps: 12, rpe: 7.5 }] };
    const draft = toDraft(saved);
    const copied = copyPreviousValues(draft, previous);
    expect(copied.sets).toEqual([{ weightKg: '0', reps: '20', done: false }, { weightKg: '22.25', reps: '12', done: false }]);
    expect(fromDraft([copied], false)).toEqual([]);
    expect(copyPreviousValues(copied, previous)).toBe(copied);
  });

  it('copies missing versus explicitly zero cardio distance without marking completion', () => {
    const draft = { ...toDraft(cardio), durationMinutes: '17,', distanceKm: '3.5' };
    const copied = copyPreviousValues(draft, { ...cardio, durationMinutes: 25.5 });
    expect(copied).toEqual({ ...draft, durationMinutes: '25.5', distanceKm: '', done: false });
    expect(copyPreviousValues(copied, { ...cardio, durationMinutes: 25.5, distanceKm: 0 }).distanceKm).toBe('0');
    expect(fromDraft([copied], false)).toEqual([]);
    expect(copyPreviousValues(copied, { ...cardio, durationMinutes: 25.5 })).toBe(copied);
    expect(copyPreviousValues(draft, cardio, 0)).toBe(draft);
  });

  it('does not overwrite completed entries or cross exercise identities and kinds', () => {
    const finished = toDraft(saved, true), finishedCardio = toDraft(cardio, true);
    expect(copyPreviousValues(finished, strength)).toBe(finished);
    expect(copyPreviousValues(finishedCardio, { ...cardio, durationMinutes: 90 })).toBe(finishedCardio);
    const draft = toDraft(strength);
    expect(copyPreviousValues(draft, { ...saved, exerciseId: 'other' })).toBe(draft);
    expect(copyPreviousValues(draft, { ...cardio, exerciseId: draft.exerciseId })).toBe(draft);
    expect(copyPreviousValues({ ...draft, sets: [] }, saved).sets).toEqual([]);
  });

  it('undoes a copy exactly, including partial input and effort, but cannot undo over subsequent edits', () => {
    const before = toDraft(strength);
    before.sets[0] = { weightKg: '31,', reps: '', done: false, rpe: '8,' };
    const after = copyPreviousValues(before, saved);
    const copy = { before, after };
    expect(undoPreviousCopy(after, copy)).toBe(before);
    const edited = { ...after, sets: [{ ...after.sets[0]!, done: true }] };
    expect(undoPreviousCopy(edited, copy)).toBe(edited);
    expect(undoPreviousCopy(structuredClone(after), copy)).not.toBe(before);
    expect(undoPreviousCopy(after)).toBe(after);
    expect(undoPreviousCopy(before, copy)).toBe(before);
  });
});
