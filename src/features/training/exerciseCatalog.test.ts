import { describe, expect, it } from 'vitest';
import { builtinExercises, Exercise } from './model';
import { emptyExerciseFilter, filterExercises, validMetadata } from './exerciseCatalog';

describe('exercise library filters', () => {
  it('bundles valid, independent metadata for every built-in exercise', () => {
    const exercises = builtinExercises();
    expect(exercises).toHaveLength(18);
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
    expect(filterExercises(builtinExercises('tr'), { ...emptyExerciseFilter(), query: '  ŞINAV  ' }, [], 'tr-TR').map((exercise) => exercise.id)).toEqual(['builtin:pushup']);
  });
  it('keeps older untagged custom exercises visible without inventing a group', () => {
    const custom: Exercise = { id: 'custom', profileId: 'p', name: 'Custom', kind: 'STRENGTH' };
    expect(validMetadata(custom)).toBe(true);
    expect(filterExercises([custom], emptyExerciseFilter(), [], 'en')).toEqual([custom]);
    expect(filterExercises([custom], { ...emptyExerciseFilter(), muscle: 'legs' }, [], 'en')).toEqual([]);
  });
});
