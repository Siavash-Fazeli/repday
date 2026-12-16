import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { DatePickerField } from '@/components/DatePickerField';
import { FormField } from '@/components/FormField';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createRepositories } from '@/database/repositories';
import { createVacationRepository } from '@/database/vacationRepository';
import { estimateBodyFat } from '@/features/body/bodyFat';
import { MeasurementErrors, validateMeasurement } from '@/features/body/bodyValidation';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { VacationEntryError } from '@/features/vacations/vacations';
import { BodyMeasurementInput } from '@/types/domain';
import { parseDateKey, todayKey } from '@/utils/date';
import { useAppTheme } from '@/theme/theme';
import { useI18n } from '@/i18n/I18nContext';

function numberOrNull(value: string): number | null {
  if (!value.trim()) return null;
  return Number(value.replace(',', '.'));
}

export default function MeasurementFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const db = useSQLiteContext();
  const repositories = useMemo(() => createRepositories(db), [db]);
  const vacations = useMemo(() => createVacationRepository(db), [db]);
  const { selectedProfile } = useProfiles();
  const { colors } = useAppTheme();
  const { locale, t } = useI18n();
  const [date, setDate] = useState(todayKey());
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [neck, setNeck] = useState('');
  const [hips, setHips] = useState('');
  const [errors, setErrors] = useState<MeasurementErrors>({});
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [blockedDate, setBlockedDate] = useState<string | null>(null);
  const profileId = selectedProfile?.id;

  useEffect(() => {
    if (!profileId) return;
    let active = true;
    void vacations.containsDate(profileId, date).then((blocked) => {
      if (active) setBlockedDate(blocked ? date : null);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [date, profileId, vacations]);

  useEffect(() => {
    if (!id) return;
    void (async () => {
      const measurement = await repositories.measurements.get(id);
      if (!measurement || measurement.profileId !== selectedProfile?.id) {
        Alert.alert(t('error'), t('tryAgain'), [{ text: t('close'), onPress: () => router.back() }]);
        return;
      }
      setDate(measurement.date);
      setWeight(measurement.weightKg == null ? '' : String(measurement.weightKg));
      setWaist(String(measurement.waistCm));
      setNeck(String(measurement.neckCm));
      setHips(measurement.hipsCm == null ? '' : String(measurement.hipsCm));
      setLoading(false);
    })();
  }, [id, repositories, selectedProfile?.id, t]);

  if (!selectedProfile) return null;
  const onVacation = blockedDate === date;
  const waistValue = numberOrNull(waist) ?? 0;
  const neckValue = numberOrNull(neck) ?? 0;
  const hipsValue = numberOrNull(hips);
  const estimate = estimateBodyFat({
    sex: selectedProfile.sex,
    heightCm: selectedProfile.heightCm,
    waistCm: waistValue,
    neckCm: neckValue,
    hipsCm: hipsValue,
  });
  const input: BodyMeasurementInput = {
    date,
    weightKg: numberOrNull(weight),
    waistCm: waistValue,
    neckCm: neckValue,
    hipsCm: selectedProfile.sex === 'FEMALE' ? hipsValue : null,
    estimatedBodyFatPercentage: estimate,
  };

  const save = async () => {
    if (onVacation) return;
    const nextErrors = validateMeasurement(input, selectedProfile.sex, t);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (estimate === null) {
      Alert.alert(t('error'), t('tryAgain'));
      return;
    }
    setSaving(true);
    try {
      if (id) await repositories.measurements.update(id, input);
      else await repositories.measurements.create(selectedProfile.id, input);
      router.back();
    } catch (error) {
      if (error instanceof VacationEntryError) setBlockedDate(date);
      else Alert.alert(t('error'), error instanceof Error ? error.message : t('tryAgain'));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    if (!id) return;
    Alert.alert(t('confirmDeleteMeasurement'), t('irreversible'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('delete'), style: 'destructive', onPress: () => void (async () => { await repositories.measurements.remove(id); router.back(); })() },
    ]);
  };

  if (loading) return <View style={[styles.loading, { backgroundColor: colors.background }]}><ActivityIndicator color={colors.primary} /></View>;
  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen contentContainerStyle={styles.content}>
        <AppText muted>{t('measurementHelp')}</AppText>
        <DatePickerField label={t('date')} value={date} onChange={setDate} maximumDate={parseDateKey(todayKey())} selectOnTap={Platform.OS === 'web'}
          error={onVacation ? t('vacationEntryBlocked') : errors.date} />
        <FormField label={t('weight')} value={weight} onChangeText={setWeight} editable={!onVacation} placeholder={t('optional')} keyboardType="decimal-pad" suffix="kg" error={errors.weightKg} />
        <FormField label={t('waist')} value={waist} onChangeText={setWaist} editable={!onVacation} placeholder="85" keyboardType="decimal-pad" suffix="cm" error={errors.waistCm} />
        <FormField label={t('neck')} value={neck} onChangeText={setNeck} editable={!onVacation} placeholder="38" keyboardType="decimal-pad" suffix="cm" error={errors.neckCm} />
        {selectedProfile.sex === 'FEMALE' ? <FormField label={t('hips')} value={hips} onChangeText={setHips} editable={!onVacation} placeholder="95" keyboardType="decimal-pad" suffix="cm" error={errors.hipsCm} /> : null}

        <Surface style={styles.estimate}>
          <View>
            <AppText variant="caption" muted>{t('estimatedBodyFat')}</AppText>
            <AppText variant="heading" style={{ color: estimate === null ? colors.textMuted : colors.primary }}>{estimate === null ? '—' : `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(estimate)}%`}</AppText>
          </View>
          <AppText variant="caption" muted style={styles.estimateNote}>{t('measurementMethod', { height: selectedProfile.heightCm })}</AppText>
        </Surface>

        <AppButton label={id ? t('saveChanges') : t('addMeasurement')} onPress={() => void save()} loading={saving} disabled={onVacation} />
        {id ? <AppButton label={t('deleteMeasurement')} variant="ghost" onPress={confirmDelete} /> : null}
        <AppText variant="caption" muted style={styles.note}>{t('bodyDisclaimer')}</AppText>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: 18, paddingBottom: 36 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  estimate: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  estimateNote: { flex: 1 },
  note: { textAlign: 'center', paddingHorizontal: 16 },
});
