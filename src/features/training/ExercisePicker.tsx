import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { FormField } from '@/components/FormField';
import { Screen } from '@/components/Screen';
import { createTrainingRepository } from '@/database/trainingRepository';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { Exercise, ExerciseKind } from './model';
import { emptyExerciseFilter, EXERCISE_PAGE_SIZE, ExerciseMetadata, filterExercises } from './exerciseCatalog';
import { ExerciseFilters, ExerciseMetadataFields } from './ExerciseFilters';

export function ExercisePicker({ exercises, profileId, excluded, onSelect, onClose, createOnly = false, editingExercise }: {
  exercises: Exercise[]; profileId: string; excluded: string[]; onSelect: (exercise: Exercise) => void; onClose: () => void; createOnly?: boolean; editingExercise?: Exercise;
}) {
  const { t, locale } = useI18n();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const db = useSQLiteContext();
  const [query, setQuery] = useState(editingExercise?.name ?? '');
  const [kind, setKind] = useState<ExerciseKind>(editingExercise?.kind ?? 'STRENGTH');
  const [creating, setCreating] = useState(createOnly || Boolean(editingExercise));
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [error, setError] = useState('');
  const [instructions, setInstructions] = useState(editingExercise?.instructions ?? '');
  const [filter, setFilter] = useState(emptyExerciseFilter);
  const [limit, setLimit] = useState(EXERCISE_PAGE_SIZE);
  const [metadata, setMetadata] = useState<ExerciseMetadata>({ muscleGroup: editingExercise?.muscleGroup, equipment: editingExercise?.equipment ?? [] });
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoriteError, setFavoriteError] = useState(false);
  useEffect(() => {
    if (createOnly || editingExercise) return;
    let active = true;
    void createTrainingRepository(db).favorites(profileId).then((items) => { if (active) setFavorites(items.map((item) => item.exerciseId)); })
      .catch(() => { if (active) setFavoriteError(true); });
    return () => { active = false; };
  }, [createOnly, db, editingExercise, profileId]);
  const filtered = filterExercises(exercises, filter, favorites, locale, excluded).sort((a, b) => a.name.localeCompare(b.name, locale));
  const create = async () => {
    if (savingRef.current) return;
    if (!query.trim() || query.trim().length > 80 || instructions.length > 2000) { setError(t('invalidExerciseName')); return; }
    savingRef.current = true; setSaving(true); setError('');
    try {
      const repository = createTrainingRepository(db);
      onSelect(editingExercise
        ? await repository.updateExercise(profileId, editingExercise.id, query, instructions, metadata)
        : await repository.addExercise(profileId, query, kind, instructions, metadata));
    }
    catch { setError(t('tryAgain')); }
    finally { savingRef.current = false; setSaving(false); }
  };
  return <Modal animationType="slide" onRequestClose={() => { if (!savingRef.current) onClose(); }}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <View style={styles.header}><AppText variant="title" style={{ flex: 1 }}>{t(editingExercise ? 'editExercise' : creating ? 'customExercise' : 'addExercise')}</AppText><AppButton label={t(editingExercise ? 'cancel' : 'close')} variant="ghost" disabled={saving} onPress={onClose} /></View>
      <Screen contentContainerStyle={styles.content}>
        <View pointerEvents={saving ? 'none' : 'auto'} style={styles.content}>
        {creating ? <FormField label={t('exerciseName')} value={query} onChangeText={setQuery} maxLength={80} editable={!saving} /> : <ExerciseFilters value={filter} onChange={(value) => {
          setFilter(value);
          setLimit(EXERCISE_PAGE_SIZE);
        }} />}
        {!creating && favoriteError && <AppText muted>{t('favoritesLoadFailed')}</AppText>}
        {!creating && filtered.slice(0, limit).map((exercise) => <Pressable key={exercise.id} accessibilityRole="button" onPress={() => onSelect(exercise)} style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <AppText variant="label">{exercise.name}</AppText><AppText muted variant="caption">{t(exercise.kind === 'STRENGTH' ? 'strength' : 'cardio')}</AppText>
        </Pressable>)}
        {!creating && !filtered.length && <AppText muted>{t('noResults')}</AppText>}
        {!creating && filtered.length > limit && <AppButton label={t('exerciseShowMore')} variant="secondary"
          onPress={() => setLimit((value) => value + EXERCISE_PAGE_SIZE)} />}
        {creating && <>
          {editingExercise ? <><AppText variant="label">{t(kind === 'STRENGTH' ? 'strength' : 'cardio')}</AppText><AppText muted>{t('editExerciseHelp')}</AppText></> : <View style={styles.header}>{(['STRENGTH', 'CARDIO'] as const).map((value) => <AppButton key={value} label={t(value === 'STRENGTH' ? 'strength' : 'cardio')} variant={kind === value ? 'primary' : 'secondary'} onPress={() => setKind(value)} />)}</View>}
          <FormField label={t('customInstructions')} value={instructions} onChangeText={setInstructions} multiline maxLength={2000} editable={!saving} />
          <ExerciseMetadataFields value={metadata} onChange={setMetadata} />
        </>}
        </View>
        {!!error && <AppText accessibilityRole="alert" style={{ color: colors.danger }}>{error}</AppText>}
        {creating && <AppButton label={t(editingExercise ? 'saveChanges' : 'customExercise')} loading={saving} onPress={() => void create()} />}
        {!createOnly && !editingExercise && <AppButton label={t(creating ? 'back' : 'customExercise')} icon={creating ? 'arrow-back' : 'add'} variant="secondary" disabled={saving} onPress={() => { if (!creating) setQuery(filter.query); setError(''); setCreating(!creating); }} />}
      </Screen>
    </KeyboardAvoidingView>
  </Modal>;
}
const styles = StyleSheet.create({ header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 }, content: { gap: 12 }, row: { padding: 16, borderWidth: 1, borderRadius: 14, gap: 4 } });
