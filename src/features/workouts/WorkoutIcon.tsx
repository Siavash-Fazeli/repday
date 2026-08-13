import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { WorkoutType } from '@/types/domain';
import { useAppTheme } from '@/theme/theme';

export function WorkoutIcon({ type, size = 16 }: { type: WorkoutType; size?: number }) {
  const { colors } = useAppTheme();
  if (type === 'STRENGTH_CARDIO') {
    return (
      <View accessibilityLabel="Strength and cardio" style={styles.combined}>
        <Ionicons name="barbell-outline" size={size} color={colors.strength} />
        <Ionicons name="heart-outline" size={size} color={colors.cardio} />
      </View>
    );
  }
  return (
    <Ionicons
      accessibilityLabel={type === 'STRENGTH' ? 'Strength' : 'Cardio'}
      name={type === 'STRENGTH' ? 'barbell-outline' : 'heart-outline'}
      size={size}
      color={type === 'STRENGTH' ? colors.strength : colors.cardio}
    />
  );
}

const styles = StyleSheet.create({ combined: { flexDirection: 'row', alignItems: 'center', gap: 1 } });
