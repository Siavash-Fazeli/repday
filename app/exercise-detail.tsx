import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Linking, StyleSheet, View } from 'react-native';
import { Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createTrainingRepository } from '@/database/trainingRepository';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { bestSet, builtinExercises, Exercise, exerciseHistory, TrainingSession } from '@/features/training/model';
import { exerciseGuide } from '@/features/training/guides';
import { ExerciseVisualGuide } from '@/features/training/ExerciseVisualGuide';
import { ExerciseImageGuide } from '@/features/training/ExerciseImageGuide';
import { exerciseMotion } from '@/features/training/motion/catalog';
import { exerciseIllustration } from '@/features/training/exerciseIllustrations';
import { expandedExercise } from '@/features/training/expandedExercises';
import { equipmentLabels, muscleLabels } from '@/features/training/exerciseCatalog';
import { ExerciseProgressChart } from '@/features/training/ExerciseProgressChart';
import { ExercisePicker } from '@/features/training/ExercisePicker';
import { TrainingSummary } from '@/features/training/TrainingSummary';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { formatDisplayDate } from '@/utils/date';

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { selectedProfile } = useProfiles();
  return selectedProfile ? <ExerciseDetail key={`${selectedProfile.id}:${id}`} id={id} profileId={selectedProfile.id} /> : null;
}
function ExerciseDetail({ id, profileId }: { id: string; profileId: string }) {
  const db = useSQLiteContext();
  const repository = useMemo(() => createTrainingRepository(db), [db]);
  const { language, locale, t } = useI18n();
  const { colors } = useAppTheme();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);
  const [favoriteError, setFavoriteError] = useState(false);
  const [editing, setEditing] = useState(false);
  useFocusEffect(useCallback(() => {
    let active = true;
    void Promise.all([repository.exercises(profileId), repository.sessions(profileId), repository.favorites(profileId)]).then(([custom, history, favorites]) => {
      if (!active) return;
      setExercise([...builtinExercises(language), ...custom].find((e) => e.id === id) ?? null); setSessions(history); setFavorite(favorites.some((item) => item.exerciseId === id)); setFailed(false);
    }).catch(() => { if (active) setFailed(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, language, profileId, repository]));
  const toggleFavorite = async () => {
    if (savingFavorite) return;
    setSavingFavorite(true); setFavoriteError(false);
    try { await repository.setFavorite(profileId, id, !favorite); setFavorite(!favorite); }
    catch { setFavoriteError(true); }
    finally { setSavingFavorite(false); }
  };
  if (loading) return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
  if (!exercise || failed) return <Screen><AppText>{t('tryAgain')}</AppText></Screen>;
  const guide = exerciseGuide(exercise.id, language);
  const expanded = expandedExercise(exercise.id);
  const motion = exerciseMotion(exercise.id);
  const illustrations = exerciseIllustration(exercise.id);
  const history = exerciseHistory(sessions, exercise.id);
  const best = bestSet(sessions, exercise.id);
  return <Screen contentContainerStyle={styles.content}>
    <Stack.Screen options={{ title: exercise.name }} />
    <AppText variant="heading">{exercise.name}</AppText>
    <AppText muted>{t(exercise.kind === 'STRENGTH' ? 'strength' : 'cardio')} · {t('savedLocally')}</AppText>
    {exercise.muscleGroup && <AppText muted variant="caption">{t('primaryMuscle')}: {t(muscleLabels[exercise.muscleGroup])}</AppText>}
    <AppButton label={t(favorite ? 'removeFavorite' : 'addFavorite')} icon={favorite ? 'star' : 'star-outline'} variant="secondary" loading={savingFavorite} onPress={() => void toggleFavorite()} />
    {favoriteError && <AppText>{t('tryAgain')}</AppText>}
    {exercise.profileId === profileId && <AppButton label={t('editExercise')} icon="create-outline" variant="ghost" onPress={() => setEditing(true)} />}
    {motion && <ExerciseVisualGuide id={exercise.id} name={exercise.name}
      motion={motion} cue={expanded?.cue ?? guide?.tip} equipment={expanded?.equipment} />}
    {expanded && illustrations && <ExerciseImageGuide name={exercise.name} illustration={illustrations} />}
    {!expanded && <Surface style={styles.card}>
      <AppText variant="title">{t('howTo')}</AppText>
      {guide ? <>
        <AppText muted>{t('equipment')}: {guide.equipment}</AppText>
        {guide.steps.map((step, index) => <View key={step} style={styles.step}><View style={[styles.number, { backgroundColor: colors.primarySoft }]}><AppText style={{ color: colors.primary }}>{index + 1}</AppText></View><AppText style={styles.copy}>{step}</AppText></View>)}
        <AppText variant="label">{t('techniqueTips')}</AppText><AppText muted>{guide.tip}</AppText>
        <AppButton label={t('guideSource')} variant="ghost" icon="open-outline" onPress={() => void Linking.openURL(guide.source).catch(() => Alert.alert(t('error'), t('tryAgain')))} />
      </> : <>
        {!!exercise.equipment?.length && <AppText muted>{t('equipment')}: {exercise.equipment.map((item) => t(equipmentLabels[item])).join(' · ')}</AppText>}
        <AppText muted>{exercise.instructions || t('noInstructions')}</AppText>
      </>}
      <AppText variant="caption" muted>{t('techniqueHelp')}</AppText>
    </Surface>}
    {history[0] ? <Surface style={[styles.card, { backgroundColor: colors.primarySoft }]}><AppText variant="label">{t('lastPerformance')}</AppText><AppText muted>{formatDisplayDate(history[0].date, undefined, locale)}</AppText><TrainingSummary item={history[0].item} /></Surface> : <AppText muted>{t('noExerciseHistory')}</AppText>}
    {best && <Surface style={styles.card}><AppText variant="label">{t('bestWeight')}</AppText><AppText variant="heading">{best.weightKg.toLocaleString(locale)} kg × {best.reps}</AppText></Surface>}
    <ExerciseProgressChart exercise={exercise} sessions={sessions} />
    {history.length > 0 && <AppText variant="title">{t('history')}</AppText>}
    {history.map(({ date, item }) => <Surface key={date} style={styles.card}><AppText variant="label">{formatDisplayDate(date, undefined, locale)}</AppText><TrainingSummary item={item} /></Surface>)}
    {editing && <ExercisePicker editingExercise={exercise} exercises={[]} excluded={[]} profileId={profileId} onClose={() => setEditing(false)} onSelect={(updated) => { setExercise(updated); setEditing(false); }} />}
  </Screen>;
}
const styles = StyleSheet.create({ content: { gap: 16, paddingBottom: 32 }, card: { gap: 12 }, step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' }, number: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, copy: { flex: 1 } });
