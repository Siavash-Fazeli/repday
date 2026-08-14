import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { ProfileForm } from '@/features/profiles/ProfileForm';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { useAppTheme } from '@/theme/theme';
import { useI18n } from '@/i18n/I18nContext';

export default function OnboardingScreen() {
  const { createProfile } = useProfiles();
  const { colors } = useAppTheme();
  const { t } = useI18n();
  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen contentContainerStyle={styles.content}>
        <View style={styles.brand}>
          <View style={[styles.mark, { backgroundColor: colors.primary }]}>
            <AppText variant="title" style={{ color: colors.onPrimary }}>R</AppText>
          </View>
          <AppText variant="hero">RepDay</AppText>
          <AppText muted style={styles.center}>{t('buildConsistency')}</AppText>
        </View>
        <ProfileForm
          submitLabel={t('createProfile')}
          onSubmit={async (input) => {
            await createProfile(input);
            router.replace('/(tabs)');
          }}
        />
        <AppText variant="caption" muted style={styles.privacy}>{t('privateCopy')}</AppText>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingTop: 48, paddingBottom: 32 },
  brand: { alignItems: 'center', gap: 8, marginBottom: 32 },
  mark: { width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  privacy: { textAlign: 'center', marginTop: 24 },
});
