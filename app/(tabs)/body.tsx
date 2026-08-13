import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { createRepositories } from '@/database/repositories';
import { TrendChart } from '@/features/body/TrendChart';
import { useProfiles } from '@/features/profiles/ProfileContext';
import { BodyMeasurement } from '@/types/domain';
import { formatDisplayDate } from '@/utils/date';
import { useAppTheme } from '@/theme/theme';

export default function BodyScreen() {
  const db = useSQLiteContext();
  const repositories = useMemo(() => createRepositories(db), [db]);
  const { selectedProfile } = useProfiles();
  const { colors, radius } = useAppTheme();
  const { width } = useWindowDimensions();
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);

  const load = useCallback(async () => {
    if (selectedProfile) setMeasurements(await repositories.measurements.list(selectedProfile.id));
  }, [repositories, selectedProfile]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const chartWidth = Math.max(260, width - 60);
  const latest = measurements[0];
  return (
    <Screen contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <AppText variant="heading">Body progress</AppText>
          <AppText muted>Measurements are saved as history, never overwritten.</AppText>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Add measurement" onPress={() => router.push('/measurement-form')} style={[styles.add, { backgroundColor: colors.primary, borderRadius: radius.pill }]}>
          <Ionicons name="add" size={26} color={colors.onPrimary} />
        </Pressable>
      </View>

      {latest ? (
        <Surface style={styles.latest}>
          <View>
            <AppText variant="caption" muted>Latest estimate</AppText>
            <AppText variant="hero">{latest.estimatedBodyFatPercentage?.toFixed(1) ?? '—'}<AppText variant="title">%</AppText></AppText>
          </View>
          <View style={styles.latestSide}>
            <AppText variant="label">Estimated Body Fat</AppText>
            <AppText variant="caption" muted>{formatDisplayDate(latest.date)}</AppText>
          </View>
        </Surface>
      ) : (
        <Surface>
          <EmptyState icon="body-outline" title="No measurements yet" message="Add your first measurement to start tracking your progress." />
          <AppButton label="Add first measurement" icon="add" onPress={() => router.push('/measurement-form')} />
        </Surface>
      )}

      {measurements.length > 0 ? (
        <View style={styles.section}>
          <AppText variant="title">Trends</AppText>
          <TrendChart title="Weight" unit="kg" measurements={measurements} value={(item) => item.weightKg} width={chartWidth} />
          <TrendChart title="Waist" unit="cm" measurements={measurements} value={(item) => item.waistCm} width={chartWidth} />
          <TrendChart title="Estimated Body Fat" unit="%" measurements={measurements} value={(item) => item.estimatedBodyFatPercentage} width={chartWidth} />
          {selectedProfile?.sex === 'FEMALE' ? <TrendChart title="Hips" unit="cm" measurements={measurements} value={(item) => item.hipsCm} width={chartWidth} /> : null}
        </View>
      ) : null}

      {measurements.length > 0 ? (
        <View style={styles.section}>
          <AppText variant="title">History</AppText>
          {measurements.map((measurement) => (
            <Pressable key={measurement.id} accessibilityRole="button" accessibilityLabel={`Edit measurement from ${measurement.date}`} onPress={() => router.push({ pathname: '/measurement-form', params: { id: measurement.id } })}>
              <Surface style={styles.history}>
                <View style={styles.historyTop}>
                  <AppText variant="label">{formatDisplayDate(measurement.date)}</AppText>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </View>
                <View style={styles.historyMetrics}>
                  {measurement.weightKg != null ? <AppText muted>Weight <AppText variant="label">{measurement.weightKg.toFixed(1)} kg</AppText></AppText> : null}
                  <AppText muted>Waist <AppText variant="label">{measurement.waistCm.toFixed(1)} cm</AppText></AppText>
                  <AppText muted>Estimated Body Fat <AppText variant="label">{measurement.estimatedBodyFatPercentage?.toFixed(1) ?? '—'}%</AppText></AppText>
                </View>
              </Surface>
            </Pressable>
          ))}
        </View>
      ) : null}
      <AppText variant="caption" muted style={styles.note}>Body fat percentage is an estimate based on body measurements, not a medical diagnosis.</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 22, paddingBottom: 34 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerCopy: { flex: 1, gap: 3 },
  add: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  latest: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  latestSide: { alignItems: 'flex-end', gap: 4, flexShrink: 1 },
  section: { gap: 10 },
  history: { gap: 10 },
  historyTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  historyMetrics: { gap: 5 },
  note: { textAlign: 'center', paddingHorizontal: 20 },
});
