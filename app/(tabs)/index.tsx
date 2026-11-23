import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createRepositories } from '@/database/repositories';
import { WorkoutPicker } from '@/features/calendar/WorkoutPicker';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { useReminders } from '@/features/reminders/ReminderContext';
import { WorkoutIcon } from '@/features/workouts/WorkoutIcon';
import { WorkoutEntry, WorkoutType } from '@/types/domain';
import { addMonths, calendarGrid, formatMonth, monthBounds, monthKey, parseDateKey, todayKey } from '@/utils/date';
import { useAppTheme } from '@/theme/theme';
import { useI18n } from '@/i18n/I18nContext';

export default function CalendarScreen() {
  const db = useSQLiteContext();
  const repositories = useMemo(() => createRepositories(db), [db]);
  const { selectedProfile, reloadProfiles } = useProfiles();
  const { refresh: refreshReminders } = useReminders();
  const { colors, radius } = useAppTheme();
  const { locale, t } = useI18n();
  const [month, setMonth] = useState(monthKey(new Date()));
  const [entries, setEntries] = useState<WorkoutEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!selectedProfile) return;
    const bounds = monthBounds(month);
    setEntries(await repositories.workouts.listRange(selectedProfile.id, bounds.start, bounds.end));
  }, [month, repositories, selectedProfile]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const byDate = useMemo(() => new Map(entries.map((entry) => [entry.date, entry])), [entries]);
  const cells = useMemo(() => calendarGrid(month), [month]);
  const today = todayKey();
  const activeEntry = selectedDate ? byDate.get(selectedDate) : undefined;
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(locale, { calendar: 'gregory', weekday: 'narrow' }).format(new Date(2024, 0, 1 + index))), [locale]);

  const chooseWorkout = async (type: WorkoutType | null) => {
    if (!selectedProfile || !selectedDate) return;
    try {
      if (type) {
        await repositories.workouts.upsert(selectedProfile.id, selectedDate, type);
        await reloadProfiles();
      } else {
        await repositories.workouts.removeForDate(selectedProfile.id, selectedDate);
      }
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSelectedDate(null);
      await load();
      void refreshReminders();
    } catch (error) {
      Alert.alert(t('error'), error instanceof Error ? error.message : t('tryAgain'));
    }
  };

  return (
    <Screen contentContainerStyle={styles.content}>
      <View style={styles.intro}>
        <View>
          <AppText variant="heading">{selectedProfile?.name}</AppText>
          <AppText muted>{entries.length === 0 ? t('noWorkouts') : t('workoutsThisMonth', { count: entries.length })}</AppText>
        </View>
        <View style={[styles.count, { backgroundColor: colors.primarySoft, borderRadius: radius.md }]}>
          <AppText variant="heading" style={{ color: colors.primary }}>{entries.length}</AppText>
          <AppText variant="caption" style={{ color: colors.primary }}>{t('thisMonth')}</AppText>
        </View>
      </View>

      <Surface style={styles.calendar}>
        <View style={styles.monthHeader}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('previousMonth')} onPress={() => setMonth((value) => addMonths(value, -1))} style={styles.arrow}>
            <Ionicons name="chevron-back" size={23} color={colors.text} />
          </Pressable>
          <AppText variant="title">{formatMonth(month, locale)}</AppText>
          <Pressable accessibilityRole="button" accessibilityLabel={t('nextMonth')} onPress={() => setMonth((value) => addMonths(value, 1))} style={styles.arrow}>
            <Ionicons name="chevron-forward" size={23} color={colors.text} />
          </Pressable>
        </View>
        <View style={styles.weekRow}>
          {weekdays.map((weekday, index) => <AppText key={`${weekday}-${index}`} variant="caption" muted style={styles.weekday}>{weekday}</AppText>)}
        </View>
        <View style={styles.grid}>
          {cells.map((date, index) => {
            if (!date) return <View key={`blank-${index}`} style={styles.day} />;
            const entry = byDate.get(date);
            const future = date > today;
            const isToday = date === today;
            return (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityLabel={`${parseDateKey(date).getDate()}, ${entry ? (entry.type === 'STRENGTH' ? t('strength') : entry.type === 'CARDIO' ? t('cardio') : t('strengthCardio')) : t('noWorkout')}`}
                accessibilityState={{ disabled: future }}
                disabled={future}
                onPress={() => setSelectedDate(date)}
                style={({ pressed }) => [styles.day, { opacity: future ? 0.3 : pressed ? 0.6 : 1 }]}
              >
                <View style={[styles.dayNumber, isToday && { borderColor: colors.primary, borderWidth: 1, borderRadius: 14 }]}>
                  <AppText variant="caption" style={isToday ? { color: colors.primary, fontWeight: '700' } : undefined}>{parseDateKey(date).getDate()}</AppText>
                </View>
                <View style={styles.workoutIcon}>{entry ? <WorkoutIcon type={entry.type} /> : null}</View>
              </Pressable>
            );
          })}
        </View>
        <View style={[styles.legend, { borderTopColor: colors.border }]}>
          <View style={styles.legendItem}><WorkoutIcon type="STRENGTH" /><AppText variant="caption" muted>{t('strength')}</AppText></View>
          <View style={styles.legendItem}><WorkoutIcon type="CARDIO" /><AppText variant="caption" muted>{t('cardio')}</AppText></View>
          <View style={styles.legendItem}><WorkoutIcon type="STRENGTH_CARDIO" /><AppText variant="caption" muted>{t('both')}</AppText></View>
        </View>
      </Surface>

      <AppText variant="caption" muted style={styles.tip}>{t('calendarTip')}</AppText>
      <WorkoutPicker date={selectedDate} selected={activeEntry?.type} hasDetails={activeEntry?.hasDetails} onClose={() => setSelectedDate(null)}
        onDetails={() => { const date = selectedDate; setSelectedDate(null); if (date) router.push({ pathname: '/training-workout', params: { date } }); }}
        onSelect={(type) => {
          if (type === null && activeEntry?.hasDetails) Alert.alert(t('deleteWorkoutDetails'), t('irreversible'), [
            { text: t('cancel'), style: 'cancel' }, { text: t('delete'), style: 'destructive', onPress: () => void chooseWorkout(null) },
          ]);
          else void chooseWorkout(type);
        }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 24 },
  intro: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 },
  count: { minWidth: 92, paddingVertical: 9, paddingHorizontal: 11, alignItems: 'center' },
  calendar: { paddingHorizontal: 10, paddingTop: 10, paddingBottom: 6 },
  monthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  weekRow: { flexDirection: 'row' },
  weekday: { width: `${100 / 7}%`, textAlign: 'center', fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  day: { width: `${100 / 7}%`, height: 52, alignItems: 'center', justifyContent: 'center' },
  dayNumber: { minWidth: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
  workoutIcon: { height: 18, justifyContent: 'center' },
  legend: { borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'center', gap: 18, paddingTop: 10, paddingBottom: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tip: { textAlign: 'center', marginTop: 14, paddingHorizontal: 16 },
});
