import { SQLiteDatabase } from 'expo-sqlite';

const DATABASE_VERSION = 7;

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  const current = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = current?.user_version ?? 0;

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
    version = 1;
  }

  if (version < 2) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        ALTER TABLE profiles ADD COLUMN tracking_start_date TEXT;

        UPDATE profiles
        SET tracking_start_date = MIN(
          date(created_at, 'localtime'),
          COALESCE(
            (SELECT MIN(workout_entries.date)
             FROM workout_entries
             WHERE workout_entries.profile_id = profiles.id),
            date(created_at, 'localtime')
          )
        );

        CREATE TABLE weekly_goal_history (
          profile_id TEXT NOT NULL,
          effective_from TEXT NOT NULL,
          weekly_goal INTEGER NOT NULL CHECK (weekly_goal BETWEEN 1 AND 7),
          PRIMARY KEY (profile_id, effective_from),
          FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
        );

        CREATE INDEX idx_weekly_goal_history_profile_date
          ON weekly_goal_history(profile_id, effective_from);

        INSERT INTO weekly_goal_history (profile_id, effective_from, weekly_goal)
        SELECT id, tracking_start_date, weekly_goal FROM profiles;

        PRAGMA user_version = 2;
      `);
    });
  }

  if (version < 3) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE training_exercises (
          id TEXT PRIMARY KEY NOT NULL,
          profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          instructions TEXT NOT NULL DEFAULT '',
          kind TEXT NOT NULL CHECK (kind IN ('STRENGTH', 'CARDIO'))
        );
        CREATE INDEX idx_training_exercises_profile ON training_exercises(profile_id);
        CREATE TABLE training_programs (
          id TEXT PRIMARY KEY NOT NULL,
          profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          items TEXT NOT NULL
        );
        CREATE INDEX idx_training_programs_profile ON training_programs(profile_id);
        CREATE TABLE training_sessions (
          workout_id TEXT PRIMARY KEY NOT NULL REFERENCES workout_entries(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          notes TEXT NOT NULL,
          items TEXT NOT NULL
        );
        PRAGMA user_version = 3;
      `);
    });
  }

  if (version < 4) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE workout_drafts (
          profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
          date TEXT NOT NULL,
          content TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          PRIMARY KEY (profile_id, date)
        );
        PRAGMA user_version = 4;
      `);
    });
  }

  if (version < 5) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        ALTER TABLE training_exercises ADD COLUMN muscle_group TEXT;
        ALTER TABLE training_exercises ADD COLUMN equipment TEXT NOT NULL DEFAULT '[]';
        CREATE TABLE training_favorites (
          profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
          exercise_id TEXT NOT NULL,
          PRIMARY KEY (profile_id, exercise_id)
        );
        PRAGMA user_version = 5;
      `);
    });
  }

  if (version < 6) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE training_weekly_plan (
          profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
          weekday INTEGER NOT NULL CHECK (weekday BETWEEN 0 AND 6 AND weekday = CAST(weekday AS INTEGER)),
          program_id TEXT REFERENCES training_programs(id) ON DELETE CASCADE,
          PRIMARY KEY (profile_id, weekday)
        );
        CREATE INDEX idx_weekly_plan_program ON training_weekly_plan(program_id);
        PRAGMA user_version = 6;
      `);
    });
  }

  if (version < 7) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE profile_vacations (
          id TEXT PRIMARY KEY NOT NULL,
          profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
          start_date TEXT NOT NULL,
          end_date TEXT NOT NULL CHECK (end_date >= start_date)
        );
        CREATE INDEX idx_profile_vacations_dates ON profile_vacations(profile_id, start_date);
        PRAGMA user_version = 7;
      `);
    });
  }
}
