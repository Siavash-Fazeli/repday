import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { Surface } from '@/components/Surface';
import { BodyMeasurement } from '@/types/domain';
import { useAppTheme } from '@/theme/theme';
import { useI18n } from '@/i18n/I18nContext';

interface TrendChartProps {
  title: string;
  unit: string;
  measurements: BodyMeasurement[];
  value: (measurement: BodyMeasurement) => number | null;
  width: number;
}

const CHART_HEIGHT = 145;
const PAD_X = 28;
const PAD_TOP = 14;
const PAD_BOTTOM = 28;

export function TrendChart({ title, unit, measurements, value, width }: TrendChartProps) {
  const { colors } = useAppTheme();
  const { locale, t } = useI18n();
  const data = measurements
    .map((measurement) => ({ date: measurement.date, value: value(measurement) }))
    .filter((point): point is { date: string; value: number } => point.value !== null)
    .reverse()
    .slice(-40);

  if (data.length === 0) return null;
  const values = data.map((point) => point.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const spread = rawMax - rawMin || Math.max(1, rawMax * 0.05);
  const min = rawMin - spread * 0.12;
  const max = rawMax + spread * 0.12;
  const plotWidth = width - PAD_X * 2;
  const plotHeight = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;
  const points = data.map((point, index) => {
    const x = data.length === 1 ? PAD_X + plotWidth / 2 : PAD_X + (index / (data.length - 1)) * plotWidth;
    const y = PAD_TOP + ((max - point.value) / (max - min)) * plotHeight;
    return { ...point, x, y };
  });
  const polyline = points.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <Surface style={styles.surface}>
      <View style={styles.titleRow}>
        <AppText variant="label">{title}</AppText>
        <AppText variant="caption" muted>{t('points', { count: data.length })}</AppText>
      </View>
      <Svg width={width} height={CHART_HEIGHT} accessibilityLabel={`${title} trend chart`}>
        <Line x1={PAD_X} y1={PAD_TOP + plotHeight} x2={width - PAD_X} y2={PAD_TOP + plotHeight} stroke={colors.border} strokeWidth={1} />
        {points.length > 1 ? <Polyline points={polyline} fill="none" stroke={colors.primary} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" /> : null}
        {points.map((point) => <Circle key={`${point.date}-${point.value}`} cx={point.x} cy={point.y} r={4} fill={colors.primary} stroke={colors.surface} strokeWidth={2} />)}
        <SvgText x={PAD_X} y={CHART_HEIGHT - 7} fontSize="10" fill={colors.textMuted}>{data[0]?.date.slice(5)}</SvgText>
        <SvgText x={width - PAD_X} y={CHART_HEIGHT - 7} fontSize="10" textAnchor="end" fill={colors.textMuted}>{data.at(-1)?.date.slice(5)}</SvgText>
        <SvgText x={width - PAD_X} y={PAD_TOP + 2} fontSize="10" textAnchor="end" fill={colors.textMuted}>{new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(rawMax)} {unit}</SvgText>
        <SvgText x={width - PAD_X} y={PAD_TOP + plotHeight - 3} fontSize="10" textAnchor="end" fill={colors.textMuted}>{new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(rawMin)} {unit}</SvgText>
      </Svg>
    </Surface>
  );
}

const styles = StyleSheet.create({ surface: { padding: 14, overflow: 'hidden' }, titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' } });
