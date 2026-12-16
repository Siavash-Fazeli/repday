import { describe, expect, it } from 'vitest';

import { validateBackup } from './backup';

const profile = {
  id: 'p1', name: 'Sam', sex: 'MALE' as const, heightCm: 180, weeklyGoal: 4,
  trackingStartDate: '2026-08-10',
  createdAt: '2026-08-13T10:00:00.000Z', updatedAt: '2026-08-13T10:00:00.000Z',
};
const { trackingStartDate: _trackingStartDate, ...legacyProfile } = profile;

describe('backup validation', () => {
  it('accepts a valid versioned backup', () => {
    const backup = {
      version: 1,
      exportedAt: '2026-08-13T12:00:00.000Z',
      profiles: [legacyProfile],
      workouts: [],
      measurements: [],
      settings: { selectedProfileId: 'p1' },
    };
    expect(validateBackup(backup)).toEqual({
      ...backup,
      version: 7,
      exercises: [], programs: [], sessions: [], favorites: [], weeklyPlan: [], vacations: [],
      profiles: [{ ...legacyProfile, trackingStartDate: '2026-08-13' }],
      weeklyGoals: [{ profileId: 'p1', effectiveFrom: '2026-08-13', weeklyGoal: 4 }],
    });
  });

  it('accepts the current backup format', () => {
    const backup = {
      version: 2,
      exportedAt: '2026-08-13T12:00:00.000Z',
      profiles: [profile],
      workouts: [],
      measurements: [],
      weeklyGoals: [{ profileId: 'p1', effectiveFrom: '2026-08-10', weeklyGoal: 4 }],
      settings: { selectedProfileId: 'p1' },
    };
    expect(validateBackup(backup)).toEqual({ ...backup, version: 7, exercises: [], programs: [], sessions: [], favorites: [], weeklyPlan: [], vacations: [] });
  });

  it('rejects current backups whose tracking and goal history disagree with the profile', () => {
    const base = {
      version: 2,
      exportedAt: '2026-08-13T12:00:00.000Z',
      profiles: [profile],
      workouts: [],
      measurements: [],
      settings: { selectedProfileId: 'p1' },
    };

    expect(() => validateBackup({
      ...base,
      weeklyGoals: [{ profileId: 'p1', effectiveFrom: '2026-08-10', weeklyGoal: 3 }],
    })).toThrow('invalid records');
    expect(() => validateBackup({
      ...base,
      workouts: [{
        id: 'w1', profileId: 'p1', date: '2026-08-09', type: 'CARDIO',
        createdAt: '2026-08-13T10:00:00.000Z', updatedAt: '2026-08-13T10:00:00.000Z',
      }],
      weeklyGoals: [{ profileId: 'p1', effectiveFrom: '2026-08-10', weeklyGoal: 4 }],
    })).toThrow('invalid records');
  });

  it('normalizes a version 1 tracking start to the earliest workout', () => {
    const backup = {
      version: 1,
      exportedAt: '2026-08-13T12:00:00.000Z',
      profiles: [legacyProfile],
      workouts: [{
        id: 'w1', profileId: 'p1', date: '2026-07-01', type: 'CARDIO' as const,
        createdAt: '2026-08-13T10:00:00.000Z', updatedAt: '2026-08-13T10:00:00.000Z',
      }],
      measurements: [],
      settings: { selectedProfileId: 'p1' },
    };
    const normalized = validateBackup(backup);
    expect(normalized.profiles[0]?.trackingStartDate).toBe('2026-07-01');
    expect(normalized.weeklyGoals).toEqual([
      { profileId: 'p1', effectiveFrom: '2026-07-01', weeklyGoal: 4 },
    ]);
  });

  it('rejects unsupported versions and orphaned records', () => {
    expect(() => validateBackup({ version: 99 })).toThrow('not supported');
    expect(() => validateBackup({
      version: 1,
      exportedAt: '2026-08-13T12:00:00.000Z',
      profiles: [legacyProfile],
      workouts: [{ id: 'w1', profileId: 'missing', date: '2026-08-13', type: 'CARDIO', createdAt: '', updatedAt: '' }],
      measurements: [],
      settings: { selectedProfileId: 'p1' },
    })).toThrow('missing profile');
  });

  it('rejects more than five profiles', () => {
    expect(() => validateBackup({
      version: 1,
      exportedAt: '2026-08-13T12:00:00.000Z',
      profiles: Array.from({ length: 6 }, (_, index) => ({ ...legacyProfile, id: `p${index}` })),
      workouts: [], measurements: [], settings: { selectedProfileId: null },
    })).toThrow('invalid records');
  });
});
