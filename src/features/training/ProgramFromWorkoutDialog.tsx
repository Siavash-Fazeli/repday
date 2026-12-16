import { useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { AppText } from '@/components/AppText';
import { AppButton } from '@/components/AppButton';
import { FormField } from '@/components/FormField';
import { Surface } from '@/components/Surface';
import { createTrainingRepository } from '@/database/trainingRepository';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { formatDisplayDate } from '@/utils/date';
import { Exercise, TrainingProgram, TrainingSession } from './model';
import { programTargetsFromWorkout } from './programFromWorkout';
import { TrainingSummary } from './TrainingSummary';

export function ProgramFromWorkoutDialog({ session, exercises, profileId, onCancel, onCreated }: {
  session: TrainingSession; exercises: Exercise[]; profileId: string; onCancel: () => void; onCreated: (program: TrainingProgram) => void;
}) {
  const db = useSQLiteContext();
  const { locale, t } = useI18n();
  const { colors } = useAppTheme();
  const [name, setName] = useState(session.name);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [error, setError] = useState('');
  const targets = useMemo(() => programTargetsFromWorkout(session.items), [session.items]);
  const create = async () => {
    if (busyRef.current) return;
    if (!name.trim() || name.trim().length > 80) { setError(t('invalidProgramName')); return; }
    busyRef.current = true; setBusy(true); setError('');
    try { onCreated(await createTrainingRepository(db).createProgramFromWorkout(profileId, session.workoutId, name)); }
    catch { setError(t('workoutProgramCreateFailed')); }
    finally { busyRef.current = false; setBusy(false); }
  };
  return <Modal transparent animationType="fade" onRequestClose={() => { if (!busyRef.current) onCancel(); }}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.backdrop}>
      <Surface style={styles.dialog}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <AppText variant="title">{t('programFromWorkout')}</AppText>
        <View style={styles.source}>
          <AppText variant="label">{session.name}</AppText>
          <AppText variant="caption" muted>{formatDisplayDate(session.date, undefined, locale)}</AppText>
        </View>
        <AppText muted>{t('programFromWorkoutHelp')}</AppText>
        <AppText muted variant="caption">{t('programFromWorkoutScope')}</AppText>
        <FormField label={t('programName')} value={name} onChangeText={setName} maxLength={80} editable={!busy} />
        <AppText variant="label">{t('programFromWorkoutTargets', { count: targets.length.toLocaleString(locale) })}</AppText>
        {targets.map((item, index) => <View key={item.exerciseId} style={[styles.target, { borderColor: colors.border }]}>
          <AppText variant="label">{`${index + 1}. ${exercises.find((exercise) => exercise.id === item.exerciseId)?.name ?? item.name}`}</AppText>
          <TrainingSummary item={item} />
        </View>)}
        {!!error && <AppText accessibilityRole="alert" style={{ color: colors.danger }}>{error}</AppText>}
        <AppButton label={t('newProgram')} icon="add-circle-outline" loading={busy} onPress={() => void create()} />
        <AppButton label={t('cancel')} variant="secondary" disabled={busy} onPress={onCancel} />
      </ScrollView></Surface>
    </KeyboardAvoidingView>
  </Modal>;
}
const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', padding: 20, justifyContent: 'center', alignItems: 'center' },
  dialog: { width: '100%', maxWidth: 440, maxHeight: '90%' }, content: { gap: 16 }, source: { gap: 4 },
  target: { gap: 6, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12 },
});
