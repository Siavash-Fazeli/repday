import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createTrainingRepository } from '@/database/trainingRepository';
import { createWorkoutDraftRepository } from '@/database/workoutDraftRepository';
import { createVacationRepository } from '@/database/vacationRepository';
import { WorkoutDraft } from '@/features/training/workoutDraft';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { builtinExercises, Exercise, exerciseHistory, TrainingProgram, TrainingSession } from '@/features/training/model';
import { emptyExerciseFilter, EXERCISE_PAGE_SIZE, filterExercises, muscleLabels } from '@/features/training/exerciseCatalog';
import { exerciseIllustration } from '@/features/training/exerciseIllustrations';
import { ExerciseFilters } from '@/features/training/ExerciseFilters';
import { ExercisePicker } from '@/features/training/ExercisePicker';
import { TrainingSummary } from '@/features/training/TrainingSummary';
import { TrainingHistory } from '@/features/training/TrainingHistory';
import { emptyHistoryFilter } from '@/features/training/history';
import { DeleteProgramDialog } from '@/features/training/DeleteProgramDialog';
import { DuplicateProgramDialog } from '@/features/training/DuplicateProgramDialog';
import { ProgramFromWorkoutDialog } from '@/features/training/ProgramFromWorkoutDialog';
import { WeeklyPlanCard } from '@/features/training/WeeklyPlanCard';
import { WeeklyPlanDay } from '@/features/training/weeklyPlan';
import { useLocalToday } from '@/features/training/useLocalToday';
import { Vacation } from '@/features/vacations/vacations';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { formatDisplayDate, todayKey } from '@/utils/date';

