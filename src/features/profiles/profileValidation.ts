import { ProfileInput } from '@/types/domain';
import { TranslationKey, translate } from '@/i18n/translations';

export const MAX_PROFILES = 5;

export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

export function validateProfile(input: ProfileInput, t: (key: TranslationKey) => string = (key) => translate('en', key)): ProfileErrors {
  const errors: ProfileErrors = {};
  if (!input.name.trim()) errors.name = t('invalidName');
  if (input.name.trim().length > 40) errors.name = t('invalidNameLong');
  if (!Number.isFinite(input.heightCm) || input.heightCm < 100 || input.heightCm > 250) {
    errors.heightCm = t('invalidHeight');
  }
  if (!Number.isInteger(input.weeklyGoal) || input.weeklyGoal < 1 || input.weeklyGoal > 7) {
    errors.weeklyGoal = t('invalidGoal');
  }
  return errors;
}

export function canCreateProfile(currentCount: number): boolean {
  return currentCount < MAX_PROFILES;
}
