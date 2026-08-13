import { SQLiteDatabase } from 'expo-sqlite';

import {
  BodyMeasurement,
  BodyMeasurementInput,
  Profile,
  ProfileInput,
  Sex,
  WorkoutEntry,
  WorkoutType,
} from '@/types/domain';
import { createId } from '@/utils/id';
import { MAX_PROFILES } from '@/features/profiles/profileValidation';

interface ProfileRow {
  id: string;
  name: string;
  sex: Sex;
  height_cm: number;
  weekly_goal: number;
  created_at: string;
  updated_at: string;
}

interface WorkoutRow {
  id: string;
  profile_id: string;
  date: string;
  type: WorkoutType;
  created_at: string;
  updated_at: string;
}

interface MeasurementRow {
  id: string;
  profile_id: string;
  date: string;
  weight_kg: number | null;
  waist_cm: number;
  neck_cm: number;
  hips_cm: number | null;
  estimated_body_fat_percentage: number | null;
  created_at: string;
  updated_at: string;
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    name: row.name,
    sex: row.sex,
    heightCm: row.height_cm,
    weeklyGoal: row.weekly_goal,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapWorkout(row: WorkoutRow): WorkoutEntry {
  return {
    id: row.id,
    profileId: row.profile_id,
    date: row.date,
    type: row.type,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMeasurement(row: MeasurementRow): BodyMeasurement {
  return {
    id: row.id,
    profileId: row.profile_id,
    date: row.date,
    weightKg: row.weight_kg,
    waistCm: row.waist_cm,
    neckCm: row.neck_cm,
    hipsCm: row.hips_cm,
    estimatedBodyFatPercentage: row.estimated_body_fat_percentage,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createRepositories(db: SQLiteDatabase) {
  return {
    profiles: {
      async list(): Promise<Profile[]> {
        const rows = await db.getAllAsync<ProfileRow>('SELECT * FROM profiles ORDER BY created_at');
        return rows.map(mapProfile);
      },
      async get(id: string): Promise<Profile | null> {
        const row = await db.getFirstAsync<ProfileRow>('SELECT * FROM profiles WHERE id = ?', id);
        return row ? mapProfile(row) : null;
      },
      async create(input: ProfileInput): Promise<Profile> {
        const countRow = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM profiles');
        if ((countRow?.count ?? 0) >= MAX_PROFILES) throw new Error('RepDay supports up to five profiles.');
        const now = new Date().toISOString();
        const profile: Profile = {
          id: createId('profile'),
          ...input,
          name: input.name.trim(),
          createdAt: now,
          updatedAt: now,
        };
        await db.runAsync(
          `INSERT INTO profiles (id, name, sex, height_cm, weekly_goal, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          profile.id,
          profile.name,
          profile.sex,
          profile.heightCm,
          profile.weeklyGoal,
          profile.createdAt,
          profile.updatedAt,
        );
        return profile;
      },
      async update(id: string, input: ProfileInput): Promise<Profile> {
        const updatedAt = new Date().toISOString();
        await db.runAsync(
          `UPDATE profiles SET name = ?, sex = ?, height_cm = ?, weekly_goal = ?, updated_at = ?
           WHERE id = ?`,
          input.name.trim(),
          input.sex,
          input.heightCm,
          input.weeklyGoal,
          updatedAt,
          id,
        );
        const profile = await this.get(id);
        if (!profile) throw new Error('Profile not found.');
        return profile;
      },
      async remove(id: string): Promise<void> {
        await db.runAsync('DELETE FROM profiles WHERE id = ?', id);
      },
    },
    workouts: {
      async listRange(profileId: string, start: string, end: string): Promise<WorkoutEntry[]> {
        const rows = await db.getAllAsync<WorkoutRow>(
          `SELECT * FROM workout_entries
           WHERE profile_id = ? AND date BETWEEN ? AND ? ORDER BY date`,
          profileId,
          start,
          end,
        );
        return rows.map(mapWorkout);
      },
      async upsert(profileId: string, date: string, type: WorkoutType): Promise<void> {
        const now = new Date().toISOString();
        await db.runAsync(
          `INSERT INTO workout_entries (id, profile_id, date, type, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(profile_id, date) DO UPDATE SET type = excluded.type, updated_at = excluded.updated_at`,
          createId('workout'),
          profileId,
          date,
          type,
          now,
          now,
        );
      },
      async removeForDate(profileId: string, date: string): Promise<void> {
        await db.runAsync('DELETE FROM workout_entries WHERE profile_id = ? AND date = ?', profileId, date);
      },
      async reset(profileId: string): Promise<void> {
        await db.runAsync('DELETE FROM workout_entries WHERE profile_id = ?', profileId);
      },
      async listAll(): Promise<WorkoutEntry[]> {
        return (await db.getAllAsync<WorkoutRow>('SELECT * FROM workout_entries ORDER BY date')).map(mapWorkout);
      },
    },
    measurements: {
      async list(profileId: string): Promise<BodyMeasurement[]> {
        const rows = await db.getAllAsync<MeasurementRow>(
          'SELECT * FROM body_measurements WHERE profile_id = ? ORDER BY date DESC, created_at DESC',
          profileId,
        );
        return rows.map(mapMeasurement);
      },
      async get(id: string): Promise<BodyMeasurement | null> {
        const row = await db.getFirstAsync<MeasurementRow>('SELECT * FROM body_measurements WHERE id = ?', id);
        return row ? mapMeasurement(row) : null;
      },
      async create(profileId: string, input: BodyMeasurementInput): Promise<BodyMeasurement> {
        const now = new Date().toISOString();
        const measurement: BodyMeasurement = {
          id: createId('measurement'),
          profileId,
          ...input,
          createdAt: now,
          updatedAt: now,
        };
        await db.runAsync(
          `INSERT INTO body_measurements
           (id, profile_id, date, weight_kg, waist_cm, neck_cm, hips_cm,
            estimated_body_fat_percentage, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          measurement.id,
          measurement.profileId,
          measurement.date,
          measurement.weightKg,
          measurement.waistCm,
          measurement.neckCm,
          measurement.hipsCm,
          measurement.estimatedBodyFatPercentage,
          measurement.createdAt,
          measurement.updatedAt,
        );
        return measurement;
      },
      async update(id: string, input: BodyMeasurementInput): Promise<void> {
        await db.runAsync(
          `UPDATE body_measurements SET date = ?, weight_kg = ?, waist_cm = ?, neck_cm = ?,
           hips_cm = ?, estimated_body_fat_percentage = ?, updated_at = ? WHERE id = ?`,
          input.date,
          input.weightKg,
          input.waistCm,
          input.neckCm,
          input.hipsCm,
          input.estimatedBodyFatPercentage,
          new Date().toISOString(),
          id,
        );
      },
      async remove(id: string): Promise<void> {
        await db.runAsync('DELETE FROM body_measurements WHERE id = ?', id);
      },
      async reset(profileId: string): Promise<void> {
        await db.runAsync('DELETE FROM body_measurements WHERE profile_id = ?', profileId);
      },
      async listAll(): Promise<BodyMeasurement[]> {
        return (await db.getAllAsync<MeasurementRow>('SELECT * FROM body_measurements ORDER BY date')).map(mapMeasurement);
      },
    },
    settings: {
      async get(key: string): Promise<string | null> {
        const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM application_settings WHERE key = ?', key);
        return row?.value ?? null;
      },
      async set(key: string, value: string): Promise<void> {
        await db.runAsync(
          `INSERT INTO application_settings (key, value) VALUES (?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          key,
          value,
        );
      },
      async remove(key: string): Promise<void> {
        await db.runAsync('DELETE FROM application_settings WHERE key = ?', key);
      },
    },
    async resetAllForProfile(profileId: string): Promise<void> {
      await db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM workout_entries WHERE profile_id = ?', profileId);
        await db.runAsync('DELETE FROM body_measurements WHERE profile_id = ?', profileId);
      });
    },
  };
}

export type Repositories = ReturnType<typeof createRepositories>;
