import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Surface } from '@/components/Surface';
import { createActivityBars } from './activityChartModel';
import { ProgressPeriod } from './statistics';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { WorkoutEntry } from '@/types/domain';

interface ActivityChartProps {
  entries: WorkoutEntry[];
  period: ProgressPeriod;
  periodStart: string;
  periodEnd: string;
  trackingStart: string;
  today: string;
  vacationDates?: ReadonlySet<string>;
}

export function ActivityChart(props: ActivityChartProps) {
  const { colors, radius } = useAppTheme();
  const { locale, t } = useI18n();
  const bars = createActivityBars(
    props.entries,
    props.period,
    props.periodStart,
    props.periodEnd,
    props.trackingStart,
    props.today,
    locale,
  );
  const max = Math.max(1, ...bars.map((bar) => bar.value));
  const sparseLabels = props.period === 'month';

  return (
    <Surface style={styles.card}>
      <View style={styles.titleRow}>
        <View style={[styles.titleIcon, { backgroundColor: colors.primarySoft, borderRadius: radius.md }]}>
          <View style={styles.miniBars}>
            <View style={[styles.miniBar, { height: 8, backgroundColor: colors.primary }]} />
            <View style={[styles.miniBar, { height: 15, backgroundColor: colors.primary }]} />
            <View style={[styles.miniBar, { height: 11, backgroundColor: colors.primary }]} />
          </View>
        </View>
        <View>
          <AppText variant="label">{t('workoutDays')}</AppText>
          <AppText variant="caption" muted>{t(props.period === 'week' ? 'weekPeriod' : props.period === 'month' ? 'monthPeriod' : 'yearPeriod')}</AppText>
        </View>
      </View>

      <View style={styles.chart} accessibilityRole="summary">
        {bars.map((bar, index) => {
          const height = bar.value === 0 ? 6 : 16 + (bar.value / max) * 58;
          const muted = bar.future || !bar.tracked;
          const vacation = props.vacationDates?.has(bar.key) && props.period !== 'year';
          const showMonthLabel = !sparseLabels || index === 0 || index === bars.length - 1 || (index + 1) % 7 === 0;
          return (
            <View key={bar.key} style={styles.column} accessible={vacation} accessibilityLabel={vacation ? `${bar.key}, ${t('vacationDay')}` : undefined}>
              <View
                style={[
                  styles.bar,
                  {
                    height,
                    borderRadius: radius.pill,
                    backgroundColor: vacation ? colors.warning : muted ? colors.surfaceMuted : bar.value > 0 ? colors.primary : colors.border,
                    opacity: bar.future && !vacation ? 0.45 : 1,
                  },
                ]}
              />
              <AppText variant="caption" muted style={[styles.label, sparseLabels && !showMonthLabel ? styles.hiddenLabel : undefined]}>
                {showMonthLabel ? bar.label : '·'}
              </AppText>
            </View>
          );
        })}
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: { gap: 18, overflow: 'hidden' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  titleIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  miniBars: { height: 20, flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  miniBar: { width: 4, borderRadius: 3 },
  chart: { height: 104, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  column: { flex: 1, minWidth: 2, height: '100%', alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  bar: { width: '76%', minWidth: 3 },
  label: { fontSize: 10, lineHeight: 12, textAlign: 'center' },
  hiddenLabel: { opacity: 0.4 },
});
