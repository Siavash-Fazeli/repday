import { SQLiteDatabase } from 'expo-sqlite';

import {
  BodyMeasurement,
  BodyMeasurementInput,
  Profile,
  ProfileInput,
  Sex,
  WeeklyGoalChange,
  WorkoutEntry,
  WorkoutType,
} from '@/types/domain';
import { createId } from '@/utils/id';
import { todayKey } from '@/utils/date';
import { MAX_PROFILES } from '@/features/profiles/profileValidation';
import { TrainingItem, trainingType } from '@/features/training/model';
import { VacationEntryError } from '@/features/vacations/vacations';
import { VACATION_ON_DATE } from './vacationRepository';

export async function upsertWorkoutEntry(db: SQLiteDatabase, profileId: string, date: string, type: WorkoutType, now: string): Promise<void> {
  const result = await db.runAsync(
    `INSERT INTO workout_entries (id, profile_id, date, type, created_at, updated_at)
     SELECT ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (${VACATION_ON_DATE})
     ON CONFLICT(profile_id, date) DO UPDATE SET type = excluded.type, updated_at = excluded.updated_at`,
    createId('workout'), profileId, date, type, now, now, profileId, date,
  );
  if (!result.changes) throw new VacationEntryError();
}

interface ProfileRow {
  id: string;
  name: string;
  sex: Sex;
  height_cm: number;
  weekly_goal: number;
  tracking_start_date: string;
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
  has_details?: number;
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

interface WeeklyGoalRow {
  profile_id: string;
  effective_from: string;
  weekly_goal: number;
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    name: row.name,
    sex: row.sex,
    heightCm: row.height_cm,
    weeklyGoal: row.weekly_goal,
    trackingStartDate: row.tracking_start_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapWeeklyGoal(row: WeeklyGoalRow): WeeklyGoalChange {
  return {
    profileId: row.profile_id,
    effectiveFrom: row.effective_from,
    weeklyGoal: row.weekly_goal,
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
    hasDetails: Boolean(row.has_details),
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

async function resetWorkoutTracking(
  db: SQLiteDatabase,
  profileId: string,
  includeMeasurements: boolean,
): Promise<void> {
  const trackingStartDate = todayKey();
  const updatedAt = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM workout_entries WHERE profile_id = ?', profileId);
    await db.runAsync('DELETE FROM workout_drafts WHERE profile_id = ?', profileId);
    if (includeMeasurements) {
      await db.runAsync('DELETE FROM body_measurements WHERE profile_id = ?', profileId);
    }
    await db.runAsync(
      'UPDATE profiles SET tracking_start_date = ?, updated_at = ? WHERE id = ?',
      trackingStartDate,
      updatedAt,
      profileId,
    );
    await db.runAsync('DELETE FROM weekly_goal_history WHERE profile_id = ?', profileId);
    await db.runAsync(
      `INSERT INTO weekly_goal_history (profile_id, effective_from, weekly_goal)
       SELECT id, ?, weekly_goal FROM profiles WHERE id = ?`,
      trackingStartDate,
      profileId,
    );
  });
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
        const now = new Date().toISOString();
        const trackingStartDate = todayKey();
        const profile: Profile = {
          id: createId('profile'),
          ...input,
          name: input.name.trim(),
          trackingStartDate,
          createdAt: now,
          updatedAt: now,
        };
        await db.withTransactionAsync(async () => {
          const countRow = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM profiles');
          if ((countRow?.count ?? 0) >= MAX_PROFILES) throw new Error('RepDay supports up to five profiles.');
          await db.runAsync(
            `INSERT INTO profiles
             (id, name, sex, height_cm, weekly_goal, tracking_start_date, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            profile.id,
            profile.name,
            profile.sex,
            profile.heightCm,
            profile.weeklyGoal,
            profile.trackingStartDate,
            profile.createdAt,
            profile.updatedAt,
          );
          await db.runAsync(
            `INSERT INTO weekly_goal_history (profile_id, effective_from, weekly_goal)
             VALUES (?, ?, ?)`,
            profile.id,
            profile.trackingStartDate,
            profile.weeklyGoal,
          );
        });
        return profile;
      },
      async update(id: string, input: ProfileInput): Promise<Profile> {
        const existing = await this.get(id);
        if (!existing) throw new Error('Profile not found.');
        const updatedAt = new Date().toISOString();
        await db.withTransactionAsync(async () => {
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
          if (input.weeklyGoal !== existing.weeklyGoal) {
            await db.runAsync(
              `INSERT INTO weekly_goal_history (profile_id, effective_from, weekly_goal)
               VALUES (?, ?, ?)
               ON CONFLICT(profile_id, effective_from)
               DO UPDATE SET weekly_goal = excluded.weekly_goal`,
              id,
              todayKey(),
              input.weeklyGoal,
            );
          }
        });
        const profile = await this.get(id);
        if (!profile) throw new Error('Profile not found.');
        return profile;
      },
      async remove(id: string): Promise<void> {
        await db.runAsync('DELETE FROM profiles WHERE id = ?', id);
      },
    },
    workouts: {
      async listForProfile(profileId: string): Promise<WorkoutEntry[]> {
        const rows = await db.getAllAsync<WorkoutRow>(
          'SELECT * FROM workout_entries WHERE profile_id = ? ORDER BY date',
          profileId,
        );
        return rows.map(mapWorkout);
      },
      async listRange(profileId: string, start: string, end: string): Promise<WorkoutEntry[]> {
        const rows = await db.getAllAsync<WorkoutRow>(
          `SELECT *, EXISTS(SELECT 1 FROM training_sessions s WHERE s.workout_id = workout_entries.id) AS has_details FROM workout_entries
           WHERE profile_id = ? AND date BETWEEN ? AND ? ORDER BY date`,
          profileId,
          start,
          end,
        );
        return rows.map(mapWorkout);
      },
      async upsert(profileId: string, date: string, type: WorkoutType): Promise<void> {
        const now = new Date().toISOString();
        await db.withTransactionAsync(async () => {
          const details = await db.getFirstAsync<{ items: string }>(
            'SELECT s.items FROM training_sessions s JOIN workout_entries w ON w.id = s.workout_id WHERE w.profile_id = ? AND w.date = ?', profileId, date);
          if (details && trainingType(JSON.parse(details.items) as TrainingItem[]) !== type) {
            throw new Error('Edit the detailed workout to change its category.');
          }
          await upsertWorkoutEntry(db, profileId, date, type, now);
          await db.runAsync(
            `UPDATE profiles
             SET tracking_start_date = ?
             WHERE id = ? AND (tracking_start_date IS NULL OR ? < tracking_start_date)`,
            date,
            profileId,
            date,
          );
        });
      },
      async removeForDate(profileId: string, date: string): Promise<void> {
        await db.withTransactionAsync(async () => {
          await db.runAsync('DELETE FROM workout_entries WHERE profile_id = ? AND date = ?', profileId, date);
          await db.runAsync('DELETE FROM workout_drafts WHERE profile_id = ? AND date = ?', profileId, date);
        });
      },
      async reset(profileId: string): Promise<void> {
        await resetWorkoutTracking(db, profileId, false);
      },
      async listAll(): Promise<WorkoutEntry[]> {
        return (await db.getAllAsync<WorkoutRow>('SELECT * FROM workout_entries ORDER BY date')).map(mapWorkout);
      },
    },
    weeklyGoals: {
      async list(profileId: string): Promise<WeeklyGoalChange[]> {
        const rows = await db.getAllAsync<WeeklyGoalRow>(
          `SELECT * FROM weekly_goal_history
           WHERE profile_id = ? ORDER BY effective_from`,
          profileId,
        );
        return rows.map(mapWeeklyGoal);
      },
      async listAll(): Promise<WeeklyGoalChange[]> {
        const rows = await db.getAllAsync<WeeklyGoalRow>(
          'SELECT * FROM weekly_goal_history ORDER BY profile_id, effective_from',
        );
        return rows.map(mapWeeklyGoal);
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
        const result = await db.runAsync(
          `INSERT INTO body_measurements
           (id, profile_id, date, weight_kg, waist_cm, neck_cm, hips_cm,
            estimated_body_fat_percentage, created_at, updated_at)
           SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (${VACATION_ON_DATE})`,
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
          profileId,
          input.date,
        );
        if (!result.changes) throw new VacationEntryError();
        return measurement;
      },
      async update(id: string, input: BodyMeasurementInput): Promise<void> {
        const result = await db.runAsync(
          `UPDATE body_measurements SET date = ?, weight_kg = ?, waist_cm = ?, neck_cm = ?,
           hips_cm = ?, estimated_body_fat_percentage = ?, updated_at = ? WHERE id = ?
           AND NOT EXISTS (SELECT 1 FROM profile_vacations
             WHERE profile_id = body_measurements.profile_id AND ? BETWEEN start_date AND end_date)`,
          input.date,
          input.weightKg,
          input.waistCm,
          input.neckCm,
          input.hipsCm,
          input.estimatedBodyFatPercentage,
          new Date().toISOString(),
          id,
          input.date,
        );
        if (!result.changes && await this.get(id)) throw new VacationEntryError();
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
      await resetWorkoutTracking(db, profileId, true);
    },
  };
}

export type Repositories = ReturnType<typeof createRepositories>;
