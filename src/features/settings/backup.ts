import {
  BodyMeasurement,
  Profile,
  Sex,
  WeeklyGoalChange,
  WorkoutEntry,
  WorkoutType,
} from '@/types/domain';
import { isDateKey, toDateKey } from '@/utils/date';

const LEGACY_BACKUP_VERSION = 1;
export const BACKUP_VERSION = 2 as const;

export interface RepDayBackup {
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  profiles: Profile[];
  workouts: WorkoutEntry[];
  measurements: BodyMeasurement[];
  weeklyGoals: WeeklyGoalChange[];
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
  if (value.version !== LEGACY_BACKUP_VERSION && value.version !== BACKUP_VERSION) {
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
  if (value.version === BACKUP_VERSION &&
      profiles.some((profile) => !profile.trackingStartDate || !isDateKey(profile.trackingStartDate))) {
    throw new Error('The backup contains invalid records.');
  }

  const profileIds = new Set(profiles.map((profile) => profile.id));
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
  return {
    version: BACKUP_VERSION,
    exportedAt: value.exportedAt,
    profiles: normalizedProfiles,
    workouts,
    measurements,
    weeklyGoals,
    settings: { selectedProfileId: selected as string | null },
  };
}
