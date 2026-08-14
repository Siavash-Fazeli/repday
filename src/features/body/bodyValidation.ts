import { BodyMeasurementInput, Sex } from '@/types/domain';
import { isDateKey, todayKey } from '@/utils/date';
import { TranslationKey, translate } from '@/i18n/translations';

export type MeasurementField = 'date' | 'weightKg' | 'waistCm' | 'neckCm' | 'hipsCm';
export type MeasurementErrors = Partial<Record<MeasurementField, string>>;

export function validateMeasurement(input: BodyMeasurementInput, sex: Sex, t: (key: TranslationKey) => string = (key) => translate('en', key)): MeasurementErrors {
  const errors: MeasurementErrors = {};
  if (!isDateKey(input.date)) errors.date = t('invalidDate');
  else if (input.date > todayKey()) errors.date = t('futureMeasurement');
  if (input.weightKg != null && (!Number.isFinite(input.weightKg) || input.weightKg < 25 || input.weightKg > 400)) {
    errors.weightKg = t('invalidWeight');
  }
  if (!Number.isFinite(input.waistCm) || input.waistCm < 35 || input.waistCm > 250) {
    errors.waistCm = t('invalidWaist');
  }
  if (!Number.isFinite(input.neckCm) || input.neckCm < 20 || input.neckCm > 100) {
    errors.neckCm = t('invalidNeck');
  }
  if (input.waistCm <= input.neckCm) {
    errors.waistCm = t('waistNeck');
  }
  if (sex === 'FEMALE' && (input.hipsCm == null || !Number.isFinite(input.hipsCm) || input.hipsCm < 45 || input.hipsCm > 250)) {
    errors.hipsCm = t('invalidHips');
  }
  return errors;
}
