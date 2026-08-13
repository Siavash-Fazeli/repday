import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useAppTheme } from '@/theme/theme';

export function GoalBar({ percentage, label }: { percentage: number; label: string }) {
  const { colors, radius } = useAppTheme();
  const width = `${Math.min(100, Math.max(0, percentage))}%` as `${number}%`;
  return (
    <View style={styles.wrapper} accessibilityLabel={`${label}, ${percentage} percent`}>
      <View style={styles.labels}>
        <AppText variant="caption" muted>{label}</AppText>
        <AppText variant="label" style={{ color: colors.primary }}>{percentage}%{percentage > 100 ? ' · Goal exceeded' : ''}</AppText>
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
  track: { height: 9, overflow: 'hidden' },
  fill: { height: '100%' },
});
