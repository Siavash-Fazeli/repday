import { BodyMeasurementInput, Sex } from '@/types/domain';
import { isDateKey, todayKey } from '@/utils/date';

export type MeasurementField = 'date' | 'weightKg' | 'waistCm' | 'neckCm' | 'hipsCm';
export type MeasurementErrors = Partial<Record<MeasurementField, string>>;

export function validateMeasurement(input: BodyMeasurementInput, sex: Sex): MeasurementErrors {
  const errors: MeasurementErrors = {};
  if (!isDateKey(input.date)) errors.date = 'Use a valid date in YYYY-MM-DD format.';
  else if (input.date > todayKey()) errors.date = 'Measurements cannot be in the future.';
  if (input.weightKg != null && (!Number.isFinite(input.weightKg) || input.weightKg < 25 || input.weightKg > 400)) {
    errors.weightKg = 'Enter a weight between 25 and 400 kg, or leave it blank.';
  }
  if (!Number.isFinite(input.waistCm) || input.waistCm < 35 || input.waistCm > 250) {
    errors.waistCm = 'Enter a waist measurement between 35 and 250 cm.';
  }
  if (!Number.isFinite(input.neckCm) || input.neckCm < 20 || input.neckCm > 100) {
    errors.neckCm = 'Enter a neck measurement between 20 and 100 cm.';
  }
  if (input.waistCm <= input.neckCm) {
    errors.waistCm = 'Waist must be larger than neck for this estimate.';
  }
  if (sex === 'FEMALE' && (input.hipsCm == null || !Number.isFinite(input.hipsCm) || input.hipsCm < 45 || input.hipsCm > 250)) {
    errors.hipsCm = 'Enter a hip measurement between 45 and 250 cm.';
  }
  return errors;
}
