import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { WorkoutType } from '@/types/domain';
import { useAppTheme } from '@/theme/theme';
import { useI18n } from '@/i18n/I18nContext';

export function WorkoutIcon({ type, size = 16 }: { type: WorkoutType; size?: number }) {
  const { colors } = useAppTheme();
  const { t } = useI18n();
  if (type === 'STRENGTH_CARDIO') {
    return (
      <View accessibilityLabel={t('strengthCardio')} style={styles.combined}>
        <Ionicons name="barbell-outline" size={size} color={colors.strength} />
        <Ionicons name="heart-outline" size={size} color={colors.cardio} />
      </View>
    );
  }
  return (
    <Ionicons
      accessibilityLabel={type === 'STRENGTH' ? t('strength') : t('cardio')}
      name={type === 'STRENGTH' ? 'barbell-outline' : 'heart-outline'}
      size={size}
      color={type === 'STRENGTH' ? colors.strength : colors.cardio}
    />
  );
}

const styles = StyleSheet.create({ combined: { flexDirection: 'row', alignItems: 'center', gap: 1 } });
