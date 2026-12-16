import type { SQLiteDatabase } from 'expo-sqlite';
import { describe, expect, it, vi } from 'vitest';

import { createRepositories } from './repositories';

const profileRow = {
  id: 'p1',
  name: 'Sam',
  sex: 'MALE' as const,
  height_cm: 180,
  weekly_goal: 4,
  tracking_start_date: '2026-08-13',
  created_at: '2026-08-13T10:00:00.000Z',
  updated_at: '2026-08-13T10:00:00.000Z',
};

function createFakeDatabase() {
  const runAsync = vi.fn(async (..._args: unknown[]) => ({ changes: 1 }));
  const getFirstAsync = vi.fn();
  const getAllAsync = vi.fn();
  const withTransactionAsync = vi.fn(async (callback: () => Promise<void>) => callback());
  const db = { runAsync, getFirstAsync, getAllAsync, withTransactionAsync } as unknown as SQLiteDatabase;
  return { db, runAsync, getFirstAsync, getAllAsync, withTransactionAsync };
}

describe('repositories tracking history', () => {
  it('creates a profile and its first weekly goal atomically', async () => {
    const fake = createFakeDatabase();
    fake.getFirstAsync.mockResolvedValue({ count: 0 });
    const repositories = createRepositories(fake.db);

    const profile = await repositories.profiles.create({
      name: ' Sam ', sex: 'MALE', heightCm: 180, weeklyGoal: 4,
    });

    expect(fake.withTransactionAsync).toHaveBeenCalledOnce();
    expect(profile.name).toBe('Sam');
    expect(profile.trackingStartDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(fake.runAsync).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('INSERT INTO weekly_goal_history'),
      profile.id,
      profile.trackingStartDate,
      4,
    );
  });

  it('records only actual weekly goal changes and replaces same-day changes', async () => {
    const fake = createFakeDatabase();
    fake.getFirstAsync
      .mockResolvedValueOnce(profileRow)
      .mockResolvedValueOnce({ ...profileRow, weekly_goal: 5 });
    const repositories = createRepositories(fake.db);

    await repositories.profiles.update('p1', {
      name: 'Sam', sex: 'MALE', heightCm: 180, weeklyGoal: 5,
    });

    expect(fake.runAsync).toHaveBeenCalledTimes(2);
    expect(fake.runAsync).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('ON CONFLICT(profile_id, effective_from)'),
      'p1',
      expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      5,
    );
  });

  it('does not add goal history for other profile edits', async () => {
    const fake = createFakeDatabase();
    fake.getFirstAsync
      .mockResolvedValueOnce(profileRow)
      .mockResolvedValueOnce({ ...profileRow, name: 'Samuel' });
    const repositories = createRepositories(fake.db);

    await repositories.profiles.update('p1', {
      name: 'Samuel', sex: 'MALE', heightCm: 180, weeklyGoal: 4,
    });

    expect(fake.runAsync).toHaveBeenCalledOnce();
    expect(fake.runAsync.mock.calls[0]?.[0]).not.toContain('weekly_goal_history');
  });

  it('permanently moves tracking start back when an older workout is saved', async () => {
    const fake = createFakeDatabase();
    const repositories = createRepositories(fake.db);

    await repositories.workouts.upsert('p1', '2026-07-01', 'CARDIO');

    expect(fake.withTransactionAsync).toHaveBeenCalledOnce();
    expect(fake.runAsync).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('tracking_start_date'),
      '2026-07-01',
      'p1',
      '2026-07-01',
    );
  });

  it('maps weekly goal history in effective-date order', async () => {
    const fake = createFakeDatabase();
    fake.getAllAsync.mockResolvedValue([
      { profile_id: 'p1', effective_from: '2026-08-01', weekly_goal: 3 },
      { profile_id: 'p1', effective_from: '2026-08-10', weekly_goal: 4 },
    ]);
    const repositories = createRepositories(fake.db);

    await expect(repositories.weeklyGoals.list('p1')).resolves.toEqual([
      { profileId: 'p1', effectiveFrom: '2026-08-01', weeklyGoal: 3 },
      { profileId: 'p1', effectiveFrom: '2026-08-10', weeklyGoal: 4 },
    ]);
    expect(fake.getAllAsync).toHaveBeenCalledWith(expect.stringContaining('ORDER BY effective_from'), 'p1');
  });

  it('restarts tracking and goal history when workout data is reset', async () => {
    const fake = createFakeDatabase();
    const repositories = createRepositories(fake.db);

    await repositories.workouts.reset('p1');

    expect(fake.withTransactionAsync).toHaveBeenCalledOnce();
    expect(fake.runAsync.mock.calls.map((call) => String(call[0]))).toEqual([
      expect.stringContaining('DELETE FROM workout_entries'),
      expect.stringContaining('DELETE FROM workout_drafts'),
      expect.stringContaining('UPDATE profiles SET tracking_start_date'),
      expect.stringContaining('DELETE FROM weekly_goal_history'),
      expect.stringContaining('INSERT INTO weekly_goal_history'),
    ]);
    expect(fake.runAsync.mock.calls[2]?.[1]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('also restarts workout tracking when all profile history is reset', async () => {
    const fake = createFakeDatabase();
    const repositories = createRepositories(fake.db);

    await repositories.resetAllForProfile('p1');

    expect(fake.runAsync.mock.calls.map((call) => String(call[0]))).toEqual([
      expect.stringContaining('DELETE FROM workout_entries'),
      expect.stringContaining('DELETE FROM workout_drafts'),
      expect.stringContaining('DELETE FROM body_measurements'),
      expect.stringContaining('UPDATE profiles SET tracking_start_date'),
      expect.stringContaining('DELETE FROM weekly_goal_history'),
      expect.stringContaining('INSERT INTO weekly_goal_history'),
    ]);
  });
});
