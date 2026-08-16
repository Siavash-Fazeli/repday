import { useEffect, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Surface } from '@/components/Surface';
import { WorkoutEntry } from '@/types/domain';
import { toDateKey } from '@/utils/date';
import { useAppTheme } from '@/theme/theme';
import { useI18n } from '@/i18n/I18nContext';
import {
  buildHeatmapWeeks,
  calculateHeatmapScrollOffset,
  findHeatmapFocusWeek,
  heatmapWeekdayLabels,
} from './yearHeatmapModel';

export function YearHeatmap({
  entries,
  year,
  trackingStartDate,
}: {
  entries: WorkoutEntry[];
  year: number;
  trackingStartDate: string;
}) {
  const { colors, radius } = useAppTheme();
  const { locale, t } = useI18n();
  const active = new Set(entries.map((entry) => entry.date));
  const weeks = buildHeatmapWeeks(year);
  const today = toDateKey(new Date());
  const focusDate = year === Number(today.slice(0, 4)) ? today : `${year}-12-31`;
  const focusWeekIndex = findHeatmapFocusWeek(weeks, entries, focusDate);
  const weekdayLabels = useMemo(() => heatmapWeekdayLabels(locale), [locale]);
  const scrollRef = useRef<ScrollView>(null);
  const viewportWidth = useRef(0);
  const contentWidth = useRef(0);
  const didInitialScroll = useRef(false);
  const scrollToFocus = () => {
    if (didInitialScroll.current || viewportWidth.current <= 0 || contentWidth.current <= 0) return;
    const x = calculateHeatmapScrollOffset(focusWeekIndex, viewportWidth.current, contentWidth.current);
    scrollRef.current?.scrollTo({ x, animated: false });
    didInitialScroll.current = true;
  };

  useEffect(() => {
    didInitialScroll.current = false;
    if (viewportWidth.current <= 0 || contentWidth.current <= 0) return;
    const x = calculateHeatmapScrollOffset(focusWeekIndex, viewportWidth.current, contentWidth.current);
    scrollRef.current?.scrollTo({ x, animated: false });
    didInitialScroll.current = true;
  }, [focusWeekIndex]);

  return (
    <Surface style={styles.surface}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <AppText variant="title">{t('consistency', { year })}</AppText>
          <AppText variant="caption" muted>{t('squareHelp')}</AppText>
        </View>
        <View style={styles.legends}>
          <View style={styles.legend}><View style={[styles.legendCell, { backgroundColor: colors.primary }]} /><AppText variant="caption" muted>{t('workout')}</AppText></View>
          {trackingStartDate > `${year}-01-01` ? (
            <View style={styles.legend}><View style={[styles.legendCell, { backgroundColor: colors.surfaceMuted, opacity: 0.35 }]} /><AppText variant="caption" muted>{t('notTracked')}</AppText></View>
          ) : null}
        </View>
      </View>
      <ScrollView
        ref={scrollRef}
        horizontal
        directionalLockEnabled
        showsHorizontalScrollIndicator
        contentContainerStyle={styles.scroll}
        onLayout={(event) => {
          viewportWidth.current = event.nativeEvent.layout.width;
          scrollToFocus();
        }}
        onContentSizeChange={(width) => {
          contentWidth.current = width;
          scrollToFocus();
        }}
      >
        <View style={styles.dayLabels}>
          {weekdayLabels.map((label, index) => <AppText key={`${index}-${label}`} variant="caption" muted numberOfLines={1} style={styles.dayLabel}>{label}</AppText>)}
        </View>
        <View style={styles.weeks}>
          {weeks.map((week, weekIndex) => (
            <View key={weekIndex} style={styles.week}>
              {week.map((date, dayIndex) => {
                const trained = date ? active.has(date) : false;
                const future = date ? date > today : false;
                const untracked = date ? date < trackingStartDate : false;
                return (
                  <View
                    key={date ?? `${weekIndex}-${dayIndex}`}
                    accessible={Boolean(date)}
                    accessibilityLabel={date ? `${date}: ${untracked ? t('notTracked') : trained ? t('workout') : t('noWorkout')}` : undefined}
                    style={[
                      styles.cell,
                      {
                        borderRadius: radius.sm / 2,
                        backgroundColor: trained ? colors.primary : colors.surfaceMuted,
                        opacity: untracked ? 0.2 : future ? 0.45 : 1,
                      },
                      !date && { opacity: 0 },
                    ]}
                  >
                    {trained ? <View style={styles.dot} /> : null}
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </Surface>
  );
}

const styles = StyleSheet.create({
  surface: { padding: 14, gap: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  headerCopy: { flex: 1 },
  legends: { alignItems: 'flex-end', gap: 3 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingTop: 4 },
  legendCell: { width: 11, height: 11, borderRadius: 3 },
  scroll: { paddingBottom: 3 },
  dayLabels: { width: 34, paddingRight: 5 },
  dayLabel: { height: 13, marginBottom: 3, fontSize: 9, lineHeight: 12 },
  weeks: { flexDirection: 'row', gap: 3 },
  week: { gap: 3 },
  cell: { width: 13, height: 13, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: '#FFFFFF' },
});
