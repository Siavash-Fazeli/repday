import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Keyboard, Linking, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { FormField } from '@/components/FormField';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { parseTrainingNumber } from './draft';
import { rpeReference, validRpe } from './effort';

export function RpeField({ value, setNumber, onChange, disabled }: {
  value?: string; setNumber: number; onChange: (value: string | undefined) => void; disabled: boolean;
}) {
  const { t } = useI18n();
  const { colors } = useAppTheme();
  const [help, setHelp] = useState(false);
  const [sourceError, setSourceError] = useState(false);
  if (value === undefined) return <AppButton label={t('addSetRpe', { number: setNumber })} variant="ghost" disabled={disabled} onPress={() => onChange('')} />;
  const invalid = value.trim() !== '' && !validRpe(parseTrainingNumber(value));
  return <View style={styles.content}>
    <View style={styles.row}>
      <View style={styles.field}><FormField label={t('setRpe', { number: setNumber })} value={value} onChangeText={onChange} editable={!disabled} keyboardType="decimal-pad" maxLength={30} placeholder="1–10" /></View>
      <Pressable accessibilityRole="button" accessibilityLabel={t('removeSetRpe', { number: setNumber })} disabled={disabled} onPress={() => onChange(undefined)} style={styles.icon}><Ionicons name="close-circle-outline" size={24} color={colors.textMuted} /></Pressable>
    </View>
    {invalid && <AppText variant="caption" accessibilityLiveRegion="polite" style={{ color: colors.danger }}>{t('invalidRpe')}</AppText>}
    <AppButton label={t('rpeHelpTitle')} icon="help-circle-outline" variant="ghost" disabled={disabled} onPress={() => { Keyboard.dismiss(); setSourceError(false); setHelp(true); }} />
    {help && <Modal transparent animationType="fade" onRequestClose={() => setHelp(false)}>
      <View style={styles.backdrop}><Surface style={styles.dialog}><ScrollView contentContainerStyle={styles.help}>
        <AppText variant="title">{t('rpeHelpTitle')}</AppText>
        <AppText>{t('rpeHelp')}</AppText>
        <AppText muted>{t('rpeExamples')}</AppText>
        <AppText muted variant="caption">{t('rpeOptionalHelp')}</AppText>
        <AppButton label={t('guideSource')} variant="ghost" icon="open-outline" onPress={() => void Linking.openURL(rpeReference).catch(() => setSourceError(true))} />
        {sourceError && <AppText accessibilityRole="alert">{t('tryAgain')}</AppText>}
        <AppButton label={t('close')} onPress={() => setHelp(false)} />
      </ScrollView></Surface></View>
    </Modal>}
  </View>;
}
const styles = StyleSheet.create({ content: { gap: 4 }, row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 }, field: { flex: 1 }, icon: { width: 44, height: 50, alignItems: 'center', justifyContent: 'center' }, backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', padding: 24, justifyContent: 'center', alignItems: 'center' }, dialog: { width: '100%', maxWidth: 420, maxHeight: '90%' }, help: { gap: 16 } });
