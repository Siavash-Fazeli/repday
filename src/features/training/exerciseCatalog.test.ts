import { describe, expect, it } from 'vitest';
import { builtinExercises, Exercise } from './model';
import { emptyExerciseFilter, filterExercises, validMetadata } from './exerciseCatalog';

describe('exercise library filters', () => {
  it('bundles valid, independent metadata for every built-in exercise', () => {
    const exercises = builtinExercises();
    expect(exercises).toHaveLength(96);
    expect(new Set(exercises.map((exercise) => exercise.id)).size).toBe(exercises.length);
    expect(exercises.every((exercise) => exercise.muscleGroup && exercise.equipment?.length && validMetadata(exercise))).toBe(true);
    exercises[0]!.equipment!.push('pool');
    expect(builtinExercises()[0]!.equipment).not.toContain('pool');
  });
  it('intersects muscle, equipment, kind, favorite and already-added filters', () => {
    const filter = { ...emptyExerciseFilter(), kind: 'STRENGTH' as const, muscle: 'legs' as const, equipment: 'barbell' as const, favoritesOnly: true };
    expect(filterExercises(builtinExercises(), filter, ['builtin:squat', 'builtin:run', 'builtin:lunge'], 'en', ['builtin:lunge']).map((exercise) => exercise.id)).toEqual(['builtin:squat']);
    expect(filterExercises(builtinExercises(), filter, [], 'en')).toEqual([]);
    expect(filterExercises(builtinExercises(), { ...filter, kind: 'CARDIO' }, ['builtin:squat'], 'en')).toEqual([]);
  });
  it('uses the selected language for Turkish case-insensitive searches', () => {
    const filter = { ...emptyExerciseFilter(), query: '  ŞINAV  ' };
    const matches = filterExercises(builtinExercises('tr'), filter, [], 'tr-TR').map((exercise) => exercise.id);
    expect(matches).toEqual(['builtin:pushup', 'builtin:incline-push-up', 'builtin:decline-push-up', 'builtin:knee-push-up', 'builtin:pike-push-up']);
  });
  it('finds an illustrated exercise by its Turkish or English name and respects the equipment filter', () => {
    const filter = { ...emptyExerciseFilter(), equipment: 'kettlebell' as const };
    const exercises = builtinExercises('tr');
    const matches = (query: string) => filterExercises(exercises, { ...filter, query }, [], 'tr-TR').map((exercise) => exercise.id);
    expect(matches('iki elle kettlebell swıng')).toEqual(['builtin:kettlebell-swing']);
    expect(matches('two hand kettlebell swing')).toEqual(['builtin:kettlebell-swing']);
    expect(matches('dambılla goblet squat')).toEqual([]);
  });
  it('keeps older untagged custom exercises visible without inventing a group', () => {
    const custom: Exercise = { id: 'custom', profileId: 'p', name: 'Custom', kind: 'STRENGTH' };
    expect(validMetadata(custom)).toBe(true);
    expect(filterExercises([custom], emptyExerciseFilter(), [], 'en')).toEqual([custom]);
    expect(filterExercises([custom], { ...emptyExerciseFilter(), muscle: 'legs' }, [], 'en')).toEqual([]);
  });
});
