import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { cardioMetrics, formatPace, formatSpeed, paceReference } from './cardioMetrics';
import { ItemDraft, parseTrainingNumber } from './draft';

export function CardioMetricsPreview({ item, isProgram }: { item: ItemDraft; isProgram: boolean }) {
  const { locale, t } = useI18n();
  const { colors } = useAppTheme();
  const metrics = cardioMetrics(parseTrainingNumber(item.durationMinutes), parseTrainingNumber(item.distanceKm), item.exerciseId);
  if (!metrics) return <AppText variant="caption" muted>{t('cardioMetricsNeedDistance')}</AppText>;
  const stats = [
    { label: t('averagePace'), value: formatPace(metrics.paceSeconds, locale), unit: t(paceReference(item.exerciseId).unitKey) },
    { label: t('averageSpeed'), value: formatSpeed(metrics.speedKmh, locale), unit: t('speedKmh') },
  ];
  return <View style={styles.group}>
    <AppText variant="label">{t(isProgram ? 'cardioTargetAverages' : 'cardioEnteredAverages')}</AppText>
    <View style={styles.stats}>{stats.map((stat) => <View key={stat.label} accessible accessibilityLabel={`${stat.label}: ${stat.value} ${stat.unit}`} style={[styles.stat, { backgroundColor: colors.surfaceMuted }]}>
      <AppText variant="caption" muted>{stat.label}</AppText>
      <AppText variant="title">{stat.value}</AppText>
      <AppText variant="caption" muted>{stat.unit}</AppText>
    </View>)}</View>
    <AppText variant="caption" muted>{t('cardioAveragesHelp')}</AppText>
    <AppText variant="caption" muted>{t('cardioPaceHelp')}</AppText>
  </View>;
}
const styles = StyleSheet.create({ group: { gap: 8 }, stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, stat: { flexBasis: '45%', flexGrow: 1, minWidth: 110, padding: 12, borderRadius: 12, gap: 4 } });
