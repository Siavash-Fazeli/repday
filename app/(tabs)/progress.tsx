import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createRepositories } from '@/database/repositories';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { GoalBar } from '@/features/progress/GoalBar';
import {
  boundsForPeriod,
  calculateProgressPeriodStats,
  isCurrentPeriod,
  PeriodStats,
  ProgressPeriod,
  shiftPeriod,
} from '@/features/progress/statistics';
import { YearHeatmap } from '@/features/progress/YearHeatmap';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { WeeklyGoalChange, WorkoutEntry } from '@/types/domain';
import { formatDisplayDate, formatMonth, todayKey } from '@/utils/date';

const PERIODS: { value: ProgressPeriod; label: 'weekPeriod' | 'monthPeriod' | 'yearPeriod' }[] = [
  { value: 'week', label: 'weekPeriod' },
  { value: 'month', label: 'monthPeriod' },
  { value: 'year', label: 'yearPeriod' },
];

function Counts({ stats }: { stats: PeriodStats }) {
  const { t } = useI18n();
  return (
    <View style={styles.counts}>
      <View style={styles.metric}><AppText variant="heading">{stats.workoutDays}</AppText><AppText variant="caption" muted>{t('workoutDays')}</AppText></View>
      <View style={styles.metric}><AppText variant="title">{stats.strengthDays}</AppText><AppText variant="caption" muted>{t('strength')}</AppText></View>
      <View style={styles.metric}><AppText variant="title">{stats.cardioDays}</AppText><AppText variant="caption" muted>{t('cardio')}</AppText></View>
    </View>
  );
}

function ExtraMetric({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.extra}>
      <AppText muted style={styles.extraLabel}>{label}</AppText>
      <AppText variant="label" style={[styles.extraValue, valueColor ? { color: valueColor } : undefined]}>{value}</AppText>
    </View>
  );
}

function formatPeriodLabel(period: ProgressPeriod, anchorDate: string, locale: string): string {
  const bounds = boundsForPeriod(period, anchorDate);
  if (period === 'month') return formatMonth(bounds.start.slice(0, 7), locale);
  if (period === 'year') return bounds.start.slice(0, 4);
  const start = formatDisplayDate(bounds.start, { day: 'numeric', month: 'short' }, locale);
  const end = formatDisplayDate(bounds.end, { day: 'numeric', month: 'short', year: 'numeric' }, locale);
  return `${start} – ${end}`;
}

