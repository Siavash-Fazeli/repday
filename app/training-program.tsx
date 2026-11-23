import { Stack, useLocalSearchParams } from 'expo-router';
import { TrainingEditor } from '@/features/training/TrainingEditor';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { useI18n } from '@/i18n/I18nContext';

export default function ProgramScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { selectedProfile } = useProfiles();
  const { t } = useI18n();
  return <><Stack.Screen options={{ title: t(id ? 'editProgram' : 'newProgram'), gestureEnabled: false }} />{selectedProfile && <TrainingEditor key={`${selectedProfile.id}:${id}`} profileId={selectedProfile.id} mode="program" id={id} />}</>;
}
