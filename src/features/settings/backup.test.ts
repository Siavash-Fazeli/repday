import { describe, expect, it } from 'vitest';

import { validateBackup } from './backup';

const profile = {
  id: 'p1', name: 'Sam', sex: 'MALE' as const, heightCm: 180, weeklyGoal: 4,
  createdAt: '2026-08-13T10:00:00.000Z', updatedAt: '2026-08-13T10:00:00.000Z',
};

describe('backup validation', () => {
  it('accepts a valid versioned backup', () => {
    const backup = {
      version: 1,
      exportedAt: '2026-08-13T12:00:00.000Z',
      profiles: [profile],
      workouts: [],
      measurements: [],
      settings: { selectedProfileId: 'p1' },
    };
    expect(validateBackup(backup)).toEqual(backup);
  });

  it('rejects unsupported versions and orphaned records', () => {
    expect(() => validateBackup({ version: 99 })).toThrow('not supported');
    expect(() => validateBackup({
      version: 1,
      exportedAt: '2026-08-13T12:00:00.000Z',
      profiles: [profile],
      workouts: [{ id: 'w1', profileId: 'missing', date: '2026-08-13', type: 'CARDIO', createdAt: '', updatedAt: '' }],
      measurements: [],
      settings: { selectedProfileId: 'p1' },
    })).toThrow('missing profile');
  });

  it('rejects more than five profiles', () => {
    expect(() => validateBackup({
      version: 1,
      exportedAt: '2026-08-13T12:00:00.000Z',
      profiles: Array.from({ length: 6 }, (_, index) => ({ ...profile, id: `p${index}` })),
      workouts: [], measurements: [], settings: { selectedProfileId: null },
    })).toThrow('invalid records');
  });
});
