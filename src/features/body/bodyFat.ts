import { Sex } from '@/types/domain';

export interface BodyFatInput {
  sex: Sex;
  heightCm: number;
  waistCm: number;
  neckCm: number;
  hipsCm?: number | null;
}

const CM_PER_INCH = 2.54;

export function estimateBodyFat(input: BodyFatInput): number | null {
  const { sex, heightCm, waistCm, neckCm, hipsCm } = input;
  if (![heightCm, waistCm, neckCm].every((value) => Number.isFinite(value) && value > 0)) {
    return null;
  }
  const height = heightCm / CM_PER_INCH;
  const waist = waistCm / CM_PER_INCH;
  const neck = neckCm / CM_PER_INCH;
  let estimate: number;

  if (sex === 'MALE') {
    const circumference = waist - neck;
    if (circumference <= 0) return null;
    estimate = 86.01 * Math.log10(circumference) - 70.041 * Math.log10(height) + 36.76;
  } else {
    if (hipsCm == null || !Number.isFinite(hipsCm) || hipsCm <= 0) return null;
    const hips = hipsCm / CM_PER_INCH;
    const circumference = waist + hips - neck;
    if (circumference <= 0) return null;
    estimate =
      163.205 * Math.log10(circumference) - 97.684 * Math.log10(height) - 78.387;
  }

  if (!Number.isFinite(estimate) || estimate <= 0 || estimate > 75) return null;
  return Math.round(estimate * 10) / 10;
}
