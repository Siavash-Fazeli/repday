import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { SQLiteDatabase } from 'expo-sqlite';

import { createRepositories } from '@/database/repositories';
import { createTrainingRepository } from '@/database/trainingRepository';
import { createVacationRepository } from '@/database/vacationRepository';
import { BACKUP_VERSION, RepDayBackup, validateBackup } from './backup';

const SELECTED_PROFILE_KEY = 'selected_profile_id';

export async function buildBackup(db: SQLiteDatabase): Promise<RepDayBackup> {
  const repositories = createRepositories(db);
  const training = createTrainingRepository(db);
  const [exercises, programs, sessions, favorites, weeklyPlan] = await Promise.all([training.exercises(), training.programs(), training.sessions(), training.favorites(), training.weeklyPlan()]);
  const [profiles, workouts, measurements, weeklyGoals, selectedProfileId, vacations] = await Promise.all([
    repositories.profiles.list(),
    repositories.workouts.listAll(),
    repositories.measurements.listAll(),
    repositories.weeklyGoals.listAll(),
    repositories.settings.get(SELECTED_PROFILE_KEY),
    createVacationRepository(db).listAll(),
  ]);
  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    profiles,
    workouts,
    measurements,
    weeklyGoals,
    exercises,
    programs,
    sessions,
    favorites,
    weeklyPlan,
    vacations,
    settings: { selectedProfileId },
  };
}

export async function exportBackup(db: SQLiteDatabase): Promise<void> {
  const backup = await buildBackup(db);
  if (!FileSystem.cacheDirectory) throw new Error('Temporary file storage is unavailable.');
  const stamp = new Date().toISOString().slice(0, 10);
  const uri = `${FileSystem.cacheDirectory}repday-backup-${stamp}.json`;
  await FileSystem.writeAsStringAsync(uri, JSON.stringify(backup, null, 2));
  if (!(await Sharing.isAvailableAsync())) throw new Error('File sharing is unavailable on this device.');
  await Sharing.shareAsync(uri, { mimeType: 'application/json', dialogTitle: 'Export RepDay data' });
}

export async function pickBackup(): Promise<RepDayBackup | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) throw new Error('No backup file was selected.');
  const contents = await FileSystem.readAsStringAsync(asset.uri);
  let parsed: unknown;
  try {
    parsed = JSON.parse(contents) as unknown;
  } catch {
    throw new Error('The selected file is not valid JSON.');
  }
  return validateBackup(parsed);
}

export async function restoreBackup(db: SQLiteDatabase, backup: RepDayBackup): Promise<void> {
  const normalized = validateBackup(backup);
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM profiles');
    // Restoring profile data should not reset device-level choices such as
    // the app language and workout reminder preference.
    await db.runAsync('DELETE FROM application_settings WHERE key = ?', SELECTED_PROFILE_KEY);

    for (const profile of normalized.profiles) {
      await db.runAsync(
        `INSERT INTO profiles
         (id, name, sex, height_cm, weekly_goal, tracking_start_date, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        profile.id, profile.name, profile.sex, profile.heightCm, profile.weeklyGoal,
        profile.trackingStartDate, profile.createdAt, profile.updatedAt,
      );
    }
    for (const entry of normalized.workouts) {
      await db.runAsync(
        `INSERT INTO workout_entries (id, profile_id, date, type, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        entry.id, entry.profileId, entry.date, entry.type, entry.createdAt, entry.updatedAt,
      );
    }
    for (const range of normalized.vacations) {
      await db.runAsync(
        'INSERT INTO profile_vacations (id, profile_id, start_date, end_date) VALUES (?, ?, ?, ?)',
        range.id, range.profileId, range.startDate, range.endDate,
      );
    }
    for (const measurement of normalized.measurements) {
      await db.runAsync(
        `INSERT INTO body_measurements
         (id, profile_id, date, weight_kg, waist_cm, neck_cm, hips_cm,
          estimated_body_fat_percentage, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        measurement.id, measurement.profileId, measurement.date, measurement.weightKg,
        measurement.waistCm, measurement.neckCm, measurement.hipsCm,
        measurement.estimatedBodyFatPercentage, measurement.createdAt, measurement.updatedAt,
      );
    }
    for (const change of normalized.weeklyGoals) {
      await db.runAsync(
        `INSERT INTO weekly_goal_history (profile_id, effective_from, weekly_goal)
         VALUES (?, ?, ?)`,
        change.profileId, change.effectiveFrom, change.weeklyGoal,
      );
    }
    for (const exercise of normalized.exercises) {
      await db.runAsync('INSERT INTO training_exercises (id, profile_id, name, kind, instructions, muscle_group, equipment) VALUES (?, ?, ?, ?, ?, ?, ?)', exercise.id, exercise.profileId, exercise.name, exercise.kind, exercise.instructions ?? '', exercise.muscleGroup ?? null, JSON.stringify(exercise.equipment ?? []));
    }
    for (const program of normalized.programs) {
      await db.runAsync('INSERT INTO training_programs (id, profile_id, name, items) VALUES (?, ?, ?, ?)', program.id, program.profileId, program.name, JSON.stringify(program.items));
    }
    for (const day of normalized.weeklyPlan) {
      await db.runAsync('INSERT INTO training_weekly_plan (profile_id, weekday, program_id) VALUES (?, ?, ?)', day.profileId, day.weekday, day.programId);
    }
    for (const session of normalized.sessions) {
      await db.runAsync('INSERT INTO training_sessions (workout_id, name, notes, items) VALUES (?, ?, ?, ?)', session.workoutId, session.name, session.notes, JSON.stringify(session.items));
    }
    for (const favorite of normalized.favorites) {
      await db.runAsync('INSERT INTO training_favorites (profile_id, exercise_id) VALUES (?, ?)', favorite.profileId, favorite.exerciseId);
    }
    if (normalized.settings.selectedProfileId) {
      await db.runAsync(
        'INSERT INTO application_settings (key, value) VALUES (?, ?)',
        SELECTED_PROFILE_KEY,
        normalized.settings.selectedProfileId,
      );
    }
  });
}
