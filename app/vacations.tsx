import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { DatePickerField } from '@/components/DatePickerField';
import { FormField } from '@/components/FormField';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createVacationRepository } from '@/database/vacationRepository';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { ANNUAL_VACATION_DAYS, daysInRange, Vacation, VacationDates, vacationDaysInYear, VacationValidationError } from '@/features/vacations/vacations';
import { useI18n } from '@/i18n/I18nContext';
import { TranslationKey } from '@/i18n/translations';
import { useAppTheme } from '@/theme/theme';
import { formatDisplayDate, isDateKey, parseDateKey, todayKey } from '@/utils/date';

export default function VacationsScreen() {
  const { selectedProfile } = useProfiles();
  const { date } = useLocalSearchParams<{ date?: string }>();
  const initialDate = date && date >= '1000-01-01' && isDateKey(date) ? date : todayKey();
  return selectedProfile ? <VacationManager key={selectedProfile.id} profileId={selectedProfile.id} profileName={selectedProfile.name} initialDate={initialDate} /> : null;
}

const earliest = parseDateKey('1000-01-01');
const latest = parseDateKey('9999-12-31');
type Editor = VacationDates & { id?: string };

function VacationManager({ profileId, profileName, initialDate }: { profileId: string; profileName: string; initialDate: string }) {
  const db = useSQLiteContext();
  const repository = useMemo(() => createVacationRepository(db), [db]);
  const { locale, t } = useI18n();
  const { colors } = useAppTheme();
  const [vacations, setVacations] = useState<Vacation[] | null>(null);
  const [year, setYear] = useState(Number(initialDate.slice(0, 4)));
  const [edit, setEdit] = useState<Editor | null>(null);
  const [deleting, setDeleting] = useState<Vacation | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<TranslationKey | null>(null);
  const busyRef = useRef(false);
  const [attempt, setAttempt] = useState(0);

  const load = useCallback(async () => repository.list(profileId), [profileId, repository]);
  useEffect(() => {
    let active = true;
    void load().then((ranges) => { if (active) setVacations(ranges); })
      .catch(() => { if (active) setError('tryAgain'); });
    return () => { active = false; };
  }, [attempt, load]);

  const run = async (operation: () => Promise<void>) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try { await operation(); }
    catch (cause) { setError(cause instanceof VacationValidationError ? cause.issue : 'tryAgain'); }
    finally {
      setBusy(false);
      busyRef.current = false;
    }
  };

  const displayDate = (date: string) => formatDisplayDate(date, undefined, locale);
  const displayRange = (range: VacationDates) => range.startDate === range.endDate
    ? displayDate(range.startDate)
    : `${displayDate(range.startDate)} – ${displayDate(range.endDate)}`;
  const message = error && <AppText accessibilityRole="alert" style={{ color: colors.danger }}>{t(error)}</AppText>;
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;
  const used = vacationDaysInYear(vacations ?? [], String(year));
  const visible = vacations?.filter((range) => range.startDate <= yearEnd && range.endDate >= yearStart)
    .sort((left, right) => left.startDate.localeCompare(right.startDate));
  const startAdding = () => {
    const date = initialDate.startsWith(`${year}-`) ? initialDate : yearStart;
    setError(null);
    setEdit({ startDate: date, endDate: date });
  };

  if (!vacations) return <Screen contentContainerStyle={styles.content}>
    {error ? <>{message}<AppButton label={t('tryAgain')} onPress={() => { setError(null); setAttempt((value) => value + 1); }} /></>
      : <ActivityIndicator color={colors.primary} />}
  </Screen>;

  if (edit) {
    const update = (field: keyof VacationDates, value: string) => {
      setEdit({ ...edit, [field]: value });
      setError(null);
    };
    const fields = [{ key: 'startDate', label: t('vacationStart') }, { key: 'endDate', label: t('vacationEnd') }] as const;
    return <Screen contentContainerStyle={styles.content}>
      <Surface style={styles.card}>
        <AppText variant="title">{t(edit.id ? 'vacationEdit' : 'vacationAdd')}</AppText>
        {fields.map(({ key, label }) => Platform.OS === 'web'
          ? <FormField key={key} label={label} value={edit[key]} placeholder={t('vacationDateFormat')} maxLength={10} editable={!busy}
            onChangeText={(value) => update(key, value)} />
          : <View key={key} pointerEvents={busy ? 'none' : 'auto'}>
            <DatePickerField label={label} value={edit[key]} minimumDate={key === 'endDate' ? parseDateKey(edit.startDate) : earliest} maximumDate={latest} onChange={(value) => {
              if (key === 'startDate' && value > edit.endDate) {
                setError(null);
                setEdit({ ...edit, startDate: value, endDate: value });
              } else update(key, value);
            }} />
          </View>)}
        {message}
        <AppButton label={t('vacationSave')} icon="checkmark" loading={busy} onPress={() => void run(async () => {
          const saved = await repository.save(profileId, { startDate: edit.startDate.trim(), endDate: edit.endDate.trim() }, edit.id);
          setVacations((previous) => [...(previous ?? []).filter((range) => range.id !== saved.id), saved]);
          if (saved.startDate > yearEnd || saved.endDate < yearStart) setYear(Number(saved.startDate.slice(0, 4)));
          setEdit(null);
        })} />
        <AppButton label={t('cancel')} variant="secondary" disabled={busy} onPress={() => { setEdit(null); setError(null); }} />
      </Surface>
    </Screen>;
  }

  if (deleting) return <Screen contentContainerStyle={styles.content}>
    <Surface style={styles.card}>
      <AppText variant="title">{t('vacationRemoveConfirm')}</AppText>
      <AppText muted>{displayRange(deleting)}</AppText>
      {message}
      <AppButton label={t('vacationRemove')} variant="danger" loading={busy} onPress={() => void run(async () => {
        await repository.remove(profileId, deleting.id);
        setVacations((previous) => (previous ?? []).filter((range) => range.id !== deleting.id));
        setDeleting(null);
      })} />
      <AppButton label={t('cancel')} variant="secondary" disabled={busy} onPress={() => { setDeleting(null); setError(null); }} />
    </Surface>
  </Screen>;

  return <Screen contentContainerStyle={styles.content}>
    <Surface style={styles.card}>
      <AppText variant="label" muted>{profileName}</AppText>
      <View style={styles.year}>
        {[-1, 1].map((direction) => {
          const disabled = direction < 0 ? year <= 1000 : year >= 9999;
          return <Pressable key={direction} accessibilityRole="button" disabled={disabled}
            accessibilityLabel={t(direction < 0 ? 'previousPeriod' : 'nextPeriod')}
            onPress={() => setYear((value) => value + direction)} style={[styles.arrow, { opacity: disabled ? 0.3 : 1 }]}>
            <Ionicons name={direction < 0 ? 'chevron-back' : 'chevron-forward'} color={colors.primary} size={22} />
          </Pressable>;
        })}
        <View style={styles.yearLabel}><AppText variant="title">{year}</AppText></View>
      </View>
      <AppText variant="heading" style={{ color: colors.primary }}>{t('vacationAllowance', { count: ANNUAL_VACATION_DAYS - used, limit: ANNUAL_VACATION_DAYS })}</AppText>
      <AppText variant="caption" muted>{t('vacationUsed', { count: used })}</AppText>
      <AppText muted>{t('vacationHelp')}</AppText>
      <AppText variant="caption" muted>{t('vacationEffect')}</AppText>
      <AppButton label={t('vacationAdd')} icon="add" onPress={startAdding} />
    </Surface>
    {visible?.length === 0 && <AppText muted>{t('vacationNone')}</AppText>}
    {visible?.map((range) => <Surface key={range.id} style={styles.card}>
      <AppText variant="title">{displayRange(range)}</AppText>
      <AppText variant="caption" muted>{t('vacationUsed', { count: daysInRange(range, yearStart, yearEnd) })}</AppText>
      <View style={styles.actions}>
        <AppButton label={t('vacationEdit')} icon="create-outline" variant="secondary" onPress={() => setEdit(range)} />
        <AppButton label={t('vacationRemove')} icon="trash-outline" variant="ghost" onPress={() => setDeleting(range)} />
      </View>
    </Surface>)}
    <AppButton label={t('back')} variant="ghost" onPress={() => { if (router.canGoBack()) router.back(); else router.replace('/(tabs)'); }} />
  </Screen>;
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 28 },
  card: { gap: 12 },
  year: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  yearLabel: { position: 'absolute', left: 48, right: 48, alignItems: 'center' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
