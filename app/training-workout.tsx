import { useState } from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { TrainingEditor } from '@/features/training/TrainingEditor';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { useI18n } from '@/i18n/I18nContext';
import { todayKey } from '@/utils/date';

export default function WorkoutScreen() {
  const { date, programId, sourceWorkoutId } = useLocalSearchParams<{ date?: string; programId?: string; sourceWorkoutId?: string }>();
  const [openedDate] = useState(todayKey);
  const { selectedProfile } = useProfiles();
  const { t } = useI18n();
  return <><Stack.Screen options={{ title: t('workoutDetails'), gestureEnabled: false }} />{selectedProfile && <TrainingEditor key={`${selectedProfile.id}:${date ?? openedDate}:${programId}:${sourceWorkoutId}`} profileId={selectedProfile.id} mode="workout" date={date ?? openedDate} programId={programId} sourceWorkoutId={sourceWorkoutId} />}</>;
}
