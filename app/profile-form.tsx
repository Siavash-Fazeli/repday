import { Alert, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { Screen } from '@/components/Screen';
import { ProfileForm } from '@/features/profiles/ProfileForm';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { MAX_PROFILES } from '@/features/profiles/profileValidation';
import { useI18n } from '@/i18n/I18nContext';

export default function ProfileFormScreen() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { profiles, selectedProfile, createProfile, updateProfile, deleteProfile } = useProfiles();
  const editing = mode === 'edit';
  const { t } = useI18n();

  const confirmDelete = () => {
    if (!selectedProfile) return;
    Alert.alert(
      t('confirmDeleteProfile'),
      t('irreversible'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: () => void (async () => {
            await deleteProfile(selectedProfile.id);
            if (profiles.length === 1) router.replace('/onboarding');
            else router.replace('/settings');
          })(),
        },
      ],
    );
  };

  if (!editing && profiles.length >= MAX_PROFILES) {
    return <Screen><AppButton label={t('back')} variant="secondary" onPress={() => router.back()} /></Screen>;
  }

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen contentContainerStyle={styles.content}>
        <ProfileForm
          profile={editing ? selectedProfile : null}
          submitLabel={editing ? t('saveChanges') : t('createProfile')}
          onSubmit={async (input) => {
            if (editing && selectedProfile) await updateProfile(selectedProfile.id, input);
            else await createProfile(input);
            router.back();
          }}
        />
        {editing && selectedProfile ? (
          <AppButton label={t('delete')} variant="ghost" onPress={confirmDelete} style={styles.delete} />
        ) : null}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 }, content: { paddingBottom: 40 }, delete: { marginTop: 24 } });
