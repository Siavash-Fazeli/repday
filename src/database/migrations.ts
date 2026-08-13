import { SQLiteDatabase } from 'expo-sqlite';

const DATABASE_VERSION = 1;

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  const current = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = current?.user_version ?? 0;

  if (version > DATABASE_VERSION) {
    throw new Error('This database was created by a newer version of RepDay.');
  }

  if (version < 1) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS profiles (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          sex TEXT NOT NULL CHECK (sex IN ('MALE', 'FEMALE')),
          height_cm REAL NOT NULL CHECK (height_cm BETWEEN 100 AND 250),
          weekly_goal INTEGER NOT NULL CHECK (weekly_goal BETWEEN 1 AND 7),
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS workout_entries (
          id TEXT PRIMARY KEY NOT NULL,
          profile_id TEXT NOT NULL,
          date TEXT NOT NULL,
          type TEXT NOT NULL CHECK (type IN ('STRENGTH', 'CARDIO', 'STRENGTH_CARDIO')),
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
          UNIQUE (profile_id, date)
        );

        CREATE INDEX IF NOT EXISTS idx_workouts_profile_date
          ON workout_entries(profile_id, date);

        CREATE TABLE IF NOT EXISTS body_measurements (
          id TEXT PRIMARY KEY NOT NULL,
          profile_id TEXT NOT NULL,
          date TEXT NOT NULL,
          weight_kg REAL,
          waist_cm REAL NOT NULL,
          neck_cm REAL NOT NULL,
          hips_cm REAL,
          estimated_body_fat_percentage REAL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_measurements_profile_date
          ON body_measurements(profile_id, date DESC);

        CREATE TABLE IF NOT EXISTS application_settings (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );

        PRAGMA user_version = 1;
      `);
    });
  }
}
