export const SEXES = ['MALE', 'FEMALE'] as const;
export type Sex = (typeof SEXES)[number];

export const WORKOUT_TYPES = ['STRENGTH', 'CARDIO', 'STRENGTH_CARDIO'] as const;
export type WorkoutType = (typeof WORKOUT_TYPES)[number];

export interface Profile {
  id: string;
  name: string;
  sex: Sex;
  heightCm: number;
  weeklyGoal: number;
  trackingStartDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileInput {
  name: string;
  sex: Sex;
  heightCm: number;
  weeklyGoal: number;
}

export interface WeeklyGoalChange {
  profileId: string;
  effectiveFrom: string;
  weeklyGoal: number;
}

export interface WorkoutEntry {
  id: string;
  profileId: string;
  date: string;
  type: WorkoutType;
  createdAt: string;
  updatedAt: string;
  hasDetails?: boolean;
}

export interface BodyMeasurement {
  id: string;
  profileId: string;
  date: string;
  weightKg: number | null;
  waistCm: number;
  neckCm: number;
  hipsCm: number | null;
  estimatedBodyFatPercentage: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface BodyMeasurementInput {
  date: string;
  weightKg: number | null;
  waistCm: number;
  neckCm: number;
  hipsCm: number | null;
  estimatedBodyFatPercentage: number | null;
}
