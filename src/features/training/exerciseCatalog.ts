import type { Exercise, ExerciseKind } from './model';
import { expandedExercise } from './expandedExercises';

export const muscleLabels = { legs: 'muscleLegs', chest: 'muscleChest', back: 'muscleBack', shoulders: 'muscleShoulders', arms: 'muscleArms', core: 'muscleCore', fullBody: 'muscleFullBody' } as const;
export const equipmentLabels = {
  bodyweight: 'equipmentBodyweight', barbell: 'equipmentBarbell', dumbbell: 'equipmentDumbbell',
  kettlebell: 'equipmentKettlebell', cable: 'equipmentCable', machine: 'equipmentMachine',
  bench: 'equipmentBench', band: 'equipmentBand', pullupBar: 'equipmentPullupBar',
  parallelBars: 'equipmentParallelBars', box: 'equipmentBox', abWheel: 'equipmentAbWheel',
  jumpRope: 'equipmentJumpRope', bike: 'equipmentBike', pool: 'equipmentPool',
} as const;
export type MuscleGroup = keyof typeof muscleLabels;
export type Equipment = keyof typeof equipmentLabels;
export interface ExerciseMetadata { muscleGroup?: MuscleGroup; equipment?: Equipment[] }
export const muscleGroups = Object.keys(muscleLabels) as MuscleGroup[];
export const equipmentTypes = Object.keys(equipmentLabels) as Equipment[];
export const EXERCISE_PAGE_SIZE = 24;

const metadata: Record<string, ExerciseMetadata> = {
  squat: { muscleGroup: 'legs', equipment: ['bodyweight', 'barbell', 'dumbbell'] },
  bench: { muscleGroup: 'chest', equipment: ['barbell'] },
  deadlift: { muscleGroup: 'fullBody', equipment: ['barbell'] },
  row: { muscleGroup: 'back', equipment: ['barbell'] },
  pulldown: { muscleGroup: 'back', equipment: ['machine', 'cable'] },
  shoulder: { muscleGroup: 'shoulders', equipment: ['barbell'] },
  legpress: { muscleGroup: 'legs', equipment: ['machine'] },
  curl: { muscleGroup: 'arms', equipment: ['dumbbell'] },
  triceps: { muscleGroup: 'arms', equipment: ['cable'] },
  lunge: { muscleGroup: 'legs', equipment: ['bodyweight', 'dumbbell', 'barbell'] },
  pullup: { muscleGroup: 'back', equipment: ['pullupBar'] },
  pushup: { muscleGroup: 'chest', equipment: ['bodyweight'] },
  bridge: { muscleGroup: 'legs', equipment: ['bodyweight'] },
  lateralraise: { muscleGroup: 'shoulders', equipment: ['dumbbell'] },
  calfraise: { muscleGroup: 'legs', equipment: ['bodyweight', 'dumbbell'] },
  run: { muscleGroup: 'legs', equipment: ['bodyweight', 'machine'] },
  walk: { muscleGroup: 'legs', equipment: ['bodyweight'] },
  bike: { muscleGroup: 'legs', equipment: ['bike'] },
  rowing: { muscleGroup: 'fullBody', equipment: ['machine'] },
  elliptical: { muscleGroup: 'fullBody', equipment: ['machine'] },
  swim: { muscleGroup: 'fullBody', equipment: ['pool'] },
};
export function builtinMetadata(id: string): ExerciseMetadata {
  const data = metadata[id];
  return data ? { muscleGroup: data.muscleGroup, equipment: [...(data.equipment ?? [])] } : {};
}
export function validMetadata(value: ExerciseMetadata): boolean {
  return (value.muscleGroup === undefined || muscleGroups.includes(value.muscleGroup)) &&
    (value.equipment === undefined || (Array.isArray(value.equipment) && value.equipment.length <= equipmentTypes.length &&
      new Set(value.equipment).size === value.equipment.length && value.equipment.every((item) => equipmentTypes.includes(item))));
}
export interface ExerciseFilter { query: string; kind: ExerciseKind | 'ALL'; muscle: MuscleGroup | 'ALL'; equipment: Equipment | 'ALL'; favoritesOnly: boolean }
export const emptyExerciseFilter = (): ExerciseFilter => ({ query: '', kind: 'ALL', muscle: 'ALL', equipment: 'ALL', favoritesOnly: false });
export function filterExercises(exercises: Exercise[], filter: ExerciseFilter, favorites: string[], locale: string, excluded: string[] = []): Exercise[] {
  const normalize = (value: string) => value.toLocaleLowerCase(locale).normalize('NFD')
    .replace(/(\p{Script=Latin})\p{Mark}+/gu, '$1')
    .replace(/ı/g, 'i').replace(/[^\p{Letter}\p{Number}\p{Mark}]+/gu, ' ').trim();
  const query = normalize(filter.query);
  return exercises.filter((exercise) => !excluded.includes(exercise.id) &&
    (filter.kind === 'ALL' || exercise.kind === filter.kind) &&
    (filter.muscle === 'ALL' || exercise.muscleGroup === filter.muscle) &&
    (filter.equipment === 'ALL' || exercise.equipment?.includes(filter.equipment)) &&
    (!filter.favoritesOnly || favorites.includes(exercise.id)) &&
    (!query || normalize(exercise.name).includes(query) || normalize(expandedExercise(exercise.id)?.name.en ?? '').includes(query)));
}
