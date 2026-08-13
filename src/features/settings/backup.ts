import { BodyMeasurement, Profile, Sex, WorkoutEntry, WorkoutType } from '@/types/domain';
import { isDateKey } from '@/utils/date';

export const BACKUP_VERSION = 1 as const;

export interface RepDayBackup {
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  profiles: Profile[];
  workouts: WorkoutEntry[];
  measurements: BodyMeasurement[];
  settings: {
    selectedProfileId: string | null;
  };
}

type JsonObject = Record<string, unknown>;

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

function validProfile(value: unknown): value is Profile {
  if (!isObject(value)) return false;
  return (
    isString(value.id) &&
    isString(value.name) && value.name.length > 0 &&
    isSex(value.sex) &&
    typeof value.heightCm === 'number' && value.heightCm >= 100 && value.heightCm <= 250 &&
    typeof value.weeklyGoal === 'number' && Number.isInteger(value.weeklyGoal) && value.weeklyGoal >= 1 && value.weeklyGoal <= 7 &&
    isString(value.createdAt) &&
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

export function validateBackup(value: unknown): RepDayBackup {
  if (!isObject(value)) throw new Error('This file is not a RepDay backup.');
  if (value.version !== BACKUP_VERSION) throw new Error('This backup version is not supported.');
  if (!isString(value.exportedAt) || !Array.isArray(value.profiles) || !Array.isArray(value.workouts) ||
      !Array.isArray(value.measurements) || !isObject(value.settings)) {
    throw new Error('The backup is missing required data.');
  }
  if (value.profiles.length > 5 || !value.profiles.every(validProfile) || !value.workouts.every(validWorkout) ||
      !value.measurements.every(validMeasurement)) {
    throw new Error('The backup contains invalid records.');
  }
  const profileIds = new Set(value.profiles.map((profile) => profile.id));
  if (value.workouts.some((entry) => !profileIds.has(entry.profileId)) ||
      value.measurements.some((entry) => !profileIds.has(entry.profileId))) {
    throw new Error('The backup contains data for a missing profile.');
  }
  const selected = value.settings.selectedProfileId;
  if (selected !== null && (!isString(selected) || !profileIds.has(selected))) {
    throw new Error('The selected profile in this backup is invalid.');
  }
  return value as unknown as RepDayBackup;
}
