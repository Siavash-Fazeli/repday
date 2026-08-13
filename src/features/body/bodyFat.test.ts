import { describe, expect, it } from 'vitest';

import { estimateBodyFat } from './bodyFat';

describe('estimateBodyFat', () => {
  it('uses the male U.S. Navy circumference formula', () => {
    expect(estimateBodyFat({ sex: 'MALE', heightCm: 180, waistCm: 90, neckCm: 40 })).toBe(18.5);
  });

  it('uses the female U.S. Navy circumference formula', () => {
    expect(estimateBodyFat({ sex: 'FEMALE', heightCm: 165, waistCm: 75, hipsCm: 100, neckCm: 34 })).toBe(29.2);
  });

  it('returns null for incomplete or mathematically invalid measurements', () => {
    expect(estimateBodyFat({ sex: 'FEMALE', heightCm: 165, waistCm: 75, neckCm: 34 })).toBeNull();
    expect(estimateBodyFat({ sex: 'MALE', heightCm: 180, waistCm: 35, neckCm: 40 })).toBeNull();
    expect(estimateBodyFat({ sex: 'MALE', heightCm: 0, waistCm: 90, neckCm: 40 })).toBeNull();
  });
});