export default function TrainingScreen() {
  const { selectedProfile } = useProfiles();
  return selectedProfile ? <TrainingHome key={selectedProfile.id} profileId={selectedProfile.id} /> : null;
}
function TrainingHome({ profileId }: { profileId: string }) {
  const db = useSQLiteContext();
  const repository = useMemo(() => createTrainingRepository(db), [db]);
  const draftRepository = useMemo(() => createWorkoutDraftRepository(db), [db]);
  const vacationRepository = useMemo(() => createVacationRepository(db), [db]);
  const { language, locale, t } = useI18n();
  const { colors } = useAppTheme();
  const date = useLocalToday();
  const [section, setSection] = useState<'programs' | 'exercises' | 'history'>('programs');
  const [programs, setPrograms] = useState<TrainingProgram[]>([]);
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [drafts, setDrafts] = useState<WorkoutDraft[]>([]);
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filter, setFilter] = useState(emptyExerciseFilter);
  const [exerciseLimit, setExerciseLimit] = useState(EXERCISE_PAGE_SIZE);
  const [historyFilter, setHistoryFilter] = useState(emptyHistoryFilter);
  const [historyLimit, setHistoryLimit] = useState(20);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlanDay[]>([]);
  const [deletingProgram, setDeletingProgram] = useState<TrainingProgram | null>(null);
  const [copyingProgram, setCopyingProgram] = useState<TrainingProgram | null>(null);
  const [programSource, setProgramSource] = useState<TrainingSession | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [picker, setPicker] = useState(false);
  const load = useCallback(async (active: () => boolean = () => true) => {
    try {
      const [p, s, e, d, f, w, ranges] = await Promise.all([repository.programs(profileId), repository.sessions(profileId), repository.exercises(profileId), draftRepository.list(profileId), repository.favorites(profileId), repository.weeklyPlan(profileId), vacationRepository.list(profileId)]);
      if (active()) { setPrograms(p); setSessions(s); setDrafts(d); setExercises([...builtinExercises(language), ...e]); setFavorites(f.map((item) => item.exerciseId)); setWeeklyPlan(w); setVacations(ranges); setError(false); }
    } catch { if (active()) setError(true); }
    finally { if (active()) setLoading(false); }
  }, [draftRepository, language, profileId, repository, vacationRepository]);
  useFocusEffect(useCallback(() => { let active = true; void load(() => active); return () => { active = false; }; }, [load]));
  const removeProgram = async () => {
    if (!deletingProgram || deleting) return;
    setDeleting(true); setDeleteError(false);
    try { await repository.removeProgram(profileId, deletingProgram.id); setDeletingProgram(null); await load(); }
    catch { setDeleteError(true); }
    finally { setDeleting(false); }
  };
  const visible = filterExercises(exercises, filter, favorites, locale).sort((a, b) => a.name.localeCompare(b.name, locale));
  const today = sessions.find((session) => session.date === date);
  const isVacation = (day: string) => vacations.some((range) => day >= range.startDate && day <= range.endDate);
  const onVacation = isVacation(date);
  return <Screen contentContainerStyle={styles.content}>
    <Surface style={[styles.hero, { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft }]}>
      <View style={styles.row}><Ionicons name="barbell-outline" size={28} color={colors.primary} /><AppText variant="caption" style={{ color: colors.primary }}>{t('savedLocally')}</AppText></View>
      <AppText variant="heading">{t('training')}</AppText>
      <AppText muted>{t('trainingIntro')}</AppText>
      {onVacation ? <AppText variant="label" style={{ color: colors.primary }}>{t('vacationDay')}</AppText>
        : <AppButton label={today ? t('workoutDetails') : t('logWorkout')} icon="add" disabled={loading} onPress={() => router.push({ pathname: '/training-workout', params: { date: todayKey() } })} />}
    </Surface>
    <View style={[styles.tabs, { backgroundColor: colors.surfaceMuted }]}>{(['programs', 'exercises', 'history'] as const).map((key) => <Pressable key={key} accessibilityRole="tab" aria-selected={key === section} onPress={() => setSection(key)} style={[styles.tab, key === section && { backgroundColor: colors.surface }]}><AppText variant="label" style={{ color: key === section ? colors.primary : colors.textMuted }}>{t(key)}</AppText></Pressable>)}</View>
    {loading ? <ActivityIndicator color={colors.primary} /> : error ? <><AppText>{t('tryAgain')}</AppText><AppButton label={t('tryAgain')} onPress={() => void load()} /></> : <>
      {drafts.length > 0 && <Surface style={styles.card}>
        <AppText variant="title">{t('unfinishedWorkouts')}</AppText>
        {drafts.map((draft) => <View key={draft.date} style={styles.card}>
          <AppText variant="label">{draft.name || t('workout')} · {formatDisplayDate(draft.date, undefined, locale)}</AppText>
          {isVacation(draft.date) ? <AppText muted variant="caption">{t('vacationDay')}</AppText>
            : <AppButton label={t('resumeWorkout')} icon="play-outline" variant="secondary" onPress={() => router.push({ pathname: '/training-workout', params: { date: draft.date } })} />}
        </View>)}
      </Surface>}
      {section === 'programs' && <>
        <WeeklyPlanCard plan={weeklyPlan} programs={programs} sessions={sessions} drafts={drafts} today={date} onVacation={onVacation} />
        <AppButton label={t('newProgram')} variant="secondary" icon="add-circle-outline" onPress={() => router.push('/training-program')} />
        {!programs.length && <Surface><AppText muted>{t('noPrograms')}</AppText></Surface>}
        {programs.map((program) => <Surface key={program.id} style={styles.card}>
          <View style={styles.row}><AppText variant="title" style={styles.flex}>{program.name}</AppText><Pressable accessibilityRole="button" accessibilityLabel={`${t('delete')}: ${program.name}`} style={styles.icon} onPress={() => { setDeletingProgram(program); setDeleteError(false); }}><Ionicons name="trash-outline" size={20} color={colors.textMuted} /></Pressable></View>
          <AppText muted variant="caption">{program.items.map((item) => exercises.find((e) => e.id === item.exerciseId)?.name ?? item.name).join(' · ')}</AppText>
          {!onVacation && <AppButton label={t(today ? 'workoutDetails' : 'useProgram')} icon="play-outline" onPress={() => router.push({ pathname: '/training-workout', params: { programId: program.id, date: todayKey() } })} />}
          <AppButton label={t('editProgram')} variant="ghost" onPress={() => router.push({ pathname: '/training-program', params: { id: program.id } })} />
          <AppButton label={t('duplicateProgram')} icon="copy-outline" variant="secondary" onPress={() => setCopyingProgram(program)} />
        </Surface>)}
      </>}
      {section === 'exercises' && <>
        <ExerciseFilters value={filter} onChange={(value) => { setFilter(value); setExerciseLimit(EXERCISE_PAGE_SIZE); }} />
        <AppButton label={t('customExercise')} icon="add" variant="ghost" onPress={() => setPicker(true)} />
        {!visible.length && <AppText muted>{t('noResults')}</AppText>}
        {visible.length > 0 && <AppText variant="caption" muted accessibilityLiveRegion="polite">
          {t('exerciseShowing', { shown: Math.min(exerciseLimit, visible.length), total: visible.length })}
        </AppText>}
        {visible.slice(0, exerciseLimit).map((exercise) => {
          const last = exerciseHistory(sessions, exercise.id)[0];
          const illustration = exerciseIllustration(exercise.id);
          return <Pressable key={exercise.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/exercise-detail', params: { id: exercise.id } })}>
            <Surface style={styles.card}><View style={styles.row}>
              {illustration ? <Image source={illustration.thumbnail} resizeMode="contain" accessible={false} style={styles.thumbnail} />
                : <View style={[styles.thumbnail, styles.thumbnailIcon, { backgroundColor: colors.surfaceMuted }]}>
                  <Ionicons name={exercise.kind === 'STRENGTH' ? 'barbell-outline' : 'pulse-outline'} size={24} color={exercise.kind === 'STRENGTH' ? colors.strength : colors.cardio} />
                </View>}
              <View style={styles.flex}><AppText variant="title">{exercise.name}</AppText><AppText variant="caption" muted>{exercise.muscleGroup ? `${t(muscleLabels[exercise.muscleGroup])} · ` : ''}{t('howTo')}</AppText></View>
              {favorites.includes(exercise.id) && <Ionicons name="star" accessibilityLabel={t('favoriteExercise')} size={20} color={colors.primary} />}
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </View>{last && <><AppText muted variant="caption">{t('lastPerformance')} · {formatDisplayDate(last.date, undefined, locale)}</AppText><TrainingSummary item={last.item} /></>}</Surface>
          </Pressable>;
        })}
        {visible.length > exerciseLimit && <AppButton label={t('exerciseShowMore')} variant="secondary"
          onPress={() => setExerciseLimit((limit) => limit + EXERCISE_PAGE_SIZE)} />}
      </>}
      {section === 'history' && <TrainingHistory sessions={sessions} exercises={exercises} today={date} onVacation={onVacation} filter={historyFilter}
        onFilterChange={(value) => { setHistoryFilter(value); setHistoryLimit(20); }} visibleCount={historyLimit} onShowMore={() => setHistoryLimit((limit) => limit + 20)} onCreateProgram={setProgramSource} />}
    </>}
    {picker && <ExercisePicker createOnly exercises={[]} profileId={profileId} excluded={[]} onClose={() => setPicker(false)} onSelect={(exercise) => { setPicker(false); void load(); router.push({ pathname: '/exercise-detail', params: { id: exercise.id } }); }} />}
    {deletingProgram && <DeleteProgramDialog name={deletingProgram.name} busy={deleting} error={deleteError} onCancel={() => setDeletingProgram(null)} onDelete={() => void removeProgram()} />}
    {copyingProgram && <DuplicateProgramDialog program={copyingProgram} profileId={profileId} onCancel={() => setCopyingProgram(null)} onCopied={(copy) => { setCopyingProgram(null); router.push({ pathname: '/training-program', params: { id: copy.id } }); }} />}
    {programSource && <ProgramFromWorkoutDialog session={programSource} exercises={exercises} profileId={profileId} onCancel={() => setProgramSource(null)} onCreated={(program) => { setProgramSource(null); router.push({ pathname: '/training-program', params: { id: program.id } }); }} />}
  </Screen>;
}
const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 32 }, hero: { gap: 12 }, card: { gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, flex: { flex: 1 },
  tabs: { flexDirection: 'row', borderRadius: 14, padding: 4 },
  tab: { flex: 1, minHeight: 48, justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  thumbnail: { width: 56, height: 52, borderRadius: 9, backgroundColor: '#171A20' },
  thumbnailIcon: { alignItems: 'center', justifyContent: 'center' },
});
