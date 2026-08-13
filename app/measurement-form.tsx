import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { FormField } from '@/components/FormField';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createRepositories } from '@/database/repositories';
import { estimateBodyFat } from '@/features/body/bodyFat';
import { MeasurementErrors, validateMeasurement } from '@/features/body/bodyValidation';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { BodyMeasurementInput } from '@/types/domain';
import { todayKey } from '@/utils/date';
import { useAppTheme } from '@/theme/theme';

function numberOrNull(value: string): number | null {
  if (!value.trim()) return null;
  return Number(value.replace(',', '.'));
}

export default function MeasurementFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const db = useSQLiteContext();
  const repositories = useMemo(() => createRepositories(db), [db]);
  const { selectedProfile } = useProfiles();
  const { colors } = useAppTheme();
  const [date, setDate] = useState(todayKey());
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [neck, setNeck] = useState('');
  const [hips, setHips] = useState('');
  const [errors, setErrors] = useState<MeasurementErrors>({});
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    void (async () => {
      const measurement = await repositories.measurements.get(id);
      if (!measurement || measurement.profileId !== selectedProfile?.id) {
        Alert.alert('Measurement not found', 'This measurement does not belong to the selected profile.', [{ text: 'Close', onPress: () => router.back() }]);
        return;
      }
      setDate(measurement.date);
      setWeight(measurement.weightKg == null ? '' : String(measurement.weightKg));
      setWaist(String(measurement.waistCm));
      setNeck(String(measurement.neckCm));
      setHips(measurement.hipsCm == null ? '' : String(measurement.hipsCm));
      setLoading(false);
    })();
  }, [id, repositories, selectedProfile?.id]);

  if (!selectedProfile) return null;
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
    const nextErrors = validateMeasurement(input, selectedProfile.sex);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (estimate === null) {
      Alert.alert('Check measurements', 'These measurements cannot produce a valid U.S. Navy body-fat estimate.');
      return;
    }
    setSaving(true);
    try {
      if (id) await repositories.measurements.update(id, input);
      else await repositories.measurements.create(selectedProfile.id, input);
      router.back();
    } catch (error) {
      Alert.alert('Could not save measurement', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    if (!id) return;
    Alert.alert('Delete measurement?', 'This historical measurement will be permanently removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void (async () => { await repositories.measurements.remove(id); router.back(); })() },
    ]);
  };

  if (loading) return <View style={[styles.loading, { backgroundColor: colors.background }]}><ActivityIndicator color={colors.primary} /></View>;
  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen contentContainerStyle={styles.content}>
        <AppText muted>Enter measurements in centimeters. Weight is optional; circumference values are required for the estimate.</AppText>
        <FormField label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" error={errors.date} accessibilityHint="Local calendar date in year-month-day format" />
        <FormField label="Weight" value={weight} onChangeText={setWeight} placeholder="Optional" keyboardType="decimal-pad" suffix="kg" error={errors.weightKg} />
        <FormField label="Waist / abdomen" value={waist} onChangeText={setWaist} placeholder="85" keyboardType="decimal-pad" suffix="cm" error={errors.waistCm} />
        <FormField label="Neck" value={neck} onChangeText={setNeck} placeholder="38" keyboardType="decimal-pad" suffix="cm" error={errors.neckCm} />
        {selectedProfile.sex === 'FEMALE' ? <FormField label="Hips" value={hips} onChangeText={setHips} placeholder="95" keyboardType="decimal-pad" suffix="cm" error={errors.hipsCm} /> : null}

        <Surface style={styles.estimate}>
          <View>
            <AppText variant="caption" muted>Estimated Body Fat</AppText>
            <AppText variant="heading" style={{ color: estimate === null ? colors.textMuted : colors.primary }}>{estimate === null ? '—' : `${estimate.toFixed(1)}%`}</AppText>
          </View>
          <AppText variant="caption" muted style={styles.estimateNote}>Uses the U.S. Navy circumference method and your profile height of {selectedProfile.heightCm} cm.</AppText>
        </Surface>

        <AppButton label={id ? 'Save changes' : 'Add measurement'} onPress={() => void save()} loading={saving} />
        {id ? <AppButton label="Delete measurement" variant="ghost" onPress={confirmDelete} /> : null}
        <AppText variant="caption" muted style={styles.note}>Body fat percentage is an estimate based on body measurements. It is not a medical diagnosis.</AppText>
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
