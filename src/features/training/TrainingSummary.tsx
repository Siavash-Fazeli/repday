import { View } from 'react-native';
import { AppText } from '@/components/AppText';
import { useI18n } from '@/i18n/I18nContext';
import { TrainingItem } from './model';
import { cardioMetrics, formatPace, formatSpeed, paceReference } from './cardioMetrics';

export function TrainingSummary({ item }: { item: TrainingItem }) {
  const { locale, t } = useI18n();
  const n = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
  if (item.kind === 'STRENGTH') return <AppText muted variant="caption">{item.sets.map((set) => `${n(set.weightKg)} kg × ${set.reps}${set.rpe !== undefined ? ` (RPE ${n(set.rpe)})` : ''}`).join(' · ')}</AppText>;
  const metrics = cardioMetrics(item.durationMinutes, item.distanceKm, item.exerciseId);
  return <View style={{ gap: 4 }}>
    <AppText muted variant="caption">{`${t('durationMinutes')}: ${n(item.durationMinutes ?? 0)}${item.distanceKm !== null ? ` · ${n(item.distanceKm)} km` : ''}`}</AppText>
    {metrics && <AppText muted variant="caption">{`${t('averagePace')}: ${formatPace(metrics.paceSeconds, locale)} ${t(paceReference(item.exerciseId).unitKey)} · ${t('averageSpeed')}: ${formatSpeed(metrics.speedKmh, locale)} ${t('speedKmh')}`}</AppText>}
  </View>;
}
