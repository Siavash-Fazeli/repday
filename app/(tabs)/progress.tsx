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

function Counts({ stats }: { stats: PeriodStats }) {
  return (
    <View style={styles.counts}>
      <View style={styles.metric}><AppText variant="heading">{stats.workoutDays}</AppText><AppText variant="caption" muted>Workout days</AppText></View>
      <View style={styles.metric}><AppText variant="title">{stats.strengthDays}</AppText><AppText variant="caption" muted>Strength</AppText></View>
      <View style={styles.metric}><AppText variant="title">{stats.cardioDays}</AppText><AppText variant="caption" muted>Cardio</AppText></View>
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
      {entries.length === 0 ? <EmptyState icon="stats-chart-outline" title="Your progress starts here" message="Start marking workout days to see your consistency build." /> : null}

      <View style={styles.section}>
        <AppText variant="title">This Week</AppText>
        <Surface style={styles.card}>
          <Counts stats={week} />
          <GoalBar percentage={week.goalPercentage} label={`${week.workoutDays} of ${week.goal} day goal`} />
        </Surface>
      </View>

      <View style={styles.section}>
        <AppText variant="title">This Month</AppText>
        <Surface style={styles.card}>
          <Counts stats={month} />
          <GoalBar percentage={month.goalPercentage} label={`${month.workoutDays} of ${month.goal} prorated goal`} />
          <ExtraMetric label="Average workouts per week" value={month.averagePerWeek.toFixed(1)} />
        </Surface>
      </View>

      <View style={styles.section}>
        <AppText variant="title">This Year</AppText>
        <Surface style={styles.card}>
          <Counts stats={yearStats} />
          <GoalBar percentage={yearStats.goalPercentage} label={`${yearStats.workoutDays} of ${yearStats.goal} prorated goal`} />
          <ExtraMetric label="Average workouts per week" value={yearStats.averagePerWeek.toFixed(1)} />
          <ExtraMetric label="Monthly average" value={yearStats.monthlyAverage.toFixed(1)} />
        </Surface>
      </View>

      <YearHeatmap entries={entries.filter((entry) => entry.date.startsWith(String(year)))} year={year} />
      <AppText variant="caption" muted style={styles.note}>Strength + Cardio counts once as a workout day, and once in each category.</AppText>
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
