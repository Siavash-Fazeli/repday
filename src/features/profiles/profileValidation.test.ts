import { describe, expect, it } from 'vitest';

import { canCreateProfile, MAX_PROFILES, validateProfile } from './profileValidation';

describe('profile rules', () => {
  it('enforces the maximum of five profiles', () => {
    expect(MAX_PROFILES).toBe(5);
    expect(canCreateProfile(4)).toBe(true);
    expect(canCreateProfile(5)).toBe(false);
    expect(canCreateProfile(6)).toBe(false);
  });

  it('validates height, name, and a one-to-seven day goal', () => {
    expect(validateProfile({ name: '', sex: 'MALE', heightCm: 90, weeklyGoal: 8 })).toMatchObject({
      name: expect.any(String),
      heightCm: expect.any(String),
      weeklyGoal: expect.any(String),
    });
    expect(validateProfile({ name: 'Sam', sex: 'FEMALE', heightCm: 168, weeklyGoal: 4 })).toEqual({});
  });
});
