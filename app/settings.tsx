import Constants from 'expo-constants';
import { Alert, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { SettingsRow } from '@/components/SettingsRow';
import { Surface } from '@/components/Surface';
import { createRepositories } from '@/database/repositories';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { MAX_PROFILES } from '@/features/profiles/profileValidation';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={styles.section}><AppText variant="label" muted style={styles.sectionTitle}>{title}</AppText><Surface style={styles.card}>{children}</Surface></View>;
}

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const repositories = createRepositories(db);
  const { profiles, selectedProfile } = useProfiles();

  const confirmReset = (kind: 'workouts' | 'body' | 'all') => {
    if (!selectedProfile) return;
    const labels = {
      workouts: ['Reset workout history?', 'All marked workout days for this profile will be removed. Body measurements will stay.'],
      body: ['Reset body history?', 'All body measurements for this profile will be removed. Workout days will stay.'],
      all: ['Reset all profile history?', 'All workout days and body measurements for this profile will be removed. The profile itself will stay.'],
    } as const;
    Alert.alert(labels[kind][0], labels[kind][1], [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset', style: 'destructive', onPress: () => void (async () => {
          if (kind === 'workouts') await repositories.workouts.reset(selectedProfile.id);
          else if (kind === 'body') await repositories.measurements.reset(selectedProfile.id);
          else await repositories.resetAllForProfile(selectedProfile.id);
        })(),
      },
    ]);
  };

  return (
    <Screen contentContainerStyle={styles.content}>
      <Section title="Profile">
        <SettingsRow icon="swap-horizontal-outline" label="Switch profile" detail={`${selectedProfile?.name ?? 'None'} · ${profiles.length} / ${MAX_PROFILES} profiles`} onPress={() => router.push('/profiles')} />
        <SettingsRow icon="create-outline" label="Edit profile" detail="Name, sex, height, and weekly goal" onPress={() => router.push('/profile-form?mode=edit')} />
        <SettingsRow icon="person-add-outline" label="Create profile" detail={profiles.length >= MAX_PROFILES ? 'Profile limit reached' : 'Add a separate local profile'} disabled={profiles.length >= MAX_PROFILES} onPress={() => router.push('/profile-form?mode=create')} />
      </Section>

      <Section title="Data">
        <SettingsRow icon="calendar-clear-outline" label="Reset workout data" danger onPress={() => confirmReset('workouts')} />
        <SettingsRow icon="body-outline" label="Reset body data" danger onPress={() => confirmReset('body')} />
        <SettingsRow icon="refresh-circle-outline" label="Reset all history" detail="Keeps this profile" danger onPress={() => confirmReset('all')} />
        <SettingsRow icon="archive-outline" label="Backup & Restore" detail="Export or import a JSON backup" onPress={() => router.push('/backup')} />
      </Section>

      <Section title="Application">
        <SettingsRow icon="information-circle-outline" label="About RepDay" onPress={() => router.push('/about')} />
        <SettingsRow icon="phone-portrait-outline" label="App version" detail={Constants.expoConfig?.version ?? '1.0.0'} />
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
