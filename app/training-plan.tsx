import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createTrainingRepository } from '@/database/trainingRepository';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { TrainingProgram } from '@/features/training/model';
import { useLocalToday } from '@/features/training/useLocalToday';
import { weekdayForDate, weekdayLabel, weekdays, WeeklyPlanDay } from '@/features/training/weeklyPlan';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';

export default function WeeklyPlanScreen() {
  const { selectedProfile } = useProfiles();
  return selectedProfile ? <WeeklyPlanEditor key={selectedProfile.id} profileId={selectedProfile.id} /> : null;
}
function WeeklyPlanEditor({ profileId }: { profileId: string }) {
  const db = useSQLiteContext();
  const repository = useMemo(() => createTrainingRepository(db), [db]);
  const { t, locale } = useI18n();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const today = useLocalToday();
  const [plan, setPlan] = useState<WeeklyPlanDay[]>([]);
  const [programs, setPrograms] = useState<TrainingProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [choice, setChoice] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const [saveError, setSaveError] = useState(false);
  const [savedDay, setSavedDay] = useState<number | null>(null);
  const load = useCallback(async (active: () => boolean = () => true) => {
    try {
      const [days, routines] = await Promise.all([repository.weeklyPlan(profileId), repository.programs(profileId)]);
      if (active()) { setPlan(days); setPrograms(routines); setFailed(false); }
    } catch { if (active()) setFailed(true); }
    finally { if (active()) setLoading(false); }
  }, [profileId, repository]);
  useFocusEffect(useCallback(() => { let active = true; void load(() => active); return () => { active = false; }; }, [load]));
  const edit = (weekday: number) => { setChoice(plan.find((day) => day.weekday === weekday)?.programId); setSelectedDay(weekday); setSaveError(false); setSavedDay(null); };
  const save = async () => {
    if (selectedDay === null || saving.current) return;
    saving.current = true; setBusy(true); setSaveError(false);
    try {
      if (choice === undefined) await repository.clearPlanDay(profileId, selectedDay);
      else await repository.setPlanDay({ profileId, weekday: selectedDay, programId: choice });
      setPlan((current) => [...current.filter((day) => day.weekday !== selectedDay), ...(choice === undefined ? [] : [{ profileId, weekday: selectedDay, programId: choice }])]);
      setSavedDay(selectedDay); setSelectedDay(null);
    } catch { setSaveError(true); }
    finally { saving.current = false; setBusy(false); }
  };
  const label = (weekday: number) => {
    const day = plan.find((item) => item.weekday === weekday);
    return programs.find((item) => item.id === day?.programId)?.name ?? t(day?.programId === null ? 'plannedRest' : 'unplannedDay');
  };
  const option = (value: string | null | undefined, title: string, detail: string, icon: keyof typeof Ionicons.glyphMap) => <Pressable key={value ?? (value === null ? 'rest' : 'empty')}
    accessibilityRole="radio" accessibilityLabel={title} aria-checked={choice === value} accessibilityState={{ checked: choice === value, disabled: busy }} disabled={busy} onPress={() => setChoice(value)}
    style={[styles.option, { borderColor: choice === value ? colors.primary : colors.border, backgroundColor: choice === value ? colors.primarySoft : colors.surface }]}>
    <Ionicons name={icon} size={22} color={colors.primary} /><View style={styles.flex}><AppText variant="label">{title}</AppText><AppText muted variant="caption">{detail}</AppText></View>
    <Ionicons name={choice === value ? 'radio-button-on' : 'radio-button-off'} size={22} color={colors.primary} />
  </Pressable>;
  return <>
    <Screen contentContainerStyle={styles.content}>
      <Surface style={[styles.card, { backgroundColor: colors.primarySoft }]}>
        <AppText variant="heading">{t('weeklyPlan')}</AppText><AppText muted>{t('weeklyPlanHelp')}</AppText>
        {!loading && !failed && <AppText variant="label">{t('plannedDayCount', { count: plan.filter((day) => day.programId !== null).length })}</AppText>}
      </Surface>
      {loading ? <ActivityIndicator color={colors.primary} /> : failed ? <><AppText>{t('tryAgain')}</AppText><AppButton label={t('tryAgain')} onPress={() => void load()} /></> : <>
        {savedDay !== null && <AppText accessibilityLiveRegion="polite" style={{ color: colors.primary }}>{t('planDaySaved', { day: weekdayLabel(savedDay, locale) })}</AppText>}
        {weekdays.map((weekday) => <Pressable key={weekday} accessibilityRole="button" accessibilityLabel={t('editPlanDay', { day: weekdayLabel(weekday, locale), plan: label(weekday) })} onPress={() => edit(weekday)}>
          <Surface style={[styles.day, weekday === weekdayForDate(today) && { borderColor: colors.primary }]}>
            <View style={styles.flex}><View style={styles.dayTitle}><AppText variant="label">{weekdayLabel(weekday, locale)}</AppText>{weekday === weekdayForDate(today) && <AppText variant="caption" style={{ color: colors.primary }}>{t('planToday')}</AppText>}</View><AppText muted>{label(weekday)}</AppText></View>
            <Ionicons name="create-outline" size={22} color={colors.primary} />
          </Surface>
        </Pressable>)}
        <AppText muted variant="caption">{t('weeklyPlanHistoryHelp')}</AppText>
        {!programs.length && <AppButton label={t('newProgram')} icon="add" variant="secondary" onPress={() => router.push('/training-program')} />}
        <AppButton label={t('backToTraining')} variant="ghost" onPress={() => router.dismissTo('/(tabs)/training')} />
      </>}
    </Screen>
    {selectedDay !== null && <Modal animationType="slide" onRequestClose={() => { if (!busy) setSelectedDay(null); }}>
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View style={styles.header}><AppText variant="title" style={styles.flex}>{weekdayLabel(selectedDay, locale)}</AppText><AppButton label={t('cancel')} variant="ghost" disabled={busy} onPress={() => setSelectedDay(null)} /></View>
        <Screen contentContainerStyle={styles.content}>
          <AppText muted>{t('choosePlanForDay')}</AppText>
          {option(undefined, t('unplannedDay'), t('unplannedDayHelp'), 'remove-circle-outline')}
          {option(null, t('plannedRest'), t('plannedRestHelp'), 'leaf-outline')}
          <AppText variant="label">{t('programs')}</AppText>
          {programs.map((program) => option(program.id, program.name, t('plannedExerciseCount', { count: program.items.length }), 'barbell-outline'))}
          {!programs.length && <><AppText muted>{t('planNeedsProgram')}</AppText><AppButton label={t('newProgram')} variant="secondary" disabled={busy} onPress={() => { setSelectedDay(null); router.push('/training-program'); }} /></>}
          {saveError && <AppText accessibilityLiveRegion="polite" style={{ color: colors.danger }}>{t('planSaveFailed')}</AppText>}
          <AppButton label={t('savePlanDay')} loading={busy} onPress={() => void save()} />
        </Screen>
      </View>
    </Modal>}
  </>;
}
const styles = StyleSheet.create({ content: { gap: 14, paddingBottom: 32 }, card: { gap: 12 }, flex: { flex: 1, gap: 6 }, day: { flexDirection: 'row', alignItems: 'center', gap: 12 }, dayTitle: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 }, header: { paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }, option: { borderRadius: 14, borderWidth: 1, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72 } });
