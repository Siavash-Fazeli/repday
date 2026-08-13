import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { WorkoutIcon } from '@/features/workouts/WorkoutIcon';
import { WorkoutType } from '@/types/domain';
import { formatDisplayDate } from '@/utils/date';
import { useAppTheme } from '@/theme/theme';

const OPTIONS: { type: WorkoutType; label: string }[] = [
  { type: 'STRENGTH', label: 'Strength' },
  { type: 'CARDIO', label: 'Cardio' },
  { type: 'STRENGTH_CARDIO', label: 'Strength + Cardio' },
];

interface WorkoutPickerProps {
  date: string | null;
  selected?: WorkoutType;
  onClose: () => void;
  onSelect: (type: WorkoutType | null) => void;
}

export function WorkoutPicker({ date, selected, onClose, onSelect }: WorkoutPickerProps) {
  const { colors, radius } = useAppTheme();
  return (
    <Modal visible={date !== null} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close workout picker" onPress={onClose} style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Pressable onPress={(event) => event.stopPropagation()} style={[styles.sheet, { backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <AppText variant="title">What did you do?</AppText>
          {date ? <AppText muted>{formatDisplayDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}</AppText> : null}
          <View style={styles.options}>
            {OPTIONS.map((option) => {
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
                  {active ? <AppText variant="caption" style={{ color: colors.primary }}>Selected</AppText> : null}
                </Pressable>
              );
            })}
            {selected ? (
              <Pressable accessibilityRole="button" onPress={() => onSelect(null)} style={styles.clear}>
                <AppText variant="label" style={{ color: colors.danger }}>Clear workout</AppText>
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
