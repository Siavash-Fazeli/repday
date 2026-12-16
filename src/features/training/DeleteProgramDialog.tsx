import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { AppButton } from '@/components/AppButton';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';

export function DeleteProgramDialog({ name, onCancel, onDelete, busy, error }: { name: string; onCancel: () => void; onDelete: () => void; busy: boolean; error: boolean }) {
  const { t } = useI18n();
  return <Modal transparent animationType="fade" onRequestClose={() => { if (!busy) onCancel(); }}>
    <View style={styles.backdrop}><Surface style={styles.dialog}><ScrollView contentContainerStyle={styles.content}>
      <AppText variant="title">{t('deleteProgram')}</AppText><AppText variant="label">{name}</AppText><AppText muted>{t('deleteProgramPlanHelp')}</AppText>
      {error && <AppText accessibilityLiveRegion="polite">{t('tryAgain')}</AppText>}
      <AppButton label={t('cancel')} variant="secondary" disabled={busy} onPress={onCancel} />
      <AppButton label={t('delete')} variant="danger" loading={busy} onPress={onDelete} />
    </ScrollView></Surface></View>
  </Modal>;
}
const styles = StyleSheet.create({ backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', padding: 24, justifyContent: 'center', alignItems: 'center' }, dialog: { width: '100%', maxWidth: 420, maxHeight: '90%' }, content: { gap: 16 } });
