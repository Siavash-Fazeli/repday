import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useNavigation } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { FormField } from '@/components/FormField';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createTrainingRepository } from '@/database/trainingRepository';
import { createWorkoutDraftRepository } from '@/database/workoutDraftRepository';
import { createRepositories } from '@/database/repositories';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { useReminders } from '@/features/reminders/ReminderContext';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { formatDisplayDate, isDateKey, todayKey } from '@/utils/date';
import { createId } from '@/utils/id';
import { builtinExercises, Exercise, newTrainingItem, TrainingItem, TrainingSession, validItems } from './model';
import { fromDraft, ItemDraft, toDraft } from './draft';
import { ExercisePicker } from './ExercisePicker';
import { CopyFeedback, PreviousPerformanceCard } from './PreviousPerformanceCard';
import { copyPreviousValues, PreviousCopy, recentPerformances, undoPreviousCopy } from './previousPerformance';
import { defaultRestSettings, startRest } from './restTimer';
import { RestTimerCard } from './RestTimerCard';
import { useWorkoutAutosave } from './useWorkoutAutosave';
import { TrainingSummary } from './TrainingSummary';
import { createVacationRepository } from '@/database/vacationRepository';
import { VacationEntryError } from '@/features/vacations/vacations';
import { DiscardDraftDialog } from './DiscardDraftDialog';
import { RpeField } from './RpeField';
import { validRpe } from './effort';
import { CardioMetricsPreview } from './CardioMetricsPreview';
import { workoutProgress } from './workoutProgress';
import { WorkoutProgressCard, WorkoutSavePreview } from './WorkoutProgressCard';
import { RepeatWorkoutStart, repeatWorkoutStart } from './repeatWorkout';

function Check({ label, checked, onPress }: { label: string; checked: boolean; onPress: () => void }) {
  const { colors } = useAppTheme();
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} aria-checked={checked} onPress={onPress} style={styles.check}>
    <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={27} color={checked ? colors.primary : colors.textMuted} />
    <AppText variant="caption" style={{ flexShrink: 1 }}>{label}</AppText>
  </Pressable>;
}

