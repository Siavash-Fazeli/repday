import { Alert, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { exportBackup, pickBackup, restoreBackup } from '@/features/settings/backupService';

export default function BackupScreen() {
  const db = useSQLiteContext();
  const { reloadProfiles } = useProfiles();

  const showError = (error: unknown) => {
    Alert.alert('Could not complete the action', error instanceof Error ? error.message : 'An unexpected error occurred.');
  };

  const importData = async () => {
    try {
      const backup = await pickBackup();
      if (!backup) return;
      Alert.alert(
        'Restore this backup?',
        `This will replace all current RepDay data with ${backup.profiles.length} profile${backup.profiles.length === 1 ? '' : 's'}, ${backup.workouts.length} workout days, and ${backup.measurements.length} measurements.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Restore',
            style: 'destructive',
            onPress: () => void (async () => {
              try {
                await restoreBackup(db, backup);
                await reloadProfiles();
                Alert.alert('Restore complete', 'Your RepDay data was restored successfully.', [
                  { text: 'Done', onPress: () => router.replace('/') },
                ]);
              } catch (error) {
                showError(error);
              }
            })(),
          },
        ],
      );
    } catch (error) {
      showError(error);
    }
  };

  return (
    <Screen contentContainerStyle={styles.content}>
      <Surface style={styles.card}>
        <AppText variant="title">Export Data</AppText>
        <AppText muted>Creates a versioned JSON file containing every local profile, workout day, measurement, and app setting.</AppText>
        <AppButton label="Export Data" icon="share-outline" onPress={() => void exportBackup(db).catch(showError)} />
      </Surface>
      <Surface style={styles.card}>
        <AppText variant="title">Import Data</AppText>
        <AppText muted>A restore replaces all current data. The backup is validated first, and the database update is transactional.</AppText>
        <AppButton label="Choose Backup File" icon="folder-open-outline" variant="secondary" onPress={() => void importData()} />
      </Surface>
      <View style={styles.note}>
        <AppText variant="caption" muted>RepDay never uploads backups. Use the system share sheet to save exports to Files, iCloud Drive, Google Drive, or another location you trust.</AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ content: { gap: 16 }, card: { gap: 14 }, note: { padding: 8 } });
