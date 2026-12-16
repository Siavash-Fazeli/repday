import {
  BodyMeasurement,
  Profile,
  Sex,
  WeeklyGoalChange,
  WorkoutEntry,
  WorkoutType,
} from '@/types/domain';
import { isDateKey, toDateKey } from '@/utils/date';
import { builtinExercises, Exercise, TrainingProgram, TrainingSession, trainingType, validExercise, validProgram, validSession } from '@/features/training/model';
import type { ExerciseFavorite } from '@/database/trainingRepository';
import { validPlanDay, WeeklyPlanDay } from '@/features/training/weeklyPlan';
import { Vacation, vacationIssue } from '@/features/vacations/vacations';

const LEGACY_BACKUP_VERSION = 1;
export const BACKUP_VERSION = 7 as const;

export interface RepDayBackup {
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  profiles: Profile[];
  workouts: WorkoutEntry[];
  measurements: BodyMeasurement[];
  weeklyGoals: WeeklyGoalChange[];
  exercises: Exercise[];
  programs: TrainingProgram[];
  sessions: TrainingSession[];
  favorites: ExerciseFavorite[];
  weeklyPlan: WeeklyPlanDay[];
  vacations: Vacation[];
  settings: {
    selectedProfileId: string | null;
  };
}

type JsonObject = Record<string, unknown>;
type BackupProfileRecord = Omit<Profile, 'trackingStartDate'> & { trackingStartDate?: string };

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isFinite(value));
}

function isSex(value: unknown): value is Sex {
  return value === 'MALE' || value === 'FEMALE';
}

function isWorkoutType(value: unknown): value is WorkoutType {
  return value === 'STRENGTH' || value === 'CARDIO' || value === 'STRENGTH_CARDIO';
}

function timestampDateKey(value: string): string | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : toDateKey(date);
}

function validProfile(value: unknown): value is BackupProfileRecord {
  if (!isObject(value)) return false;
  return (
    isString(value.id) &&
    isString(value.name) && value.name.length > 0 &&
    isSex(value.sex) &&
    typeof value.heightCm === 'number' && value.heightCm >= 100 && value.heightCm <= 250 &&
    typeof value.weeklyGoal === 'number' && Number.isInteger(value.weeklyGoal) && value.weeklyGoal >= 1 && value.weeklyGoal <= 7 &&
    isString(value.createdAt) && timestampDateKey(value.createdAt) !== null &&
    isString(value.updatedAt)
  );
}

function validWorkout(value: unknown): value is WorkoutEntry {
  if (!isObject(value)) return false;
  return isString(value.id) && isString(value.profileId) && isString(value.date) && isDateKey(value.date) &&
    isWorkoutType(value.type) && isString(value.createdAt) && isString(value.updatedAt);
}

function validMeasurement(value: unknown): value is BodyMeasurement {
  if (!isObject(value)) return false;
  return isString(value.id) && isString(value.profileId) && isString(value.date) && isDateKey(value.date) &&
    isNullableNumber(value.weightKg) && typeof value.waistCm === 'number' && typeof value.neckCm === 'number' &&
    isNullableNumber(value.hipsCm) && isNullableNumber(value.estimatedBodyFatPercentage) &&
    isString(value.createdAt) && isString(value.updatedAt);
}

function validWeeklyGoal(value: unknown): value is WeeklyGoalChange {
  if (!isObject(value)) return false;
  return isString(value.profileId) && isString(value.effectiveFrom) && isDateKey(value.effectiveFrom) &&
    typeof value.weeklyGoal === 'number' && Number.isInteger(value.weeklyGoal) &&
    value.weeklyGoal >= 1 && value.weeklyGoal <= 7;
}

function trackingStartForLegacyProfile(profile: BackupProfileRecord, workouts: WorkoutEntry[]): string {
  const createdDate = timestampDateKey(profile.createdAt);
  if (!createdDate) throw new Error('The backup contains invalid records.');
  return workouts.reduce(
    (earliest, workout) => workout.profileId === profile.id && workout.date < earliest ? workout.date : earliest,
    createdDate,
  );
}