export function TrainingEditor({ profileId, mode, id, programId, sourceWorkoutId, date: requestedDate }: {
  profileId: string; mode: 'program' | 'workout'; id?: string; programId?: string; sourceWorkoutId?: string; date?: string;
}) {
  const db = useSQLiteContext();
  const repository = useMemo(() => createTrainingRepository(db), [db]);
  const drafts = useMemo(() => createWorkoutDraftRepository(db), [db]);
  const vacations = useMemo(() => createVacationRepository(db), [db]);
  const [openedDate] = useState(todayKey);
  const date = requestedDate ?? openedDate;
  const { reloadProfiles } = useProfiles();
  const { refresh } = useReminders();
  const { language, locale, t } = useI18n();
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const isProgram = mode === 'program';
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<ItemDraft[]>([]);
  const progress = useMemo(() => workoutProgress(items), [items]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [referenceDates, setReferenceDates] = useState<Record<string, string>>({});
  const [previousCopies, setPreviousCopies] = useState<Record<string, PreviousCopy>>({});
  const [picker, setPicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [vacation, setVacation] = useState(false);
  const [error, setError] = useState('');
  const [initial, setInitial] = useState('');
  const [rest, setRest] = useState(defaultRestSettings);
  const [restored, setRestored] = useState(false);
  const [repeatStart, setRepeatStart] = useState<RepeatWorkoutStart | null>(null);
  const [discarding, setDiscarding] = useState(false);
  const [pendingExit, setPendingExit] = useState<(() => void) | null>(null);
  const leaving = useRef(false);
  const savingRef = useRef(false);
  const content = { name, notes, items, rest };
  const dirty = !loading && !loadError && initial !== JSON.stringify(content);
  const newTemplateWorkout = !loading && !loadError && !isProgram && (Boolean(programId) || repeatStart?.kind === 'new') && items.length > 0 && !sessions.some((session) => session.date === date);
  const keepDraft = !vacation && (dirty || newTemplateWorkout);
  const autosave = useWorkoutAutosave(drafts, profileId, date, !isProgram && !loading && !loadError && !vacation, keepDraft ? content : null);
  const goBack = () => { if (router.canGoBack()) router.back(); else router.replace('/(tabs)/training'); };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        if (!isProgram && (!isDateKey(date) || date > todayKey())) throw new Error('Invalid date');
        if (!isProgram && await vacations.containsDate(profileId, date)) {
          const history = await repository.sessions(profileId);
          if (active) { setSessions(history); setVacation(true); }
          return;
        }
        const [custom, history, programs, draft] = await Promise.all([repository.exercises(profileId), repository.sessions(profileId), repository.programs(profileId), isProgram ? null : drafts.get(profileId, date)]);
        if (!active) return;
        const existing = isProgram ? programs.find((p) => p.id === id) : history.find((s) => s.date === date);
        const template = programId ? programs.find((p) => p.id === programId) : undefined;
        if ((isProgram && id && !existing) || (programId && !template && !existing && !draft)) throw new Error('Not found');
        if (programId && sourceWorkoutId && !existing && !draft) throw new Error('Ambiguous workout source.');
        const library = [...builtinExercises(language), ...custom];
        const repeat = !isProgram && sourceWorkoutId ? repeatWorkoutStart(profileId, date, sourceWorkoutId, history, library, draft) : null;
        const repeatContent = repeat?.kind === 'new' ? repeat.content : null;
        // Never overwrite an existing day's log with a newly selected template.
        const source = existing ?? template;
        const nextName = repeatContent?.name ?? source?.name ?? (isProgram ? '' : t('workout'));
        const nextNotes = existing && 'notes' in existing ? existing.notes : '';
        // Resolve renamed exercises for program targets; saved logs and drafts keep their snapshots.
        const nextItems = repeatContent?.items ?? source?.items.map((item) => toDraft(isProgram || !existing
          ? { ...item, name: library.find((exercise) => exercise.id === item.exerciseId)?.name ?? item.name }
          : item, !isProgram && Boolean(existing))) ?? [];
        setName(draft?.name ?? nextName); setNotes(draft?.notes ?? nextNotes); setItems(draft?.items ?? nextItems);
        setRest(draft?.rest ?? repeatContent?.rest ?? defaultRestSettings()); setRestored(Boolean(draft)); setRepeatStart(repeat);
        setInitial(JSON.stringify({ name: nextName, notes: nextNotes, items: nextItems, rest: defaultRestSettings() }));
        setExercises(library); setSessions(history);
      } catch { if (active) setLoadError(true); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [date, drafts, id, isProgram, language, profileId, programId, sourceWorkoutId, repository, t, vacations]);

  useFocusEffect(useCallback(() => {
    if (loading || vacation) return;
    let active = true;
    // Refresh references after a guide/history visit without replacing in-progress inputs.
    void Promise.all([repository.exercises(profileId), repository.sessions(profileId), isProgram ? false : vacations.containsDate(profileId, date)]).then(([custom, history, blocked]) => {
      if (active) { setExercises([...builtinExercises(language), ...custom]); setSessions(history); setVacation(blocked); }
    }).catch(() => { if (active) setError(t('tryAgain')); });
    return () => { active = false; };
  }, [date, isProgram, language, loading, profileId, repository, t, vacation, vacations]));

  usePreventRemove(keepDraft || saving, ({ data }) => {
    if (leaving.current) { navigation.dispatch(data.action); return; }
    if (savingRef.current) return;
    if (!isProgram) {
      savingRef.current = true; setSaving(true);
      void autosave.flush().then(() => { leaving.current = true; navigation.dispatch(data.action); })
        .catch((cause) => {
          if (cause instanceof VacationEntryError) {
            leaving.current = true;
            navigation.dispatch(data.action);
          } else setError(t('draftSaveFailed'));
        })
        .finally(() => { savingRef.current = false; setSaving(false); });
      return;
    }
    setPendingExit(() => () => { leaving.current = true; navigation.dispatch(data.action); });
  });

  const update = (index: number, patch: Partial<ItemDraft>) => setItems((current) => current.map((item, i) => i === index ? { ...item, ...patch } : item));
  const copyPrevious = (index: number, source: TrainingItem, setIndex?: number) => {
    const before = items[index];
    if (!before) return;
    const after = copyPreviousValues(before, source, setIndex);
    if (after === before) return;
    setItems((current) => current.map((item) => item === before ? after : item));
    setPreviousCopies((current) => ({ ...current, [before.exerciseId]: { before, after, setIndex } }));
  };
  const undoCopy = (exerciseId: string) => setItems((current) => current.map((item) => item.exerciseId === exerciseId ? undoPreviousCopy(item, previousCopies[exerciseId]) : item));
  const move = (index: number, offset: number) => setItems((current) => {
    const next = [...current]; const item = next.splice(index, 1)[0];
    if (item) next.splice(index + offset, 0, item); return next;
  });
  const save = async () => {
    if (savingRef.current) return;
    const completed = fromDraft(items, isProgram).map((item) => isProgram
      ? { ...item, name: exercises.find((exercise) => exercise.id === item.exerciseId)?.name ?? item.name }
      : item);
    if (!completed.length) { setError(t(isProgram ? 'invalidTraining' : 'noCompletedEntries')); return; }
    if (completed.some((item) => item.sets.some((set) => set.rpe !== undefined && !validRpe(set.rpe)))) { setError(t('invalidRpe')); return; }
    if (!validItems(completed) || !name.trim() || name.trim().length > 80 || notes.length > 2000) { setError(t('invalidTraining')); return; }
    setError(''); setSaving(true); savingRef.current = true;
    try {
      if (isProgram) await repository.saveProgram({ id: id ?? createId('program'), profileId, name: name.trim(), items: completed });
      else await autosave.finish(() => repository.saveSession({ profileId, date, name: name.trim(), notes, items: completed }));
      leaving.current = true;
      goBack();
      void reloadProfiles().catch(() => undefined);
      if (!isProgram) void refresh().catch(() => undefined);
    } catch (cause) {
      if (cause instanceof VacationEntryError) setVacation(true);
      else setError(t('tryAgain'));
    }
    finally { setSaving(false); savingRef.current = false; }
  };
  const remove = () => Alert.alert(t('deleteWorkoutDetails'), t('irreversible'), [
    { text: t('cancel'), style: 'cancel' },
    { text: t('delete'), style: 'destructive', onPress: () => void (async () => {
      if (savingRef.current) return;
      savingRef.current = true; setSaving(true);
      try {
        await autosave.finish(() => createRepositories(db).workouts.removeForDate(profileId, date));
        leaving.current = true; goBack(); void refresh().catch(() => undefined);
      } catch { setError(t('tryAgain')); }
      finally { savingRef.current = false; setSaving(false); }
    })() },
  ]);
  const discardDraft = async () => {
    if (savingRef.current) return;
    savingRef.current = true; setSaving(true);
    try { await autosave.finish(() => drafts.remove(profileId, date)); leaving.current = true; setDiscarding(false); goBack(); }
    catch { setDiscarding(false); setError(t('tryAgain')); }
    finally { savingRef.current = false; setSaving(false); }
  };
  if (loading) return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
  const savedWorkout = vacation ? sessions.find((session) => session.date === date) : undefined;
  if (vacation) return <Screen contentContainerStyle={styles.content}>
    <AppText variant="title">{formatDisplayDate(date, undefined, locale)}</AppText>
    <AppText accessibilityRole="alert">{t('vacationEntryBlocked')}</AppText>
    {savedWorkout && <Surface style={styles.card}>
      <AppText variant="title">{savedWorkout.name}</AppText>
      {savedWorkout.notes ? <AppText muted>{savedWorkout.notes}</AppText> : null}
      {savedWorkout.items.map((item) => <View key={item.exerciseId}>
        <AppText variant="label">{item.name}</AppText>
        <TrainingSummary item={item} />
      </View>)}
    </Surface>}
    <AppButton label={t('back')} onPress={goBack} />
  </Screen>;
  if (loadError) return <Screen><AppText>{t(sourceWorkoutId ? 'repeatWorkoutUnavailable' : 'tryAgain')}</AppText><AppButton label={t('back')} onPress={goBack} /></Screen>;
  return <Screen contentContainerStyle={styles.content}>
    <View pointerEvents={saving ? 'none' : 'auto'} style={styles.content}>
      {!isProgram && <AppText variant="title">{formatDisplayDate(date, undefined, locale)}</AppText>}
      <AppText muted>{t(isProgram ? 'programHelp' : 'workoutHelp')}</AppText>
      {!isProgram && <>
        {restored && <AppText style={{ color: colors.primary }}>{t(repeatStart?.kind === 'draft' ? 'repeatWorkoutDraftKept' : 'draftRestored')}</AppText>}
        {repeatStart?.kind === 'saved' && <AppText style={{ color: colors.primary }}>{t('repeatWorkoutSavedKept')}</AppText>}
        {repeatStart?.kind === 'new' && <Surface style={styles.card}>
          <AppText variant="label">{t('repeatWorkoutSource', { date: formatDisplayDate(repeatStart.sourceDate, undefined, locale) })}</AppText>
          <AppText muted variant="caption">{t('repeatWorkoutHelp')}</AppText>
        </Surface>}
        <AppText variant="caption" muted>{t('draftHelp')}</AppText>
        {autosave.status !== 'idle' && <AppText variant="caption" accessibilityLiveRegion="polite" style={{ color: autosave.status === 'error' ? colors.danger : colors.textMuted }}>{t(autosave.status === 'error' ? 'draftSaveFailed' : autosave.status === 'saving' ? 'draftSaving' : 'draftSaved')}</AppText>}
        {autosave.status === 'error' && <AppButton label={t('tryAgain')} variant="secondary" onPress={() => void autosave.flush().catch(() => undefined)} />}
        <RestTimerCard value={rest} onChange={setRest} />
      </>}
      {programId && !restored && !sessions.some((s) => s.date === date) && <AppText style={{ color: colors.primary }}>{t('programTargets')}</AppText>}
      <FormField label={t(isProgram ? 'programName' : 'workoutName')} value={name} onChangeText={setName} maxLength={80} />
      {!isProgram && <WorkoutProgressCard progress={progress} />}
      {items.map((item, index) => {
        const history = recentPerformances(sessions, profileId, item, isProgram ? undefined : date);
        const previous = history.find((entry) => entry.date === referenceDates[item.exerciseId]) ?? history[0];
        const copy = previousCopies[item.exerciseId];
        const canUndo = undoPreviousCopy(item, copy) !== item;
        const itemName = isProgram ? exercises.find((exercise) => exercise.id === item.exerciseId)?.name ?? item.name : item.name;
        return <Surface key={item.exerciseId} style={styles.card}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${itemName}: ${t('howTo')}`} onPress={() => router.push({ pathname: '/exercise-detail', params: { id: item.exerciseId } })} style={styles.titleRow}>
            <View style={[styles.number, { backgroundColor: colors.primarySoft }]}><AppText style={{ color: colors.primary }}>{index + 1}</AppText></View>
            <View style={{ flex: 1 }}><AppText variant="title">{itemName}</AppText><AppText variant="caption" muted>{t('howTo')}</AppText></View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </Pressable>
          {previous && <PreviousPerformanceCard item={item} history={history} selected={previous} isProgram={isProgram}
            onSelect={(selectedDate) => setReferenceDates((current) => ({ ...current, [item.exerciseId]: selectedDate }))}
            onCopy={() => copyPrevious(index, previous.item)} onUndo={canUndo && copy?.setIndex === undefined ? () => undoCopy(item.exerciseId) : undefined} />}
          {item.kind === 'STRENGTH' ? <>
            {item.sets.map((set, setIndex) => <View key={setIndex} style={[styles.set, { borderColor: colors.border }]}>
              <View style={styles.titleRow}>
                {isProgram ? <AppText variant="label">{t('setNumber', { number: setIndex + 1 })}</AppText> : <Check label={t('completeSet', { number: setIndex + 1 })} checked={set.done} onPress={() => {
                  update(index, { sets: item.sets.map((s, i) => i === setIndex ? { ...s, done: !s.done } : s) });
                  if (!set.done && rest.autoStart) setRest((current) => ({ ...current, timer: startRest(current.seconds) }));
                }} />}
                <Pressable accessibilityRole="button" accessibilityLabel={t('removeSet', { number: setIndex + 1 })} onPress={() => update(index, { sets: item.sets.filter((_, i) => i !== setIndex) })} style={styles.iconButton}><Ionicons name="close" size={22} color={colors.textMuted} /></Pressable>
              </View>
              <View style={styles.fields}>
                <View style={styles.field}><FormField label={t('loadKg')} value={set.weightKg} maxLength={30} keyboardType="decimal-pad" onChangeText={(value) => update(index, { sets: item.sets.map((s, i) => i === setIndex ? { ...s, weightKg: value } : s) })} /></View>
                <View style={styles.field}><FormField label={t('reps')} value={set.reps} maxLength={30} keyboardType="number-pad" onChangeText={(value) => update(index, { sets: item.sets.map((s, i) => i === setIndex ? { ...s, reps: value } : s) })} /></View>
              </View>
              {previous && <View style={styles.reference}>
                <AppText muted variant="caption">{previous.item.sets[setIndex]
                  ? t('previousSetReference', { number: setIndex + 1, weight: previous.item.sets[setIndex]!.weightKg.toLocaleString(locale), reps: previous.item.sets[setIndex]!.reps })
                  : t('previousSetMissing')}</AppText>
                {!set.done && previous.item.sets[setIndex] && <AppButton label={t('copyPreviousSet', { number: setIndex + 1 })} variant="ghost" disabled={copyPreviousValues(item, previous.item, setIndex) === item} onPress={() => copyPrevious(index, previous.item, setIndex)} />}
                {canUndo && copy?.setIndex === setIndex && <CopyFeedback onUndo={() => undoCopy(item.exerciseId)} />}
              </View>}
              {!isProgram && <RpeField value={set.rpe} setNumber={setIndex + 1} disabled={saving} onChange={(rpe) => update(index, { sets: item.sets.map((s, i) => i === setIndex ? { ...s, rpe } : s) })} />}
            </View>)}
            <AppButton label={t('addSet')} icon="add" variant="secondary" disabled={item.sets.length >= 50} onPress={() => update(index, { sets: [...item.sets, { weightKg: item.sets.at(-1)?.weightKg ?? '0', reps: item.sets.at(-1)?.reps ?? '10', done: false }] })} />
          </> : <>
            <FormField label={t('durationMinutes')} value={item.durationMinutes} maxLength={30} keyboardType="decimal-pad" onChangeText={(value) => update(index, { durationMinutes: value })} />
            <FormField label={t('distanceKm')} value={item.distanceKm} maxLength={30} keyboardType="decimal-pad" onChangeText={(value) => update(index, { distanceKm: value })} />
            <CardioMetricsPreview item={item} isProgram={isProgram} />
            {!isProgram && <Check label={t('completeCardio')} checked={item.done} onPress={() => update(index, { done: !item.done })} />}
          </>}
          <View style={styles.titleRow}>
            <View style={styles.fields}>{[-1, 1].map((offset) => <Pressable key={offset} accessibilityRole="button" accessibilityLabel={t(offset === -1 ? 'moveUp' : 'moveDown')} disabled={index + offset < 0 || index + offset >= items.length} style={[styles.iconButton, { opacity: index + offset < 0 || index + offset >= items.length ? 0.3 : 1 }]} onPress={() => move(index, offset)}><Ionicons name={offset === -1 ? 'arrow-up' : 'arrow-down'} size={20} color={colors.text} /></Pressable>)}</View>
            <AppButton label={t('removeExercise')} variant="ghost" onPress={() => setItems((current) => current.filter((_, i) => i !== index))} />
          </View>
        </Surface>;
      })}
      <AppButton label={t('addExercise')} icon="add-circle-outline" variant="secondary" disabled={items.length >= 50} onPress={() => setPicker(true)} />
      {!isProgram && <FormField label={t('notes')} value={notes} onChangeText={setNotes} multiline maxLength={2000} />}
    </View>
    {!isProgram && <WorkoutSavePreview progress={progress} />}
    {error ? <AppText accessibilityRole="alert" style={{ color: colors.danger }}>{error}</AppText> : null}
    <AppButton label={t(isProgram ? 'saveProgram' : 'saveWorkout')} icon="checkmark" loading={saving} onPress={() => void save()} />
    {isProgram && <AppButton label={t('cancel')} variant="secondary" disabled={saving} onPress={() => {
      if (dirty) setPendingExit(() => () => { leaving.current = true; goBack(); });
      else goBack();
    }} />}
    {!isProgram && <AppButton label={t('finishLater')} icon="pause-outline" variant="secondary" disabled={saving} onPress={goBack} />}
    {!isProgram && keepDraft && <AppButton label={t('discardDraft')} variant="ghost" disabled={saving} onPress={() => setDiscarding(true)} />}
    {!isProgram && sessions.some((s) => s.date === date) && <AppButton label={t('clearWorkout')} variant="ghost" disabled={saving} onPress={remove} />}
    {picker && <ExercisePicker exercises={exercises} profileId={profileId} excluded={items.map((item) => item.exerciseId)} onClose={() => setPicker(false)} onSelect={(exercise) => {
      setItems((current) => [...current, toDraft(newTrainingItem(exercise))]);
      setExercises((current) => current.some((e) => e.id === exercise.id) ? current : [...current, exercise]); setPicker(false);
    }} />}
    {discarding && <DiscardDraftDialog busy={saving} onCancel={() => setDiscarding(false)} onDiscard={() => void discardDraft()} />}
    {pendingExit && <DiscardDraftDialog programChanges busy={saving} onCancel={() => setPendingExit(null)} onDiscard={() => { setPendingExit(null); pendingExit(); }} />}
  </Screen>;
}
const styles = StyleSheet.create({ content: { gap: 16, paddingBottom: 20 }, card: { gap: 14 }, titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, number: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, reference: { gap: 4 }, set: { gap: 8, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth }, check: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 }, fields: { flexDirection: 'row', gap: 10 }, field: { flex: 1, minWidth: 0 }, iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' } });
