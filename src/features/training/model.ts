import { WorkoutType } from '@/types/domain';
import { isDateKey, todayKey } from '@/utils/date';
import { builtinMetadata, ExerciseMetadata, validMetadata } from './exerciseCatalog';
import { validRpe } from './effort';
import { expandedExercises } from './expandedExercises';

export type ExerciseKind = 'STRENGTH' | 'CARDIO';
export interface Exercise extends ExerciseMetadata {
  id: string;
  profileId: string | null;
  name: string;
  kind: ExerciseKind;
  instructions?: string;
}
export interface StrengthSet { weightKg: number; reps: number; rpe?: number }
export interface TrainingItem {
  exerciseId: string;
  name: string;
  kind: ExerciseKind;
  sets: StrengthSet[];
  durationMinutes: number | null;
  distanceKm: number | null;
}
export interface TrainingProgram {
  id: string;
  profileId: string;
  name: string;
  items: TrainingItem[];
}
export interface TrainingSession {
  workoutId: string;
  profileId: string;
  date: string;
  name: string;
  notes: string;
  items: TrainingItem[];
}

const builtins: [string, string, string, ExerciseKind][] = [
  ['squat', 'Squat', 'Squat', 'STRENGTH'],
  ['bench', 'Bench press', 'Bench press', 'STRENGTH'],
  ['deadlift', 'Deadlift', 'Deadlift', 'STRENGTH'],
  ['row', 'Barbell row', 'Barbell row', 'STRENGTH'],
  ['pulldown', 'Lat pulldown', 'Lat pulldown', 'STRENGTH'],
  ['shoulder', 'Shoulder press', 'Omuz press', 'STRENGTH'],
  ['legpress', 'Leg press', 'Leg press', 'STRENGTH'],
  ['curl', 'Biceps curl', 'Biceps curl', 'STRENGTH'],
  ['triceps', 'Triceps pushdown', 'Triceps pushdown', 'STRENGTH'],
  ['lunge', 'Lunge', 'Lunge', 'STRENGTH'],
  ['pullup', 'Pull-up', 'Barfiks', 'STRENGTH'],
  ['pushup', 'Push-up', 'Şınav', 'STRENGTH'],
  ['bridge', 'Glute bridge', 'Kalça köprüsü', 'STRENGTH'],
  ['lateralraise', 'Dumbbell lateral raise', 'Dambılla yana açış', 'STRENGTH'],
  ['calfraise', 'Standing calf raise', 'Ayakta topuk kaldırma', 'STRENGTH'],
  ['run', 'Running', 'Koşu', 'CARDIO'],
  ['walk', 'Walking', 'Yürüyüş', 'CARDIO'],
  ['bike', 'Cycling', 'Bisiklet', 'CARDIO'],
  ['rowing', 'Rowing machine', 'Kürek ergometresi', 'CARDIO'],
  ['elliptical', 'Elliptical', 'Eliptik bisiklet', 'CARDIO'],
  ['swim', 'Swimming', 'Yüzme', 'CARDIO'],
];

export function builtinExercises(language = 'en'): Exercise[] {
  const existing = builtins.map(([id, en, tr, kind]): Exercise => ({
    id: `builtin:${id}`, profileId: null, name: language === 'tr' ? tr : en, kind, ...builtinMetadata(id),
  }));
  const added = expandedExercises.map(({ id, name, kind, muscleGroup, equipment }): Exercise => ({
    id, profileId: null, name: language === 'tr' ? name.tr : name.en, kind, muscleGroup, equipment: [...equipment],
  }));
  return [...existing, ...added];
}

export function newTrainingItem(exercise: Exercise): TrainingItem {
  return { exerciseId: exercise.id, name: exercise.name, kind: exercise.kind,
    sets: exercise.kind === 'STRENGTH' ? [{ weightKg: 0, reps: 10 }] : [],
    durationMinutes: exercise.kind === 'CARDIO' ? 20 : null, distanceKm: null };
}

const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const number = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
export function validExercise(v: unknown): v is Exercise {
  return object(v) && text(v.id, 160) && text(v.profileId, 160) && text(v.name, 80) && (v.kind === 'STRENGTH' || v.kind === 'CARDIO') &&
    (v.instructions === undefined || (typeof v.instructions === 'string' && v.instructions.length <= 2000)) && validMetadata(v as ExerciseMetadata);
}
export function validItems(v: unknown): v is TrainingItem[] {
  if (!Array.isArray(v) || !v.length || v.length > 50) return false;
  const ids = new Set<string>();
  return v.every((item: unknown) => {
    if (!object(item) || !text(item.exerciseId, 160) || !text(item.name, 80) || ids.has(item.exerciseId)) return false;
    ids.add(item.exerciseId);
    if (!Array.isArray(item.sets)) return false;
    if (item.kind === 'STRENGTH') return item.durationMinutes === null && item.distanceKm === null &&
      item.sets.length > 0 && item.sets.length <= 50 && item.sets.every((set: unknown) => object(set) &&
        number(set.weightKg, 0, 1500) && number(set.reps, 1, 1000) && Number.isInteger(set.reps) && (set.rpe === undefined || validRpe(set.rpe)));
    return item.kind === 'CARDIO' && item.sets.length === 0 && number(item.durationMinutes, 0.01, 1440) &&
      (item.distanceKm === null || number(item.distanceKm, 0, 1000));
  });
}
export function validProgram(v: unknown): v is TrainingProgram {
  return object(v) && text(v.id, 160) && text(v.profileId, 160) && text(v.name, 80) && validItems(v.items) &&
    v.items.every((item) => item.sets.every((set) => set.rpe === undefined));
}
export function validSession(v: unknown): v is TrainingSession {
  return object(v) && text(v.workoutId, 160) && text(v.profileId, 160) && typeof v.date === 'string' &&
    isDateKey(v.date) && v.date <= todayKey() && text(v.name, 80) && typeof v.notes === 'string' && v.notes.length <= 2000 && validItems(v.items);
}
export function trainingType(items: TrainingItem[]): WorkoutType {
  const strength = items.some((item) => item.kind === 'STRENGTH');
  const cardio = items.some((item) => item.kind === 'CARDIO');
  return strength && cardio ? 'STRENGTH_CARDIO' : strength ? 'STRENGTH' : 'CARDIO';
}

export function exerciseHistory(sessions: TrainingSession[], exerciseId: string, beforeDate?: string) {
  return sessions.filter((session) => !beforeDate || session.date < beforeDate)
    .flatMap((session) => session.items.filter((item) => item.exerciseId === exerciseId).map((item) => ({ date: session.date, item })))
    .sort((a, b) => b.date.localeCompare(a.date));
}
export function bestSet(sessions: TrainingSession[], exerciseId: string): StrengthSet | null {
  return exerciseHistory(sessions, exerciseId).flatMap(({ item }) => item.sets)
    .reduce<StrengthSet | null>((best, set) => !best || set.weightKg > best.weightKg ||
      (set.weightKg === best.weightKg && set.reps > best.reps) ? set : best, null);
}
export function trainingTotals(items: TrainingItem[]) {
  return items.reduce((total, item) => ({
    sets: total.sets + item.sets.length,
    volumeKg: total.volumeKg + item.sets.reduce((sum, set) => sum + set.weightKg * set.reps, 0),
    minutes: total.minutes + (item.durationMinutes ?? 0),
    distanceKm: total.distanceKm + (item.distanceKm ?? 0),
  }), { sets: 0, volumeKg: 0, minutes: 0, distanceKm: 0 });
}
