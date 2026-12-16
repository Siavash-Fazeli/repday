import { Ionicons } from '@expo/vector-icons';
import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Keyboard, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { CalendarDayPicker } from './CalendarDayPicker';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { formatDisplayDate, parseDateKey, toDateKey } from '@/utils/date';

interface DatePickerFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  error?: string;
  selectOnTap?: boolean;
  disabled?: boolean;
}

export function DatePickerField({ label, value, onChange, minimumDate, maximumDate, error, selectOnTap, disabled }: DatePickerFieldProps) {
  const { colors, dark, radius } = useAppTheme();
  const { locale, t } = useI18n();
  const current = parseDateKey(value);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(current);

  const show = () => {
    Keyboard.dismiss();
    setDraft(current);
    setOpen(true);
  };
  const accept = (date: Date) => {
    onChange(toDateKey(date));
    setOpen(false);
  };

  return (
    <View style={styles.wrapper}>
      <AppText variant="label">{label}</AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${formatDisplayDate(value, undefined, locale)}`}
        accessibilityState={{ disabled, expanded: open }}
        disabled={disabled}
        onPress={show}
        style={({ pressed }) => [
          styles.field,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : open ? colors.primary : colors.border,
            borderRadius: radius.md,
            opacity: disabled || pressed ? 0.72 : 1,
          },
        ]}
      >
        <View style={[styles.icon, { backgroundColor: colors.primarySoft, borderRadius: radius.sm }]}>
          <Ionicons name="calendar-outline" size={20} color={colors.primary} />
        </View>
        <AppText style={styles.value}>{formatDisplayDate(value, { day: 'numeric', month: 'long', year: 'numeric' }, locale)}</AppText>
        <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
      </Pressable>
      {error ? <AppText variant="caption" style={{ color: colors.danger }}>{error}</AppText> : null}

      {open && selectOnTap ? (
        <Modal visible transparent animationType="none" onRequestClose={() => setOpen(false)}>
          <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
            <Pressable accessibilityRole="button" accessibilityLabel={t('cancel')} onPress={() => setOpen(false)} style={StyleSheet.absoluteFill} />
            <View accessibilityViewIsModal style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }]}>
              <ScrollView keyboardShouldPersistTaps="handled">
                <View style={styles.tapHeader}>
                  <AppText variant="title" style={styles.value}>{label}</AppText>
                  <Pressable accessibilityRole="button" accessibilityLabel={t('close')} onPress={() => setOpen(false)} style={styles.close}>
                    <Ionicons name="close" size={23} color={colors.textMuted} />
                  </Pressable>
                </View>
                <CalendarDayPicker value={value}
                  minimum={minimumDate ? toDateKey(minimumDate) : '1000-01-01'}
                  maximum={maximumDate ? toDateKey(maximumDate) : '9999-12-31'}
                  onSelect={(date) => { onChange(date); setOpen(false); }} />
              </ScrollView>
            </View>
          </View>
        </Modal>
      ) : null}

      {open && !selectOnTap && Platform.OS === 'android' ? (
        <DateTimePicker
          value={current}
          mode="date"
          display="calendar"
          presentation="dialog"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          accentColor={colors.primary}
          positiveButton={{ label: t('done') }}
          negativeButton={{ label: t('cancel') }}
          onValueChange={(_, date) => accept(date)}
          onDismiss={() => setOpen(false)}
        />
      ) : null}

      {!selectOnTap && Platform.OS === 'ios' ? (
        <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
          <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
            <Pressable accessibilityRole="button" accessibilityLabel={t('cancel')} onPress={() => setOpen(false)} style={StyleSheet.absoluteFill} />
            <View style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }]}>
              <View style={styles.sheetHeader}>
                <Pressable accessibilityRole="button" onPress={() => setOpen(false)} hitSlop={8}>
                  <AppText variant="label" muted>{t('cancel')}</AppText>
                </Pressable>
                <AppText variant="title">{label}</AppText>
                <Pressable accessibilityRole="button" onPress={() => accept(draft)} hitSlop={8}>
                  <AppText variant="label" style={{ color: colors.primary }}>{t('done')}</AppText>
                </Pressable>
              </View>
              <DateTimePicker
                value={draft}
                mode="date"
                display="inline"
                presentation="inline"
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                accentColor={colors.primary}
                locale={locale.replace('-', '_')}
                themeVariant={dark ? 'dark' : 'light'}
                onValueChange={(_, date) => setDraft(date)}
                style={styles.picker}
              />
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 7 },
  field: { minHeight: 54, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, gap: 10 },
  icon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  value: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'center', padding: 20 },
  sheet: { borderWidth: 1, padding: 16, overflow: 'hidden' },
  sheetHeader: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  tapHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  picker: { minHeight: 340 },
});
