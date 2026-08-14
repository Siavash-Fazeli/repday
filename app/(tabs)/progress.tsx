import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createRepositories } from '@/database/repositories';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { GoalBar } from '@/features/progress/GoalBar';
import { calculateMonthStats, calculateWeekStats, calculateYearStats, PeriodStats } from '@/features/progress/statistics';
import { YearHeatmap } from '@/features/progress/YearHeatmap';
import { WorkoutEntry } from '@/types/domain';
import { startOfWeekKey, startOfYearKey, todayKey } from '@/utils/date';
import { useI18n } from '@/i18n/I18nContext';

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

function ExtraMetric({ label, value }: { label: string; value: string }) {
  return <View style={styles.extra}><AppText muted>{label}</AppText><AppText variant="label">{value}</AppText></View>;
}

export default function ProgressScreen() {
  const db = useSQLiteContext();
  const repositories = useMemo(() => createRepositories(db), [db]);
  const { selectedProfile } = useProfiles();
  const { locale, t } = useI18n();
  const [entries, setEntries] = useState<WorkoutEntry[]>([]);
  const today = todayKey();
  const year = Number(today.slice(0, 4));

  const load = useCallback(async () => {
    if (!selectedProfile) return;
    const start = startOfWeekKey(startOfYearKey(today));
    setEntries(await repositories.workouts.listRange(selectedProfile.id, start, today));
  }, [repositories, selectedProfile, today]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  if (!selectedProfile) return null;
  const week = calculateWeekStats(entries, selectedProfile.weeklyGoal, today);
  const month = calculateMonthStats(entries, selectedProfile.weeklyGoal, today);
  const yearStats = calculateYearStats(entries, selectedProfile.weeklyGoal, today);

  return (
    <Screen contentContainerStyle={styles.content}>
      {entries.length === 0 ? <EmptyState icon="stats-chart-outline" title={t('progressStarts')} message={t('progressStartsHelp')} /> : null}

      <View style={styles.section}>
        <AppText variant="title">{t('thisWeek')}</AppText>
        <Surface style={styles.card}>
          <Counts stats={week} />
          <GoalBar percentage={week.goalPercentage} label={t('dayGoal', { count: week.workoutDays, goal: week.goal })} />
        </Surface>
      </View>

      <View style={styles.section}>
        <AppText variant="title">{t('thisMonth')}</AppText>
        <Surface style={styles.card}>
          <Counts stats={month} />
          <GoalBar percentage={month.goalPercentage} label={t('proratedGoal', { count: month.workoutDays, goal: month.goal })} />
          <ExtraMetric label={t('averageWeek')} value={new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(month.averagePerWeek)} />
        </Surface>
      </View>

      <View style={styles.section}>
        <AppText variant="title">{t('thisYear')}</AppText>
        <Surface style={styles.card}>
          <Counts stats={yearStats} />
          <GoalBar percentage={yearStats.goalPercentage} label={t('proratedGoal', { count: yearStats.workoutDays, goal: yearStats.goal })} />
          <ExtraMetric label={t('averageWeek')} value={new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(yearStats.averagePerWeek)} />
          <ExtraMetric label={t('monthlyAverage')} value={new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(yearStats.monthlyAverage)} />
        </Surface>
      </View>

      <YearHeatmap entries={entries.filter((entry) => entry.date.startsWith(String(year)))} year={year} />
      <AppText variant="caption" muted style={styles.note}>{t('categoryNote')}</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 22, paddingBottom: 32 },
  section: { gap: 9 },
  card: { gap: 18 },
  counts: { flexDirection: 'row', alignItems: 'flex-end' },
  metric: { flex: 1, gap: 2 },
  extra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  note: { textAlign: 'center', paddingHorizontal: 18 },
});
