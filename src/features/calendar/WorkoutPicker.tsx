import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { AppButton } from '@/components/AppButton';
import { WorkoutIcon } from '@/features/workouts/WorkoutIcon';
import { WorkoutType } from '@/types/domain';
import { formatDisplayDate } from '@/utils/date';
import { useAppTheme } from '@/theme/theme';
import { useI18n } from '@/i18n/I18nContext';

interface WorkoutPickerProps {
  date: string | null;
  selected?: WorkoutType;
  onClose: () => void;
  onSelect: (type: WorkoutType | null) => void;
  hasDetails?: boolean;
  onDetails: () => void;
}

export function WorkoutPicker({ date, selected, onClose, onSelect, hasDetails, onDetails }: WorkoutPickerProps) {
  const { colors, radius } = useAppTheme();
  const { locale, t } = useI18n();
  const options: { type: WorkoutType; label: string }[] = [
    { type: 'STRENGTH', label: t('strength') },
    { type: 'CARDIO', label: t('cardio') },
    { type: 'STRENGTH_CARDIO', label: t('strengthCardio') },
  ];
  return (
    <Modal visible={date !== null} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('closeWorkoutPicker')} onPress={onClose} style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Pressable onPress={(event) => event.stopPropagation()} style={[styles.sheet, { backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <AppText variant="title">{t('whatDidYouDo')}</AppText>
          {date ? <AppText muted>{formatDisplayDate(date, { weekday: 'long', day: 'numeric', month: 'long' }, locale)}</AppText> : null}
          <View style={styles.options}>
            <AppButton label={t('workoutDetails')} icon="barbell-outline" onPress={onDetails} />
            {hasDetails && <AppText muted>{t('detailedWorkoutHint')}</AppText>}
            {!hasDetails && options.map((option) => {
              const active = option.type === selected;
              return (
                <Pressable
                  key={option.type}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  onPress={() => onSelect(option.type)}
                  style={({ pressed }) => [
                    styles.option,
                    {
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? colors.primarySoft : colors.background,
                      borderRadius: radius.md,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <View style={[styles.optionIcon, { backgroundColor: colors.surface }]}><WorkoutIcon type={option.type} size={22} /></View>
                  <AppText variant="label" style={styles.optionCopy}>{option.label}</AppText>
                  {active ? <AppText variant="caption" style={{ color: colors.primary }}>{t('selected')}</AppText> : null}
                </Pressable>
              );
            })}
            {selected ? (
              <Pressable accessibilityRole="button" onPress={() => onSelect(null)} style={styles.clear}>
                <AppText variant="label" style={{ color: colors.danger }}>{t('clearWorkout')}</AppText>
              </Pressable>
            ) : null}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 34, gap: 5 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  options: { gap: 10, marginTop: 16 },
  option: { minHeight: 60, borderWidth: 1, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  optionIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  optionCopy: { flex: 1 },
  clear: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
});
