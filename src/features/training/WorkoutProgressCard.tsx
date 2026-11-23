import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { WorkoutProgress } from './workoutProgress';

export function WorkoutProgressCard({ progress }: { progress: WorkoutProgress }) {
  const [expanded, setExpanded] = useState(false);
  const { locale, t } = useI18n();
  const { colors } = useAppTheme();
  if (!progress.exercises.length) return null;
  const n = (value: number) => value.toLocaleString(locale);
  const ratio = (completed: number, total: number) => `${n(completed)} / ${n(total)}`;
  const exerciseLabel = t('workoutExercisesCompleted', { completed: n(progress.completedExercises), total: n(progress.exercises.length) });
  return <Surface style={styles.card}>
    <AppText variant="title">{t('workoutLiveProgress')}</AppText>
    <View style={styles.counts}>
      <AppText variant="label" style={styles.flex}>{exerciseLabel}</AppText>
      <AppText muted variant="caption">{t('workoutExercisesRemaining', { count: n(progress.remainingExercises) })}</AppText>
    </View>
    <View accessible accessibilityRole="progressbar" accessibilityLabel={t('workoutLiveProgress')}
      aria-valuemin={0} aria-valuemax={progress.exercises.length} aria-valuenow={progress.completedExercises} aria-valuetext={exerciseLabel}
      style={[styles.track, { backgroundColor: colors.surfaceMuted }]}>
      <View style={[styles.fill, { backgroundColor: colors.primary, width: `${progress.completedExercises / progress.exercises.length * 100}%` }]} />
    </View>
    <View style={styles.counts}>
      {progress.totalSets > 0 && <AppText variant="caption">{t('workoutSetsCompleted')}: {ratio(progress.totals.sets, progress.totalSets)}</AppText>}
      {progress.totalCardio > 0 && <AppText variant="caption">{t('workoutCardioCompleted')}: {ratio(progress.totals.cardioEntries, progress.totalCardio)}</AppText>}
    </View>
    <AppText muted variant="caption">{t('workoutProgressHelp')}</AppText>
    {progress.invalidEntries > 0 && <AppText variant="caption" style={{ color: colors.danger }}>{t('workoutInvalidCount', { count: n(progress.invalidEntries) })}</AppText>}
    <Pressable accessibilityRole="button" accessibilityLabel={t('workoutExerciseChecklist')} aria-expanded={expanded} onPress={() => setExpanded((value) => !value)} style={styles.toggle}>
      <AppText variant="label" style={styles.flex}>{t('workoutExerciseChecklist')}</AppText>
      <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} color={colors.textMuted} size={20} />
    </Pressable>
    {expanded && progress.exercises.map((exercise, index) => <View key={exercise.exerciseId} style={[styles.exercise, { borderColor: colors.border }]}>
      <View style={styles.counts}>
        <AppText variant="label" style={styles.flex}>{`${n(index + 1)}. ${exercise.name}`}</AppText>
        <AppText variant="caption" style={{ color: exercise.complete ? colors.primary : colors.textMuted }}>{ratio(exercise.completed, exercise.total)}</AppText>
      </View>
      {exercise.total === 0 && <AppText muted variant="caption">{t('workoutNoSets')}</AppText>}
      {exercise.pending.length > 0 && <AppText muted variant="caption">{exercise.kind === 'STRENGTH'
        ? t('workoutPendingSets', { numbers: exercise.pending.map(n).join(', ') }) : t('workoutPendingCardio')}</AppText>}
      {exercise.invalid.length > 0 && <AppText variant="caption" style={{ color: colors.danger }}>{exercise.kind === 'STRENGTH'
        ? t('workoutInvalidSets', { numbers: exercise.invalid.map(n).join(', ') }) : t('workoutInvalidCardio')}</AppText>}
    </View>)}
  </Surface>;
}

export function WorkoutSavePreview({ progress }: { progress: WorkoutProgress }) {
  const { locale, t } = useI18n();
  const { colors } = useAppTheme();
  if (!progress.exercises.length) return null;
  const { totals } = progress;
  const n = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
  const stats = [
    ...(progress.totalSets > 0 ? [
      { label: t('sets'), value: n(totals.sets), unit: t('workoutRepsTotal', { count: n(totals.reps) }) },
      { label: t('workoutVolume'), value: n(totals.volume), unit: t('progressVolumeUnit') },
    ] : []),
    ...(progress.totalCardio > 0 ? [
      { label: t('totalCardio'), value: n(totals.minutes), unit: t('progressMinutes') },
      { label: t('progressDistance'), value: totals.distanceKm === null ? '—' : n(totals.distanceKm), unit: totals.distanceKm === null ? t('historyNoDistance') : 'km' },
    ] : []),
  ];
  return <Surface style={styles.card}>
    <AppText variant="title">{t('workoutSavePreview')}</AppText>
    <AppText muted variant="caption">{t('workoutSavePreviewHelp')}</AppText>
    <View style={styles.stats}>{stats.map((stat) => <View key={stat.label} accessible accessibilityLabel={`${stat.label}: ${stat.value} ${stat.unit}`} style={[styles.stat, { backgroundColor: colors.surfaceMuted }]}>
      <AppText muted variant="caption">{stat.label}</AppText>
      <AppText variant="title">{stat.value}</AppText>
      <AppText muted variant="caption">{stat.unit}</AppText>
    </View>)}</View>
    {totals.cardioEntries > 0 && <AppText muted variant="caption">{t('workoutDistanceCoverage', { recorded: n(totals.recordedDistances), total: n(totals.cardioEntries) })}</AppText>}
    {totals.sets > 0 && <AppText muted variant="caption">{t('volumeHelp')}</AppText>}
    {progress.pendingEntries > 0 && <AppText muted variant="caption">{t('workoutUncheckedCount', { count: n(progress.pendingEntries) })}</AppText>}
    {progress.invalidEntries > 0
      ? <AppText style={{ color: colors.danger }} variant="caption">{t('workoutInvalidCount', { count: n(progress.invalidEntries) })}</AppText>
      : totals.sets + totals.cardioEntries === 0 && <AppText muted variant="caption">{t('noCompletedEntries')}</AppText>}
  </Surface>;
}

const styles = StyleSheet.create({
  card: { gap: 12 }, counts: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, justifyContent: 'space-between' },
  flex: { flex: 1, minWidth: 120 }, track: { height: 8, borderRadius: 4, overflow: 'hidden' }, fill: { height: '100%', borderRadius: 4 },
  toggle: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 }, exercise: { gap: 4, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, stat: { flexBasis: '45%', flexGrow: 1, minWidth: 110, padding: 12, borderRadius: 12, gap: 4 },
});
