import { Alert, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { useReminders } from '@/features/reminders/ReminderContext';
import { exportBackup, pickBackup, restoreBackup } from '@/features/settings/backupService';
import { useI18n } from '@/i18n/I18nContext';

export default function BackupScreen() {
  const db = useSQLiteContext();
  const { reloadProfiles } = useProfiles();
  const { refresh: refreshReminders } = useReminders();
  const { t } = useI18n();

  const showError = (error: unknown) => {
    Alert.alert(t('error'), error instanceof Error ? error.message : t('tryAgain'));
  };

  const importData = async () => {
    try {
      const backup = await pickBackup();
      if (!backup) return;
      Alert.alert(
        t('restore'),
        t('irreversible'),
        [
          { text: t('cancel'), style: 'cancel' },
          {
            text: t('restore'),
            style: 'destructive',
            onPress: () => void (async () => {
              try {
                await restoreBackup(db, backup);
                await reloadProfiles();
                void refreshReminders();
                Alert.alert(t('restoreComplete'), '', [
                  { text: t('done'), onPress: () => router.replace('/') },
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
        <AppText variant="title">{t('exportData')}</AppText>
        <AppText muted>{t('privateCopy')}</AppText>
        <AppText muted>{t('trainingDataCopy')}</AppText>
        <AppText muted>{t('vacationBackupCopy')}</AppText>
        <AppText muted>{t('draftBackupHelp')}</AppText>
        <AppButton label={t('exportData')} icon="share-outline" onPress={() => void exportBackup(db).catch(showError)} />
      </Surface>
      <Surface style={styles.card}>
        <AppText variant="title">{t('importData')}</AppText>
        <AppText muted>{t('irreversible')}</AppText>
        <AppButton label={t('chooseBackup')} icon="folder-open-outline" variant="secondary" onPress={() => void importData()} />
      </Surface>
      <View style={styles.note}>
        <AppText variant="caption" muted>{t('privateCopy')}</AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ content: { gap: 16 }, card: { gap: 14 }, note: { padding: 8 } });
