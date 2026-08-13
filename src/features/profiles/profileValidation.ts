import { ProfileInput } from '@/types/domain';

export const MAX_PROFILES = 5;

export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

export function validateProfile(input: ProfileInput): ProfileErrors {
  const errors: ProfileErrors = {};
  if (!input.name.trim()) errors.name = 'Enter a name.';
  if (input.name.trim().length > 40) errors.name = 'Use 40 characters or fewer.';
  if (!Number.isFinite(input.heightCm) || input.heightCm < 100 || input.heightCm > 250) {
    errors.heightCm = 'Enter a height between 100 and 250 cm.';
  }
  if (!Number.isInteger(input.weeklyGoal) || input.weeklyGoal < 1 || input.weeklyGoal > 7) {
    errors.weeklyGoal = 'Choose a goal between 1 and 7 days.';
  }
  return errors;
}

export function canCreateProfile(currentCount: number): boolean {
  return currentCount < MAX_PROFILES;
}
