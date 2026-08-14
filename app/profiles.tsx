import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { MAX_PROFILES } from '@/features/profiles/profileValidation';
import { useAppTheme } from '@/theme/theme';
import { useI18n } from '@/i18n/I18nContext';

export default function ProfilesScreen() {
  const { profiles, selectedProfile, selectProfile } = useProfiles();
  const { colors } = useAppTheme();
  const { t } = useI18n();
  return (
    <Screen>
      <View style={styles.header}>
        <AppText muted>{profiles.length} / {MAX_PROFILES} {t('profiles')}</AppText>
        <AppText variant="caption" muted>{t('separateHistory')}</AppText>
      </View>
      <Surface style={styles.list}>
        {profiles.map((profile, index) => {
          const selected = selectedProfile?.id === profile.id;
          return (
            <Pressable
              key={profile.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => void (async () => {
                await selectProfile(profile.id);
                await Haptics.selectionAsync();
                router.back();
              })()}
              style={[styles.profile, index > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
            >
              <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
                <AppText variant="label" style={{ color: colors.primary }}>{profile.name.slice(0, 1).toUpperCase()}</AppText>
              </View>
              <View style={styles.copy}>
                <AppText variant="label">{profile.name}</AppText>
                <AppText variant="caption" muted>{t('weeklyGoalShort', { count: profile.weeklyGoal })}</AppText>
              </View>
              {selected ? <Ionicons name="checkmark-circle" size={24} color={colors.primary} /> : null}
            </Pressable>
          );
        })}
      </Surface>
      <AppButton
        label={profiles.length >= MAX_PROFILES ? t('profileLimit') : t('createAnother')}
        variant="secondary"
        icon="person-add-outline"
        disabled={profiles.length >= MAX_PROFILES}
        onPress={() => router.push('/profile-form?mode=create')}
        style={styles.create}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 5, marginBottom: 16 },
  list: { padding: 0, overflow: 'hidden' },
  profile: { minHeight: 72, flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 2 },
  create: { marginTop: 16 },
});
