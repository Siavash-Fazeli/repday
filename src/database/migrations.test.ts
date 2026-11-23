import type { SQLiteDatabase } from 'expo-sqlite';
import { describe, expect, it, vi } from 'vitest';

import { migrateDatabase } from './migrations';

function fakeDatabase(version: number) {
  const execAsync = vi.fn(async (..._args: unknown[]) => undefined);
  const getFirstAsync = vi.fn(async () => ({ user_version: version }));
  const withTransactionAsync = vi.fn(async (callback: () => Promise<void>) => callback());
  const db = { execAsync, getFirstAsync, withTransactionAsync } as unknown as SQLiteDatabase;
  return { db, execAsync, withTransactionAsync };
}

describe('database migrations', () => {
  it('upgrades an existing v1 database with local tracking dates and goal history', async () => {
    const fake = fakeDatabase(1);

    await migrateDatabase(fake.db);

    expect(fake.withTransactionAsync).toHaveBeenCalledTimes(5);
    const migrationSql = String(fake.execAsync.mock.calls[1]?.[0]);
    expect(migrationSql).toContain('ALTER TABLE profiles ADD COLUMN tracking_start_date');
    expect(migrationSql).toContain("date(created_at, 'localtime')");
    expect(migrationSql).toContain('CREATE TABLE weekly_goal_history');
    expect(migrationSql).toContain('INSERT INTO weekly_goal_history');
    expect(migrationSql).toContain('PRAGMA user_version = 2');
  });

  it('runs all schema steps for a fresh database', async () => {
    const fake = fakeDatabase(0);

    await migrateDatabase(fake.db);

    expect(fake.withTransactionAsync).toHaveBeenCalledTimes(6);
    expect(String(fake.execAsync.mock.calls[1]?.[0])).toContain('CREATE TABLE IF NOT EXISTS profiles');
    expect(String(fake.execAsync.mock.calls[2]?.[0])).toContain('weekly_goal_history');
  });

  it('refuses databases created by a newer app version', async () => {
    const fake = fakeDatabase(7);

    await expect(migrateDatabase(fake.db)).rejects.toThrow('newer version');
    expect(fake.withTransactionAsync).not.toHaveBeenCalled();
  });
});
