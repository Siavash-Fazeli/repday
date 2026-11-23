import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { AppText } from '@/components/AppText';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { formatDisplayDate, todayKey } from '@/utils/date';
import { ChoiceChip } from './ExerciseFilters';
import { exerciseProgress, metricLabels, progressCoordinates, ProgressMetric, ProgressRange } from './exerciseProgress';
import { Exercise, TrainingSession } from './model';
import { formatPace, formatSpeed, paceReference } from './cardioMetrics';

export function ExerciseProgressChart({ exercise, sessions }: { exercise: Exercise; sessions: TrainingSession[] }) {
  const { locale, t } = useI18n();
  const { colors } = useAppTheme();
  const metrics: ProgressMetric[] = exercise.kind === 'STRENGTH' ? ['weight', 'volume', 'reps', 'rpe'] : ['duration', 'distance', 'pace', 'speed'];
  const [metric, setMetric] = useState<ProgressMetric>(exercise.kind === 'CARDIO' ? 'duration' : sessions.some((session) => session.items.some((item) => item.exerciseId === exercise.id && item.sets.some((set) => set.weightKg > 0))) ? 'weight' : 'reps');
  const [range, setRange] = useState<ProgressRange>(90);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const data = exerciseProgress(sessions, exercise.id, metric, range, todayKey());
  const plot = progressCoordinates(data.points, metric === 'rpe' ? 10 : undefined);
  const selectedIndex = Math.max(0, selectedDate && data.points.some((point) => point.date === selectedDate) ? data.points.findIndex((point) => point.date === selectedDate) : data.points.length - 1);
  const selected = data.points[selectedIndex];
  const number = (value: number) => metric === 'pace' ? formatPace(value, locale) : metric === 'speed' ? formatSpeed(value, locale) : value.toLocaleString(locale, { maximumFractionDigits: 2 });
  const unit = metric === 'pace' ? t(paceReference(exercise.id).unitKey) : metric === 'speed' ? t('speedKmh') : metric === 'rpe' ? 'RPE' : metric === 'weight' ? 'kg' : metric === 'volume' ? t('progressVolumeUnit') : metric === 'reps' ? t('reps') : metric === 'distance' ? 'km' : t('progressMinutes');
  return <Surface style={styles.card}>
    <AppText variant="title">{t('exerciseProgress')}</AppText>
    <AppText muted variant="caption">{t('progressHelp')}</AppText>
    <View style={styles.choices}>{metrics.map((value) => <ChoiceChip key={value} label={t(metricLabels[value])} selected={metric === value} onPress={() => { setMetric(value); setSelectedDate(null); }} />)}</View>
    <View style={styles.choices}>{([30, 90, 'ALL'] as const).map((value) => <ChoiceChip key={value} label={value === 'ALL' ? t('progressAllTime') : t('progressDays', { days: value })} selected={range === value} onPress={() => { setRange(value); setSelectedDate(null); }} />)}</View>
    {selected ? <>
      <View style={styles.selection}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('previousRecord')} disabled={selectedIndex === 0} onPress={() => setSelectedDate(data.points[selectedIndex - 1]!.date)} style={[styles.arrow, { opacity: selectedIndex === 0 ? 0.3 : 1 }]}><Ionicons name="chevron-back" size={24} color={colors.primary} /></Pressable>
        <View style={styles.selected} accessibilityLiveRegion="polite"><AppText variant="heading" style={{ textAlign: 'center' }}>{number(selected.value)}{metric === 'pace' ? <>{'\n'}<AppText muted variant="caption">{unit}</AppText></> : ` ${unit}`}</AppText><AppText muted variant="caption">{formatDisplayDate(selected.date, undefined, locale)}</AppText></View>
        <Pressable accessibilityRole="button" accessibilityLabel={t('nextRecord')} disabled={selectedIndex === data.points.length - 1} onPress={() => setSelectedDate(data.points[selectedIndex + 1]!.date)} style={[styles.arrow, { opacity: selectedIndex === data.points.length - 1 ? 0.3 : 1 }]}><Ionicons name="chevron-forward" size={24} color={colors.primary} /></Pressable>
      </View>
      <AppText muted variant="caption">{t('chartScale', { max: number(plot.max), unit })}</AppText>
      <Svg width="100%" height={170} viewBox="0 0 320 170" accessibilityRole="image" accessibilityLabel={`${t(metricLabels[metric])}: ${t('points', { count: data.points.length })}`}>
        {[20, 85, 150].map((y) => <Line key={y} x1={20} y1={y} x2={300} y2={y} stroke={colors.border} strokeDasharray={y === 150 ? undefined : '4 4'} />)}
        {plot.points.length > 1 && <Polyline points={plot.points.map((point) => `${point.x},${point.y}`).join(' ')} fill="none" stroke={colors.primary} strokeWidth={3} strokeLinejoin="round" />}
        {plot.points.map((point) => <Circle key={point.date} cx={point.x} cy={point.y} r={point.date === selected.date ? 7 : 4} fill={colors.primary} stroke={colors.surface} strokeWidth={2} />)}
      </Svg>
      <View style={styles.axis}><AppText muted variant="caption">{formatDisplayDate(data.points[0]!.date, { day: 'numeric', month: 'short' }, locale)}</AppText>{data.points.length > 1 && <AppText muted variant="caption">{formatDisplayDate(data.points.at(-1)!.date, { day: 'numeric', month: 'short' }, locale)}</AppText>}</View>
      <AppText muted variant="caption">{data.total > 40 ? t('progressLast40', { count: data.total }) : t('points', { count: data.points.length })}</AppText>
    </> : <AppText muted>{t('noProgressData')}</AppText>}
    {metric === 'volume' && <AppText muted variant="caption">{t('volumeHelp')}</AppText>}
    {metric === 'distance' && <AppText muted variant="caption">{t('distanceProgressHelp')}</AppText>}
    {metric === 'rpe' && <AppText muted variant="caption">{t('rpeProgressHelp')}</AppText>}
    {(metric === 'pace' || metric === 'speed') && <AppText muted variant="caption">{t('cardioProgressHelp')}</AppText>}
    {(metric === 'pace' || metric === 'speed') && <AppText muted variant="caption">{t('cardioAveragesHelp')}</AppText>}
    {metric === 'pace' && <AppText muted variant="caption">{t('cardioPaceHelp')}</AppText>}
  </Surface>;
}
const styles = StyleSheet.create({ card: { gap: 12 }, choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, selection: { flexDirection: 'row', alignItems: 'center', gap: 4 }, selected: { flex: 1, alignItems: 'center', gap: 4 }, arrow: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' }, axis: { flexDirection: 'row', justifyContent: 'space-between' } });