export function validateBackup(value: unknown): RepDayBackup {
  if (!isObject(value)) throw new Error('This file is not a RepDay backup.');
  if (value.version !== LEGACY_BACKUP_VERSION && value.version !== 2 && value.version !== 3 && value.version !== 4 && value.version !== 5 && value.version !== 6 && value.version !== BACKUP_VERSION) {
    throw new Error('This backup version is not supported.');
  }
  if (!isString(value.exportedAt) || !Array.isArray(value.profiles) || !Array.isArray(value.workouts) ||
      !Array.isArray(value.measurements) || !isObject(value.settings)) {
    throw new Error('The backup is missing required data.');
  }
  if (value.profiles.length > 5 || !value.profiles.every(validProfile) || !value.workouts.every(validWorkout) ||
      !value.measurements.every(validMeasurement)) {
    throw new Error('The backup contains invalid records.');
  }

  const profiles = value.profiles as BackupProfileRecord[];
  const workouts = value.workouts as WorkoutEntry[];
  const measurements = value.measurements as BodyMeasurement[];
  if (value.version !== LEGACY_BACKUP_VERSION &&
      profiles.some((profile) => !profile.trackingStartDate || !isDateKey(profile.trackingStartDate))) {
    throw new Error('The backup contains invalid records.');
  }

  const profileIds = new Set(profiles.map((profile) => profile.id));
  if (profileIds.size !== profiles.length || new Set(workouts.map((w) => w.id)).size !== workouts.length ||
      new Set(workouts.map((w) => `${w.profileId}\u0000${w.date}`)).size !== workouts.length ||
      new Set(measurements.map((m) => m.id)).size !== measurements.length) throw new Error('The backup contains duplicate records.');
  if (workouts.some((entry) => !profileIds.has(entry.profileId)) ||
      measurements.some((entry) => !profileIds.has(entry.profileId))) {
    throw new Error('The backup contains data for a missing profile.');
  }

  let weeklyGoals: WeeklyGoalChange[];
  if (value.version === LEGACY_BACKUP_VERSION) {
    weeklyGoals = profiles.map((profile) => ({
      profileId: profile.id,
      effectiveFrom: trackingStartForLegacyProfile(profile, workouts),
      weeklyGoal: profile.weeklyGoal,
    }));
  } else {
    if (!Array.isArray(value.weeklyGoals) || !value.weeklyGoals.every(validWeeklyGoal)) {
      throw new Error('The backup is missing required data.');
    }
    weeklyGoals = value.weeklyGoals as WeeklyGoalChange[];
    if (weeklyGoals.some((change) => !profileIds.has(change.profileId))) {
      throw new Error('The backup contains data for a missing profile.');
    }
    const historyKeys = new Set(weeklyGoals.map((change) => `${change.profileId}\u0000${change.effectiveFrom}`));
    if (historyKeys.size !== weeklyGoals.length ||
        profiles.some((profile) => !weeklyGoals.some((change) => change.profileId === profile.id))) {
      throw new Error('The backup contains invalid records.');
    }
    for (const profile of profiles) {
      const profileHistory = weeklyGoals
        .filter((change) => change.profileId === profile.id)
        .sort((left, right) => left.effectiveFrom.localeCompare(right.effectiveFrom));
      if (profileHistory.at(-1)?.weeklyGoal !== profile.weeklyGoal ||
          workouts.some((workout) => workout.profileId === profile.id && workout.date < profile.trackingStartDate!)) {
        throw new Error('The backup contains invalid records.');
      }
    }
  }

  const selected = value.settings.selectedProfileId;
  if (selected !== null && (!isString(selected) || !profileIds.has(selected))) {
    throw new Error('The selected profile in this backup is invalid.');
  }

  const normalizedProfiles: Profile[] = profiles.map((profile) => ({
    ...profile,
    trackingStartDate: value.version === LEGACY_BACKUP_VERSION
      ? trackingStartForLegacyProfile(profile, workouts)
      : profile.trackingStartDate as string,
  }));
  let exercises: Exercise[] = [];
  let programs: TrainingProgram[] = [];
  let sessions: TrainingSession[] = [];
  if (typeof value.version === 'number' && value.version >= 3) {
    if (!Array.isArray(value.exercises) || !value.exercises.every(validExercise) ||
        !Array.isArray(value.programs) || !value.programs.every(validProgram) ||
        !Array.isArray(value.sessions) || !value.sessions.every(validSession)) throw new Error('The backup contains invalid training records.');
    exercises = value.exercises;
    programs = value.programs;
    sessions = value.sessions;
    if (new Set(exercises.map((e) => e.id)).size !== exercises.length ||
        new Set(programs.map((p) => p.id)).size !== programs.length ||
        new Set(sessions.map((s) => s.workoutId)).size !== sessions.length ||
        exercises.some((e) => e.id.startsWith('builtin:') || !profileIds.has(e.profileId!))) throw new Error('The backup contains invalid training records.');
    const library = [...builtinExercises(), ...exercises];
    for (const record of [...programs, ...sessions]) {
      if (!profileIds.has(record.profileId) || record.items.some((item) => !library.some((exercise) =>
        exercise.id === item.exerciseId && exercise.kind === item.kind && (exercise.profileId === null || exercise.profileId === record.profileId)))) {
        throw new Error('The backup contains an invalid exercise reference.');
      }
    }
    if (sessions.some((session) => !workouts.some((w) => w.id === session.workoutId && w.profileId === session.profileId &&
      w.date === session.date && w.type === trainingType(session.items)))) throw new Error('The backup contains an invalid workout reference.');
  }
  let favorites: ExerciseFavorite[] = [];
  if (typeof value.version === 'number' && value.version >= 4) {
    const library = [...builtinExercises(), ...exercises];
    if (!Array.isArray(value.favorites) || !value.favorites.every((favorite: unknown) => isObject(favorite) &&
      typeof favorite.profileId === 'string' && profileIds.has(favorite.profileId) && typeof favorite.exerciseId === 'string' &&
      library.some((exercise) => exercise.id === favorite.exerciseId && (exercise.profileId === null || exercise.profileId === favorite.profileId)))) {
      throw new Error('The backup contains invalid favorites.');
    }
    favorites = value.favorites as ExerciseFavorite[];
    if (new Set(favorites.map((favorite) => `${favorite.profileId}\u0000${favorite.exerciseId}`)).size !== favorites.length) throw new Error('The backup contains duplicate favorites.');
  }
  let weeklyPlan: WeeklyPlanDay[] = [];
  if (typeof value.version === 'number' && value.version >= 5) {
    if (!Array.isArray(value.weeklyPlan) || !value.weeklyPlan.every(validPlanDay)) throw new Error('The backup contains invalid weekly plan days.');
    weeklyPlan = value.weeklyPlan;
    if (weeklyPlan.some((day) => !profileIds.has(day.profileId) || (day.programId !== null &&
      !programs.some((program) => program.id === day.programId && program.profileId === day.profileId)))) throw new Error('The backup contains an invalid weekly plan reference.');
    if (new Set(weeklyPlan.map((day) => `${day.profileId}\u0000${day.weekday}`)).size !== weeklyPlan.length) throw new Error('The backup contains duplicate weekly plan days.');
  }
  const vacations: Vacation[] = [];
  if (value.version === BACKUP_VERSION) {
    if (!Array.isArray(value.vacations)) throw new Error('The backup is missing vacation data.');
    const ids = new Set<string>();
    const byProfile = new Map<string, Vacation[]>();
    for (const range of value.vacations as unknown[]) {
      if (!isObject(range) || !isString(range.id) || !range.id.trim() || ids.has(range.id) ||
          !isString(range.profileId) || !profileIds.has(range.profileId) ||
          !isString(range.startDate) || !isString(range.endDate)) {
        throw new Error('The backup contains invalid vacation records.');
      }
      const vacation = { id: range.id, profileId: range.profileId, startDate: range.startDate, endDate: range.endDate };
      const profileRanges = byProfile.get(vacation.profileId) ?? [];
      if (vacationIssue(vacation, profileRanges)) throw new Error('The backup contains invalid vacation dates or allowance.');
      profileRanges.push(vacation);
      byProfile.set(vacation.profileId, profileRanges);
      ids.add(vacation.id);
      vacations.push(vacation);
    }
  }
  return {
    version: BACKUP_VERSION,
    exportedAt: value.exportedAt,
    profiles: normalizedProfiles,
    workouts,
    measurements,
    weeklyGoals,
    exercises,
    programs,
    sessions,
    favorites,
    weeklyPlan,
    vacations,
    settings: { selectedProfileId: selected as string | null },
  };
}
