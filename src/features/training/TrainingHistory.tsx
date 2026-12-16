import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { FormField } from '@/components/FormField';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { formatDisplayDate, todayKey } from '@/utils/date';
import { ChoiceChip } from './ExerciseFilters';
import { Exercise, TrainingSession, trainingType } from './model';
import { emptyHistoryFilter, HistoryFilter, historyItemTotals, historyKindLabels, trainingHistory } from './history';

interface Props {
  sessions: TrainingSession[];
  exercises: Exercise[];
  today: string;
  onVacation: boolean;
  filter: HistoryFilter;
  onFilterChange: (filter: HistoryFilter) => void;
  visibleCount: number;
  onShowMore: () => void;
  onCreateProgram: (session: TrainingSession) => void;
}

export function TrainingHistory({ sessions, exercises, today, onVacation, filter, onFilterChange, visibleCount, onShowMore, onCreateProgram }: Props) {
  const { locale, t } = useI18n();
  const { colors } = useAppTheme();
  const data = useMemo(() => trainingHistory(sessions, exercises, filter, today, locale), [sessions, exercises, filter, today, locale]);
  const number = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
  const date = (key: string) => formatDisplayDate(key, undefined, locale);
  const modified = filter.range !== 30 || filter.periodOffset !== 0 || filter.kind !== 'ALL' || filter.query !== '';
  const stats = [
    { label: t('historySavedWorkouts'), value: number(data.total.workouts) },
    { label: t('sets'), value: number(data.total.sets) },
    { label: t('progressReps'), value: number(data.total.reps) },
    { label: t('totalVolume'), value: `${number(data.total.volume)} ${t('progressVolumeUnit')}` },
    { label: t('totalCardio'), value: `${number(data.total.minutes)} ${t('progressMinutes')}` },
    { label: t('historyRecordedDistance'), value: data.total.distanceKm === null ? '—' : `${number(data.total.distanceKm)} km` },
  ];
  if (!sessions.length) return <><AppText variant="title">{t('trainingHistory')}</AppText><Surface><AppText muted>{t('noSessions')}</AppText></Surface></>;

  return <>
    <AppText variant="title">{t('trainingHistory')}</AppText>
    <Surface style={styles.card}>
      <AppText variant="label">{t('historyPeriod')}</AppText>
      <View style={styles.choices}>{([7, 30, 90, 'ALL'] as const).map((range) => <ChoiceChip key={range} label={range === 'ALL' ? t('progressAllTime') : t('progressDays', { days: range })} selected={filter.range === range} onPress={() => onFilterChange({ ...filter, range, periodOffset: 0 })} />)}</View>
      {data.period.start !== null && <>
        <View style={styles.period}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('previousPeriod')} disabled={!data.hasEarlier} onPress={() => onFilterChange({ ...filter, periodOffset: filter.periodOffset - 1 })} style={[styles.arrow, { opacity: data.hasEarlier ? 1 : 0.3 }]}><Ionicons name="chevron-back" size={24} color={colors.primary} /></Pressable>
          <AppText variant="caption" style={styles.periodText}>{date(data.period.start)} – {date(data.period.end)}</AppText>
          <Pressable accessibilityRole="button" accessibilityLabel={t('nextPeriod')} disabled={filter.periodOffset === 0} onPress={() => onFilterChange({ ...filter, periodOffset: filter.periodOffset + 1 })} style={[styles.arrow, { opacity: filter.periodOffset === 0 ? 0.3 : 1 }]}><Ionicons name="chevron-forward" size={24} color={colors.primary} /></Pressable>
        </View>
        {filter.periodOffset !== 0 && <AppButton label={t('backToCurrent')} variant="ghost" onPress={() => onFilterChange({ ...filter, periodOffset: 0 })} />}
      </>}
      <AppText variant="label">{t('historyType')}</AppText>
      <View style={styles.choices}>{(['ALL', 'STRENGTH', 'CARDIO', 'STRENGTH_CARDIO'] as const).map((kind) => <ChoiceChip key={kind} label={t(historyKindLabels[kind])} selected={filter.kind === kind} onPress={() => onFilterChange({ ...filter, kind })} />)}</View>
      <FormField label={t('historySearch')} placeholder={t('historySearchHint')} value={filter.query} onChangeText={(query) => onFilterChange({ ...filter, query })} maxLength={100} />
      {modified && <AppButton label={t('clearFilters')} variant="ghost" onPress={() => onFilterChange(emptyHistoryFilter())} />}
    </Surface>
    <Surface style={styles.card}>
      <AppText variant="title">{t('historySummary')}</AppText>
      <AppText muted variant="caption">{t('historyScopeHelp')}</AppText>
      <View style={styles.stats}>{stats.map((stat) => <View key={stat.label} style={[styles.stat, { backgroundColor: colors.surfaceMuted }]}><AppText muted variant="caption">{stat.label}</AppText><AppText variant="title">{stat.value}</AppText></View>)}</View>
      {data.total.sets > 0 && <AppText muted variant="caption">{t('volumeHelp')}</AppText>}
      {data.total.cardioEntries > 0 && <AppText muted variant="caption">{t('historyDistanceCoverage', { recorded: data.total.recordedDistances, total: data.total.cardioEntries })}</AppText>}
    </Surface>
    <AppText variant="label" accessibilityLiveRegion="polite">{t('historyResultCount', { count: data.sessions.length })}</AppText>
    {!data.sessions.length && <Surface style={styles.card}><AppText muted>{t('historyNoResults')}</AppText><AppButton label={t('historyShowAll')} variant="secondary" onPress={() => onFilterChange({ ...emptyHistoryFilter(), range: 'ALL' })} /></Surface>}
    {data.sessions.slice(0, visibleCount).map((session) => {
      const total = historyItemTotals(session.items);
      const kind = trainingType(session.items);
      return <Surface key={session.workoutId} style={styles.card}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${session.name}, ${date(session.date)}`} accessibilityHint={t('workoutDetails')} onPress={() => router.push({ pathname: '/training-workout', params: { date: session.date } })} style={styles.card}>
          <View style={styles.row}><AppText muted variant="caption" style={styles.flex}>{date(session.date)} · {t(historyKindLabels[kind])}</AppText><Ionicons name="chevron-forward" size={20} color={colors.textMuted} /></View>
          <AppText variant="title">{session.name}</AppText>
          <AppText muted variant="caption" numberOfLines={2}>{session.items.map((item) => item.name).join(' · ')}</AppText>
          {total.sets > 0 && <AppText variant="caption">{t('historyStrengthSummary', { sets: number(total.sets), reps: number(total.reps), volume: number(total.volume) })}</AppText>}
          {total.cardioEntries > 0 && <>
            <AppText variant="caption">{t('totalCardio')}: {number(total.minutes)} {t('progressMinutes')}{total.distanceKm !== null ? ` · ${t('historyRecordedDistance')}: ${number(total.distanceKm)} km` : ''}</AppText>
            {total.recordedDistances < total.cardioEntries && <AppText muted variant="caption">{total.recordedDistances === 0 ? t('historyNoDistance') : t('historyDistanceCoverage', { recorded: total.recordedDistances, total: total.cardioEntries })}</AppText>}
          </>}
          {session.notes ? <AppText muted variant="caption" numberOfLines={2}>{session.notes}</AppText> : null}
        </Pressable>
        {!onVacation && session.date < today && <AppButton label={t('repeatWorkoutToday')} icon="play-outline" onPress={() => router.push({ pathname: '/training-workout', params: { date: todayKey(), sourceWorkoutId: session.workoutId } })} />}
        <AppButton label={t('programFromWorkout')} icon="copy-outline" variant="secondary" onPress={() => onCreateProgram(session)} />
      </Surface>;
    })}
    {data.sessions.length > visibleCount && <View style={styles.card}><AppText muted variant="caption">{t('historyShowing', { shown: visibleCount, total: data.sessions.length })}</AppText><AppButton label={t('historyShowMore')} variant="secondary" onPress={onShowMore} /></View>}
  </>;
}

const styles = StyleSheet.create({
  card: { gap: 12 }, choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  period: { flexDirection: 'row', alignItems: 'center', gap: 4 }, periodText: { flex: 1, textAlign: 'center' },
  arrow: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, stat: { flexBasis: '45%', flexGrow: 1, minWidth: 120, borderRadius: 12, padding: 12, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 }, flex: { flex: 1 },
});