export default function ProgressScreen() {
  const db = useSQLiteContext();
  const repositories = useMemo(() => createRepositories(db), [db]);
  const { selectedProfile } = useProfiles();
  const { colors, radius } = useAppTheme();
  const { locale, t } = useI18n();
  const today = todayKey();
  const [snapshot, setSnapshot] = useState<{
    profileId: string | null;
    entries: WorkoutEntry[];
    goalHistory: WeeklyGoalChange[];
  }>({ profileId: null, entries: [], goalHistory: [] });
  const [period, setPeriod] = useState<ProgressPeriod>('week');
  const [anchorDate, setAnchorDate] = useState(today);
  const [showExplanation, setShowExplanation] = useState(false);

  useFocusEffect(useCallback(() => {
    if (!selectedProfile) return undefined;
    let cancelled = false;
    const profileId = selectedProfile.id;
    void Promise.all([
      repositories.workouts.listForProfile(profileId),
      repositories.weeklyGoals.list(profileId),
    ]).then(([entries, goalHistory]) => {
      if (!cancelled) setSnapshot({ profileId, entries, goalHistory });
    });
    return () => {
      cancelled = true;
    };
  }, [repositories, selectedProfile]));

  if (!selectedProfile) return null;
  if (snapshot.profileId !== selectedProfile.id) {
    return <Screen contentContainerStyle={styles.loading}><ActivityIndicator color={colors.primary} /></Screen>;
  }
  const entries = snapshot.entries;
  const goalHistory = snapshot.goalHistory;

  const stats = calculateProgressPeriodStats(
    entries,
    selectedProfile.weeklyGoal,
    goalHistory,
    period,
    anchorDate,
    selectedProfile.trackingStartDate,
    today,
  );
  const previousAnchor = shiftPeriod(period, anchorDate, -1);
  const nextAnchor = shiftPeriod(period, anchorDate, 1);
  const previousBounds = boundsForPeriod(period, previousAnchor);
  const nextBounds = boundsForPeriod(period, nextAnchor);
  const canGoPrevious = previousBounds.end >= selectedProfile.trackingStartDate;
  const canGoNext = nextBounds.start <= today;
  const viewingCurrent = isCurrentPeriod(period, anchorDate, today);
  const number = (value: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
  const paceText = stats.paceDifference === 0
    ? t('onPace')
    : stats.paceDifference > 0
      ? t('aheadOfPace', { count: stats.paceDifference })
      : t('behindPace', { count: Math.abs(stats.paceDifference) });
  const paceColor = stats.paceDifference >= 0 ? colors.success : colors.warning;

  const selectPeriod = (nextPeriod: ProgressPeriod) => {
    setPeriod(nextPeriod);
    setAnchorDate(today);
    void Haptics.selectionAsync();
  };

  const navigate = (nextAnchorDate: string) => {
    setAnchorDate(nextAnchorDate);
    void Haptics.selectionAsync();
  };

  return (
    <Screen contentContainerStyle={styles.content}>
      <View style={[styles.segmented, { backgroundColor: colors.surfaceMuted, borderRadius: radius.pill }]}>
        {PERIODS.map((item) => {
          const selected = item.value === period;
          return (
            <Pressable
              key={item.value}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => selectPeriod(item.value)}
              style={({ pressed }) => [
                styles.segment,
                { borderRadius: radius.pill, backgroundColor: selected ? colors.surface : 'transparent', opacity: pressed ? 0.72 : 1 },
              ]}
            >
              <AppText variant="label" style={selected ? { color: colors.primary } : undefined}>{t(item.label)}</AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.periodNavigation}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('previousPeriod')}
          accessibilityState={{ disabled: !canGoPrevious }}
          disabled={!canGoPrevious}
          onPress={() => navigate(previousAnchor)}
          style={({ pressed }) => [styles.arrow, { opacity: !canGoPrevious ? 0.25 : pressed ? 0.55 : 1 }]}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <View style={styles.periodTitle}>
          <AppText variant="title" style={styles.center}>{formatPeriodLabel(period, anchorDate, locale)}</AppText>
          {!viewingCurrent ? (
            <Pressable accessibilityRole="button" onPress={() => navigate(today)} hitSlop={8}>
              <AppText variant="caption" style={{ color: colors.primary }}>{t('backToCurrent')}</AppText>
            </Pressable>
          ) : null}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('nextPeriod')}
          accessibilityState={{ disabled: !canGoNext }}
          disabled={!canGoNext}
          onPress={() => navigate(nextAnchor)}
          style={({ pressed }) => [styles.arrow, { opacity: !canGoNext ? 0.25 : pressed ? 0.55 : 1 }]}
        >
          <Ionicons name="chevron-forward" size={24} color={colors.text} />
        </Pressable>
      </View>

      {stats.active ? (
        <Surface style={styles.card}>
          {stats.activeStart && stats.activeStart > stats.periodStart ? (
            <AppText variant="caption" muted>
              {t('trackingStarts', { date: formatDisplayDate(stats.activeStart, { day: 'numeric', month: 'long', year: 'numeric' }, locale) })}
            </AppText>
          ) : null}
          <Counts stats={stats} />
          <GoalBar
            percentage={stats.goalPercentage}
            label={t('periodGoalProgress', { count: stats.workoutDays, goal: stats.totalGoal })}
          />
          <View style={[styles.details, { borderTopColor: colors.border }]}>
            <ExtraMetric label={t('goalRemaining')} value={number(stats.remainingGoal)} />
            {stats.current ? <ExtraMetric label={t('calendarDaysRemaining')} value={number(stats.remainingCalendarDays)} /> : null}
            {stats.current ? <ExtraMetric label={t('expectedByToday')} value={number(stats.paceGoal)} /> : null}
            <ExtraMetric label={t('paceStatus')} value={paceText} valueColor={paceColor} />
            {period !== 'week' ? <ExtraMetric label={t('weeklyPace')} value={number(stats.averagePerWeek)} /> : null}
          </View>
        </Surface>
      ) : (
        <Surface style={styles.inactiveCard}>
          <Ionicons name="time-outline" size={28} color={colors.textMuted} />
          <AppText muted style={styles.center}>{t('periodNotTracked')}</AppText>
        </Surface>
      )}

      {period === 'year' && stats.active ? (
        <YearHeatmap
          entries={entries.filter((entry) => entry.date.startsWith(stats.periodStart.slice(0, 4)))}
          year={Number(stats.periodStart.slice(0, 4))}
          trackingStartDate={selectedProfile.trackingStartDate}
        />
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: showExplanation }}
        onPress={() => setShowExplanation((current) => !current)}
        style={({ pressed }) => [styles.explanationToggle, { opacity: pressed ? 0.65 : 1 }]}
      >
        <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
        <AppText variant="label" style={{ color: colors.primary }}>{showExplanation ? t('hideExplanation') : t('showExplanation')}</AppText>
        <Ionicons name={showExplanation ? 'chevron-up' : 'chevron-down'} size={18} color={colors.primary} />
      </Pressable>
      {showExplanation ? (
        <Surface style={styles.explanation}>
          <AppText variant="label">{t('progressExplanationTitle')}</AppText>
          <AppText muted>{t('progressExplanation')}</AppText>
          <AppText variant="caption" muted>{t('categoryNote')}</AppText>
        </Surface>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 32 },
  loading: { alignItems: 'center', justifyContent: 'center' },
  segmented: { flexDirection: 'row', padding: 4 },
  segment: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  periodNavigation: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  periodTitle: { flex: 1, alignItems: 'center', gap: 2 },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  card: { gap: 18 },
  counts: { flexDirection: 'row', alignItems: 'flex-end' },
  metric: { flex: 1, gap: 2 },
  details: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 14, gap: 12 },
  extra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  extraLabel: { flex: 1 },
  extraValue: { flexShrink: 0, textAlign: 'right' },
  inactiveCard: { minHeight: 170, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 28 },
  explanationToggle: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  explanation: { gap: 8 },
});
