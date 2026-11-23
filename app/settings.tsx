import Constants from 'expo-constants';
import { Alert, Linking, StyleSheet, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { SettingsRow } from '@/components/SettingsRow';
import { Surface } from '@/components/Surface';
import { SUPPORT_URL } from '@/constants/legalLinks';
import { createRepositories } from '@/database/repositories';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { useReminders } from '@/features/reminders/ReminderContext';
import { MAX_PROFILES } from '@/features/profiles/profileValidation';
import { useI18n } from '@/i18n/I18nContext';
import { languageInfo } from '@/i18n/translations';
import { useAppTheme } from '@/theme/theme';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={styles.section}><AppText variant="label" muted style={styles.sectionTitle}>{title}</AppText><Surface style={styles.card}>{children}</Surface></View>;
}

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const repositories = createRepositories(db);
  const { profiles, selectedProfile, reloadProfiles } = useProfiles();
  const { enabled: remindersEnabled, ready: remindersReady, setEnabled: setRemindersEnabled, refresh: refreshReminders } = useReminders();
  const { language, preference, t } = useI18n();
  const { colors } = useAppTheme();

  const toggleReminders = async () => {
    try {
      const allowed = await setRemindersEnabled(!remindersEnabled);
      if (!allowed) {
        Alert.alert(t('notificationPermissionDenied'), t('notificationPermissionHelp'), [
          { text: t('cancel'), style: 'cancel' },
          { text: t('openSettings'), onPress: () => void Linking.openSettings() },
        ]);
      }
    } catch {
      Alert.alert(t('error'), t('tryAgain'));
    }
  };

  const openSupport = () => {
    void Linking.openURL(SUPPORT_URL).catch(() => {
      Alert.alert(t('error'), t('tryAgain'));
    });
  };

  const confirmReset = (kind: 'workouts' | 'body' | 'all') => {
    if (!selectedProfile) return;
    Alert.alert(t('confirmReset'), `${t('irreversible')}${kind === 'body' ? '' : `\n\n${t('trainingResetCopy')}`}`, [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('reset'), style: 'destructive', onPress: () => void (async () => {
          try {
            if (kind === 'workouts') {
              await repositories.workouts.reset(selectedProfile.id);
              await reloadProfiles();
              void refreshReminders();
            } else if (kind === 'body') {
              await repositories.measurements.reset(selectedProfile.id);
            } else {
              await repositories.resetAllForProfile(selectedProfile.id);
              await reloadProfiles();
              void refreshReminders();
            }
          } catch (error) {
            Alert.alert(t('error'), error instanceof Error ? error.message : t('tryAgain'));
          }
        })(),
      },
    ]);
  };

  return (
    <Screen contentContainerStyle={styles.content}>
      <Section title={t('profile')}>
        <SettingsRow icon="swap-horizontal-outline" label={t('switchProfile')} detail={`${selectedProfile?.name ?? t('none')} · ${profiles.length} / ${MAX_PROFILES} ${t('profiles')}`} onPress={() => router.push('/profiles')} />
        <SettingsRow icon="create-outline" label={t('editProfile')} onPress={() => router.push('/profile-form?mode=edit')} />
        <SettingsRow icon="person-add-outline" label={t('createProfile')} detail={profiles.length >= MAX_PROFILES ? t('profileLimit') : undefined} disabled={profiles.length >= MAX_PROFILES} onPress={() => router.push('/profile-form?mode=create')} />
      </Section>

      <Section title={t('data')}>
        <SettingsRow icon="calendar-clear-outline" label={t('resetWorkout')} danger onPress={() => confirmReset('workouts')} />
        <SettingsRow icon="body-outline" label={t('resetBody')} danger onPress={() => confirmReset('body')} />
        <SettingsRow icon="refresh-circle-outline" label={t('resetAll')} detail={t('keepsProfile')} danger onPress={() => confirmReset('all')} />
        <SettingsRow icon="archive-outline" label={t('backupRestore')} onPress={() => router.push('/backup')} />
      </Section>

      <Section title={t('application')}>
        <SettingsRow
          icon="notifications-outline"
          label={t('dailyReminder')}
          detail={t('dailyReminderDetail')}
          accessibilityRole="switch"
          checked={remindersEnabled}
          disabled={!remindersReady}
          onPress={() => void toggleReminders()}
          accessory={<Switch value={remindersEnabled} disabled={!remindersReady} trackColor={{ false: colors.border, true: colors.primarySoft }} thumbColor={remindersEnabled ? colors.primary : colors.textMuted} />}
        />
        <SettingsRow icon="language-outline" label={t('language')} detail={`${languageInfo(language).flag} ${preference === 'system' ? t('systemDefault') : languageInfo(language).nativeName}`} onPress={() => router.push('/language' as never)} />
        <SettingsRow icon="shield-checkmark-outline" label={t('privacyData')} onPress={() => router.push('/privacy' as never)} />
        <SettingsRow icon="help-buoy-outline" label={t('support')} onPress={openSupport} />
        <SettingsRow icon="information-circle-outline" label={t('about')} onPress={() => router.push('/about')} />
        <SettingsRow icon="phone-portrait-outline" label={t('appVersion')} detail={Constants.expoConfig?.version ?? '1.0.0'} />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 24, paddingBottom: 36 },
  section: { gap: 8 },
  sectionTitle: { paddingHorizontal: 4, textTransform: 'uppercase', fontSize: 12, letterSpacing: 0.8 },
  card: { padding: 0, overflow: 'hidden' },
});
