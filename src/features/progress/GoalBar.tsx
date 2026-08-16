import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';

export function GoalBar({ percentage, label }: { percentage: number; label: string }) {
  const { colors, radius } = useAppTheme();
  const { t } = useI18n();
  const width = `${Math.min(100, Math.max(0, percentage))}%` as `${number}%`;
  return (
    <View style={styles.wrapper} accessibilityLabel={`${label}, ${percentage}%`}>
      <View style={styles.labels}>
        <AppText variant="caption" muted style={styles.label}>{label}</AppText>
        <AppText variant="label" style={[styles.percentage, { color: colors.primary }]}>{percentage}%{percentage > 100 ? ` · ${t('goalExceeded')}` : ''}</AppText>
      </View>
      <View style={[styles.track, { backgroundColor: colors.surfaceMuted, borderRadius: radius.pill }]}>
        <View style={[styles.fill, { backgroundColor: colors.primary, borderRadius: radius.pill, width }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 7 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  label: { flex: 1 },
  percentage: { flexShrink: 0 },
  track: { height: 9, overflow: 'hidden' },
  fill: { height: '100%' },
});
