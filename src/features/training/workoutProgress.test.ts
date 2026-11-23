import { describe, expect, it } from 'vitest';
import { fromDraft, ItemDraft, toDraft } from './draft';
import { historyItemTotals } from './history';
import { builtinExercises, newTrainingItem, validItems } from './model';
import { workoutProgress } from './workoutProgress';

const draft = (id: string) => toDraft(newTrainingItem(builtinExercises().find((exercise) => exercise.id === `builtin:${id}`)!));
const set = (weightKg: string, reps: string, done = true, rpe?: string) => ({ weightKg, reps, done, rpe });

describe('live workout progress', () => {
  it('does not count program targets or unchecked partial input as completed work', () => {
    const items: ItemDraft[] = [{ ...draft('squat'), done: true, sets: [set('50', '10', false), set('8,', '', false, '2.3')] }, draft('run')];
    const progress = workoutProgress(items);
    expect(progress).toMatchObject({ completedExercises: 0, remainingExercises: 2, totalSets: 2, totalCardio: 1, pendingEntries: 3, invalidEntries: 0 });
    expect(progress.totals).toEqual(historyItemTotals([]));
    expect(progress.exercises[0]).toMatchObject({ completed: 0, pending: [1, 2], invalid: [], complete: false });
  });

  it('counts valid checked sets separately from invalid checked sets in the same exercise', () => {
    const items: ItemDraft[] = [{ ...draft('squat'), sets: [set('42,5', '8', true, '7,5'), set('0', '12'), set('60,', '6'), set('50', '5', false)] },
      { ...draft('run'), done: true, durationMinutes: '30,5', distanceKm: '5' }];
    const snapshot = structuredClone(items);
    const progress = workoutProgress(items);
    expect(progress).toMatchObject({ completedExercises: 1, remainingExercises: 1, totalSets: 4, totalCardio: 1, pendingEntries: 1, invalidEntries: 1 });
    expect(progress.exercises[0]).toMatchObject({ completed: 2, pending: [4], invalid: [3], complete: false });
    expect(progress.totals).toEqual({ sets: 2, reps: 20, volume: 340, minutes: 30.5, distanceKm: 5, cardioEntries: 1, recordedDistances: 1 });
    expect(validItems(fromDraft(items, false))).toBe(false);
    expect(items).toEqual(snapshot);
  });

  it('uses saving validation for load, whole reps and optional half-step RPE', () => {
    const item = { ...draft('squat'), sets: [
      set('1501', '1'), set('-1', '2'), set('20', '1.5'), set('20', '0'), set('20', '1001'),
      set('20', '5', true, '7.2'), set('20', '5', true, '8,'), set('20', '5', true, '11'),
      set('1500', '1000', true, '10'), set('0', '1', true, '  '),
    ] };
    const progress = workoutProgress([item]);
    expect(progress.invalidEntries).toBe(8);
    expect(progress.exercises[0]!.invalid).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(progress.totals).toMatchObject({ sets: 2, reps: 1001, volume: 1500000 });
    expect(Number.isFinite(progress.totals.volume)).toBe(true);
  });

  it('preserves missing distance, explicit zero and partial distance coverage', () => {
    const missing = { ...draft('run'), done: true, durationMinutes: '20', distanceKm: '' };
    const zero = { ...draft('bike'), done: true, durationMinutes: '10', distanceKm: '0' };
    expect(workoutProgress([missing]).totals).toMatchObject({ minutes: 20, cardioEntries: 1, distanceKm: null, recordedDistances: 0 });
    expect(workoutProgress([missing, zero])).toMatchObject({ completedExercises: 2, invalidEntries: 0,
      totals: { minutes: 30, distanceKm: 0, cardioEntries: 2, recordedDistances: 1 } });
    expect(workoutProgress([missing, { ...zero, distanceKm: '4,5' }]).totals.distanceKm).toBe(4.5);
  });

  it('omits an entire invalid checked cardio entry instead of summing a valid field', () => {
    for (const patch of [{ durationMinutes: '0' }, { durationMinutes: '1441' }, { durationMinutes: '5,' }, { distanceKm: '1001' }, { distanceKm: '-1' }, { distanceKm: '2,' }]) {
      const item = { ...draft('run'), done: true, durationMinutes: '30', distanceKm: '5', ...patch };
      const progress = workoutProgress([item]);
      expect(progress).toMatchObject({ completedExercises: 0, remainingExercises: 1, invalidEntries: 1, pendingEntries: 0 });
      expect(progress.totals).toEqual(historyItemTotals([]));
      expect(progress.exercises[0]!.invalid).toEqual([1]);
    }
  });

  it('never marks an empty workout or a strength exercise with no sets complete', () => {
    expect(workoutProgress([])).toMatchObject({ completedExercises: 0, remainingExercises: 0, totalSets: 0, totalCardio: 0, pendingEntries: 0 });
    const items = [{ ...draft('squat'), sets: [] }, { ...draft('run'), done: true }];
    const progress = workoutProgress(items);
    expect(progress).toMatchObject({ completedExercises: 1, remainingExercises: 1 });
    expect(progress.exercises[0]).toMatchObject({ total: 0, completed: 0, complete: false });
  });

  it('matches final-save totals for valid checked entries, including restored saved workouts', () => {
    const items = [{ ...draft('squat'), sets: [set('60', '5'), set('55', '8', false), set('0', '15', true, '8')] },
      { ...draft('run'), done: true, durationMinutes: '15.5', distanceKm: '3' }, draft('swim')];
    const completed = fromDraft(items, false);
    expect(validItems(completed)).toBe(true);
    expect(workoutProgress(items).totals).toEqual(historyItemTotals(completed));
    const restored = completed.map((item) => toDraft(item, true));
    expect(workoutProgress(restored)).toMatchObject({ completedExercises: 2, remainingExercises: 0, invalidEntries: 0, pendingEntries: 0 });
    expect(workoutProgress(restored).totals).toEqual(workoutProgress(items).totals);
  });

  it('recalculates completion and totals after unchecking, editing, adding, removing and reordering', () => {
    const strength = { ...draft('squat'), sets: [set('50', '10')] };
    const cardio = { ...draft('run'), done: true, durationMinutes: '20', distanceKm: '4' };
    expect(workoutProgress([strength, cardio]).completedExercises).toBe(2);
    expect(workoutProgress([{ ...strength, sets: [set('50', '10', false)] }, cardio])).toMatchObject({ completedExercises: 1, pendingEntries: 1, totals: { volume: 0 } });
    expect(workoutProgress([{ ...strength, sets: [set('50', '8')] }, cardio]).totals.volume).toBe(400);
    expect(workoutProgress([{ ...strength, sets: [...strength.sets, set('50', '10', false)] }, cardio]).remainingExercises).toBe(1);
    expect(workoutProgress([cardio])).toMatchObject({ totalSets: 0, completedExercises: 1, totals: { volume: 0, minutes: 20 } });
    expect(workoutProgress([cardio, strength]).totals).toEqual(workoutProgress([strength, cardio]).totals);
    expect(workoutProgress([cardio, strength]).exercises.map((item) => item.exerciseId)).toEqual(['builtin:run', 'builtin:squat']);
  });
});
