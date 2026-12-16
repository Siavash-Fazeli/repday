import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { AppText } from '@/components/AppText';
import { AppButton } from '@/components/AppButton';
import { FormField } from '@/components/FormField';
import { Surface } from '@/components/Surface';
import { createTrainingRepository } from '@/database/trainingRepository';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { TrainingProgram } from './model';

export function DuplicateProgramDialog({ program, profileId, onCancel, onCopied }: {
  program: TrainingProgram; profileId: string; onCancel: () => void; onCopied: (copy: TrainingProgram) => void;
}) {
  const db = useSQLiteContext();
  const { t } = useI18n();
  const { colors } = useAppTheme();
  const [name, setName] = useState(() => {
    const suffix = ` (${t('programCopySuffix')})`;
    return `${program.name.slice(0, 80 - suffix.length).trimEnd()}${suffix}`;
  });
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [error, setError] = useState('');
  const duplicate = async () => {
    if (busyRef.current) return;
    if (!name.trim() || name.trim().length > 80) { setError(t('invalidProgramName')); return; }
    busyRef.current = true; setBusy(true); setError('');
    try { onCopied(await createTrainingRepository(db).duplicateProgram(profileId, program.id, name)); }
    catch { setError(t('tryAgain')); }
    finally { busyRef.current = false; setBusy(false); }
  };
  return <Modal transparent animationType="fade" onRequestClose={() => { if (!busyRef.current) onCancel(); }}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.backdrop}>
      <Surface style={styles.dialog}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <AppText variant="title">{t('duplicateProgram')}</AppText>
        <AppText muted>{t('duplicateProgramHelp')}</AppText>
        <View pointerEvents={busy ? 'none' : 'auto'}><FormField label={t('programName')} value={name} onChangeText={setName} maxLength={80} editable={!busy} /></View>
        {!!error && <AppText accessibilityRole="alert" style={{ color: colors.danger }}>{error}</AppText>}
        <AppButton label={t('createProgramCopy')} icon="copy-outline" loading={busy} onPress={() => void duplicate()} />
        <AppButton label={t('cancel')} variant="secondary" disabled={busy} onPress={onCancel} />
      </ScrollView></Surface>
    </KeyboardAvoidingView>
  </Modal>;
}
const styles = StyleSheet.create({ backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', padding: 24, justifyContent: 'center', alignItems: 'center' }, dialog: { width: '100%', maxWidth: 420, maxHeight: '90%' }, content: { gap: 16 } });
