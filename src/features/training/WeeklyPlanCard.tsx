import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { formatDisplayDate, todayKey } from '@/utils/date';
import { TrainingProgram, TrainingSession } from './model';
import { WorkoutDraft } from './workoutDraft';
import { planForDate, plannedWorkoutLaunch, WeeklyPlanDay } from './weeklyPlan';

export function WeeklyPlanCard({ plan, programs, sessions, drafts, today, onVacation }: {
  plan: WeeklyPlanDay[]; programs: TrainingProgram[]; sessions: TrainingSession[]; drafts: WorkoutDraft[]; today: string; onVacation: boolean;
}) {
  const { t, locale } = useI18n();
  const { colors } = useAppTheme();
  const day = planForDate(plan, today);
  const program = programs.find((item) => item.id === day?.programId);
  const hasDraft = drafts.some((item) => item.date === today);
  const hasSession = sessions.some((item) => item.date === today);
  const launch = plannedWorkoutLaunch(today, program?.id ?? null, hasDraft, hasSession);
  const open = () => {
    // Re-read the local date at press time, including a midnight or time-zone change.
    const date = todayKey();
    const next = plannedWorkoutLaunch(date, planForDate(plan, date)?.programId ?? null, drafts.some((item) => item.date === date), sessions.some((item) => item.date === date));
    if (next) router.push({ pathname: '/training-workout', params: next.params });
  };
  return <Surface style={styles.card}>
    <View style={styles.row}><Ionicons name="calendar-outline" size={24} color={colors.primary} /><AppText variant="title" style={styles.flex}>{t('todayPlan')}</AppText></View>
    <AppText muted variant="caption">{formatDisplayDate(today, { weekday: 'long', day: 'numeric', month: 'long' }, locale)}</AppText>
    <AppText variant="title">{onVacation ? t('vacationDay') : program?.name ?? t(day?.programId === null ? 'plannedRest' : 'noPlanToday')}</AppText>
    {!onVacation && program && <AppText muted variant="caption">{t('plannedExerciseCount', { count: program.items.length })}</AppText>}
    {!onVacation && <AppText muted variant="caption">{t(hasDraft ? 'planDraftHint' : hasSession ? 'planSavedHint' : 'weeklyPlanShortHelp')}</AppText>}
    {!onVacation && launch && <AppButton label={t(launch.label)} icon={hasSession && !hasDraft ? 'document-text-outline' : 'play-outline'} onPress={open} />}
    <AppButton label={t('editWeeklyPlan')} icon="calendar-outline" variant="secondary" onPress={() => router.push('/training-plan')} />
  </Surface>;
}
const styles = StyleSheet.create({ card: { gap: 10 }, row: { flexDirection: 'row', alignItems: 'center', gap: 10 }, flex: { flex: 1 } });
