import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { AppButton } from '@/components/AppButton';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';

export function DiscardDraftDialog({ onCancel, onDiscard, busy, programChanges = false }: { onCancel: () => void; onDiscard: () => void; busy: boolean; programChanges?: boolean }) {
  const { t } = useI18n();
  return <Modal transparent animationType="fade" onRequestClose={() => { if (!busy) onCancel(); }}>
    <View style={styles.backdrop}><Surface style={styles.dialog}><ScrollView contentContainerStyle={styles.content}>
      <AppText variant="title">{t(programChanges ? 'discardChanges' : 'discardDraft')}</AppText><AppText muted>{t(programChanges ? 'discardProgramChangesHelp' : 'discardDraftHelp')}</AppText>
      <AppButton label={t('cancel')} variant="secondary" disabled={busy} onPress={onCancel} />
      <AppButton label={t(programChanges ? 'discard' : 'discardDraft')} variant="danger" loading={busy} onPress={onDiscard} />
    </ScrollView></Surface></View>
  </Modal>;
}
const styles = StyleSheet.create({ backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', padding: 24, justifyContent: 'center', alignItems: 'center' }, dialog: { width: '100%', maxWidth: 420, maxHeight: '90%' }, content: { gap: 16 } });
