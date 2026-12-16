import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { AppText } from '@/components/AppText';
import { AppButton } from '@/components/AppButton';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createRepositories } from '@/database/repositories';
import { createVacationRepository } from '@/database/vacationRepository';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { ActivityChart } from '@/features/progress/ActivityChart';
import { GoalDial } from '@/features/progress/GoalDial';
import {
  boundsForPeriod,
  calculateProgressPeriodStats,
  isCurrentPeriod,
  PeriodStats,
  ProgressPeriod,
  shiftPeriod,
} from '@/features/progress/statistics';
import { YearHeatmap } from '@/features/progress/YearHeatmap';
import { Vacation, vacationDateSet } from '@/features/vacations/vacations';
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
  const { colors, radius } = useAppTheme();
  const metrics = [
    { value: stats.workoutDays, label: t('workoutDays'), icon: 'flame-outline' as const, color: colors.primary, background: colors.primarySoft },
    { value: stats.strengthDays, label: t('strength'), icon: 'barbell-outline' as const, color: colors.strength, background: `${colors.strength}18` },
    { value: stats.cardioDays, label: t('cardio'), icon: 'heart-outline' as const, color: colors.cardio, background: `${colors.cardio}18` },
  ];
  return (
    <View style={styles.counts}>
      {metrics.map((metric) => (
        <View key={metric.label} style={[styles.metric, { backgroundColor: metric.background, borderRadius: radius.md }]}>
          <Ionicons name={metric.icon} size={20} color={metric.color} />
          <AppText variant="title" style={{ color: metric.color }}>{metric.value}</AppText>
          <AppText variant="caption" numberOfLines={2} style={{ color: metric.color }}>{metric.label}</AppText>
        </View>
      ))}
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
  const vacationRepository = useMemo(() => createVacationRepository(db), [db]);
  const { selectedProfile } = useProfiles();
  const { colors, radius } = useAppTheme();
  const { locale, t } = useI18n();
  const today = todayKey();
  const [snapshot, setSnapshot] = useState<{
    profileId: string | null;
    entries: WorkoutEntry[];
    goalHistory: WeeklyGoalChange[];
    vacations: Vacation[];
    loadAttempt: number;
  }>({ profileId: null, entries: [], goalHistory: [], vacations: [], loadAttempt: 0 });
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [period, setPeriod] = useState<ProgressPeriod>('week');
  const [anchorDate, setAnchorDate] = useState(today);
  const [showExplanation, setShowExplanation] = useState(false);

  useFocusEffect(useCallback(() => {
    if (!selectedProfile) return undefined;
    let cancelled = false;
    const profileId = selectedProfile.id;
    setLoadError(false);
    void Promise.all([
      repositories.workouts.listForProfile(profileId),
      repositories.weeklyGoals.list(profileId),
      vacationRepository.list(profileId),
    ]).then(([entries, goalHistory, vacations]) => {
      if (!cancelled) setSnapshot({ profileId, entries, goalHistory, vacations, loadAttempt });
    }).catch(() => { if (!cancelled) setLoadError(true); });
    return () => {
      cancelled = true;
    };
  }, [loadAttempt, repositories, selectedProfile, vacationRepository]));

  if (!selectedProfile) return null;
  if (loadError) return <Screen contentContainerStyle={styles.loading}><AppButton label={t('tryAgain')} onPress={() => setLoadAttempt((value) => value + 1)} /></Screen>;
  if (snapshot.profileId !== selectedProfile.id || snapshot.loadAttempt !== loadAttempt) {
    return <Screen contentContainerStyle={styles.loading}><ActivityIndicator color={colors.primary} /></Screen>;
  }
  const entries = snapshot.entries;
  const goalHistory = snapshot.goalHistory;
  const bounds = boundsForPeriod(period, anchorDate);
  const vacationDates = vacationDateSet(snapshot.vacations, bounds.start, bounds.end);
  const eligibleEntries = entries.filter((entry) => !vacationDates.has(entry.date));

  const stats = calculateProgressPeriodStats(
    entries,
    selectedProfile.weeklyGoal,
    goalHistory,
    period,
    anchorDate,
    selectedProfile.trackingStartDate,
    today,
    vacationDates,
  );
  const activeStart = stats.activeStart;
  const excludedDays = activeStart ? [...vacationDates].filter((date) => date >= activeStart).length : 0;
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

      <AppButton label={t('vacationManage')} icon="sunny-outline" variant="secondary" onPress={() => router.push({ pathname: '/vacations', params: { date: anchorDate } })} />

      {stats.active && stats.totalGoal === 0 ? (
        <Surface style={styles.card}>
          <AppText variant="label">{t('vacationEntirePeriod')}</AppText>
          <ExtraMetric label={t('vacationInPeriod')} value={number(excludedDays)} />
        </Surface>
      ) : stats.active ? (
        <Surface style={styles.card}>
          {stats.activeStart && stats.activeStart > stats.periodStart ? (
            <AppText variant="caption" muted>
              {t('trackingStarts', { date: formatDisplayDate(stats.activeStart, { day: 'numeric', month: 'long', year: 'numeric' }, locale) })}
            </AppText>
          ) : null}
          <View style={styles.heroRow}>
            <GoalDial
              percentage={stats.goalPercentage}
              pacePercentage={stats.totalGoal > 0 ? Math.round((stats.paceGoal / stats.totalGoal) * 100) : 0}
              workoutDays={stats.workoutDays}
              goal={stats.totalGoal}
              accessibilityLabel={t('periodGoalProgress', { count: stats.workoutDays, goal: stats.totalGoal })}
            />
            <View style={styles.heroCopy}>
              <View style={[styles.pacePill, { backgroundColor: `${paceColor}18`, borderColor: `${paceColor}55`, borderRadius: radius.pill }]}>
                <Ionicons name={stats.paceDifference >= 0 ? 'trending-up' : 'trending-down'} size={17} color={paceColor} />
                <AppText variant="caption" style={{ color: paceColor, fontWeight: '700', flexShrink: 1 }}>{paceText}</AppText>
              </View>
              <AppText variant="label">{t('periodGoalProgress', { count: stats.workoutDays, goal: stats.totalGoal })}</AppText>
              {stats.current ? <AppText variant="caption" muted>{t('expectedByToday')}: {number(stats.paceGoal)}</AppText> : null}
            </View>
          </View>
          <Counts stats={stats} />
          <View style={[styles.details, { borderTopColor: colors.border }]}>
            <ExtraMetric label={t('goalRemaining')} value={number(stats.remainingGoal)} />
            {stats.current ? <ExtraMetric label={t(excludedDays ? 'vacationDaysAvailable' : 'calendarDaysRemaining')} value={number(stats.remainingCalendarDays)} /> : null}
            {excludedDays > 0 ? <ExtraMetric label={t('vacationInPeriod')} value={number(excludedDays)} /> : null}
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

      {stats.active ? (
        <ActivityChart
          entries={eligibleEntries}
          vacationDates={vacationDates}
          period={period}
          periodStart={stats.periodStart}
          periodEnd={stats.periodEnd}
          trackingStart={selectedProfile.trackingStartDate}
          today={today}
        />
      ) : null}

      {period === 'year' && stats.active ? (
        <YearHeatmap
          entries={eligibleEntries.filter((entry) => entry.date.startsWith(stats.periodStart.slice(0, 4)))}
          vacationDates={vacationDates}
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
          <AppText variant="caption" muted>{t('vacationEffect')}</AppText>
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
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  heroCopy: { flex: 1, gap: 9 },
  pacePill: { alignSelf: 'flex-start', minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6 },
  counts: { flexDirection: 'row', gap: 8 },
  metric: { flex: 1, minWidth: 0, minHeight: 92, justifyContent: 'center', gap: 2, paddingHorizontal: 10, paddingVertical: 10 },
  details: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 14, gap: 12 },
  extra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  extraLabel: { flex: 1 },
  extraValue: { flexShrink: 0, textAlign: 'right' },
  inactiveCard: { minHeight: 170, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 28 },
  explanationToggle: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  explanation: { gap: 8 },
});
