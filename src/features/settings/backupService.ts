import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { SQLiteDatabase } from 'expo-sqlite';

import { createRepositories } from '@/database/repositories';
import { BACKUP_VERSION, RepDayBackup, validateBackup } from './backup';

const SELECTED_PROFILE_KEY = 'selected_profile_id';

export async function buildBackup(db: SQLiteDatabase): Promise<RepDayBackup> {
  const repositories = createRepositories(db);
  const [profiles, workouts, measurements, selectedProfileId] = await Promise.all([
    repositories.profiles.list(),
    repositories.workouts.listAll(),
    repositories.measurements.listAll(),
    repositories.settings.get(SELECTED_PROFILE_KEY),
  ]);
  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    profiles,
    workouts,
    measurements,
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
  validateBackup(backup);
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM profiles');
    await db.runAsync('DELETE FROM application_settings');

    for (const profile of backup.profiles) {
      await db.runAsync(
        `INSERT INTO profiles (id, name, sex, height_cm, weekly_goal, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        profile.id, profile.name, profile.sex, profile.heightCm, profile.weeklyGoal,
        profile.createdAt, profile.updatedAt,
      );
    }
    for (const entry of backup.workouts) {
      await db.runAsync(
        `INSERT INTO workout_entries (id, profile_id, date, type, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        entry.id, entry.profileId, entry.date, entry.type, entry.createdAt, entry.updatedAt,
      );
    }
    for (const measurement of backup.measurements) {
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
    if (backup.settings.selectedProfileId) {
      await db.runAsync(
        'INSERT INTO application_settings (key, value) VALUES (?, ?)',
        SELECTED_PROFILE_KEY,
        backup.settings.selectedProfileId,
      );
    }
  });
}
