import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { AppText } from '@/components/AppText';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import type { WorkoutEntry, WorkoutType } from '@/types/domain';
import { toDateKey } from '@/utils/date';
import {
  buildHeatmapWeeks,
  calculateHeatmapScrollOffset,
  findHeatmapFocusWeek,
  heatmapMonthLabels,
  heatmapWeekdayLabels,
} from './yearHeatmapModel';

const CELL_SIZE = 13;
const CELL_GAP = 3;

type ScrollMetrics = {
  x: number;
  viewport: number;
  content: number;
};

export function YearHeatmap({
  entries,
  year,
  trackingStartDate,
  vacationDates,
}: {
  entries: WorkoutEntry[];
  year: number;
  trackingStartDate: string;
  vacationDates?: ReadonlySet<string>;
}) {
  const { colors, radius } = useAppTheme();
  const { locale, t } = useI18n();
  const workoutByDate = useMemo(
    () => new Map(entries.map((entry) => [entry.date, entry.type])),
    [entries],
  );
  const weeks = useMemo(() => buildHeatmapWeeks(year), [year]);
  const today = toDateKey(new Date());
  const focusDate = year === Number(today.slice(0, 4)) ? today : `${year}-12-31`;
  const focusWeekIndex = findHeatmapFocusWeek(weeks, entries, focusDate);
  const weekdayLabels = useMemo(() => heatmapWeekdayLabels(locale), [locale]);
  const monthLabels = useMemo(() => heatmapMonthLabels(weeks, locale), [locale, weeks]);
  const scrollRef = useRef<ScrollView>(null);
  const viewportWidth = useRef(0);
  const contentWidth = useRef(0);
  const didInitialScroll = useRef(false);
  const [scrollMetrics, setScrollMetrics] = useState<ScrollMetrics>({ x: 0, viewport: 0, content: 0 });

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

  const canScrollLeft = scrollMetrics.x > 1;
  const canScrollRight = scrollMetrics.x + scrollMetrics.viewport < scrollMetrics.content - 1;
  const thumbWidth = scrollMetrics.content > 0
    ? Math.min(100, Math.max(18, (scrollMetrics.viewport / scrollMetrics.content) * 100))
    : 100;
  const thumbLeft = scrollMetrics.content > scrollMetrics.viewport
    ? (scrollMetrics.x / (scrollMetrics.content - scrollMetrics.viewport)) * (100 - thumbWidth)
    : 0;

  const scrollByPage = (direction: -1 | 1) => {
    const maxX = Math.max(0, contentWidth.current - viewportWidth.current);
    const nextX = Math.min(maxX, Math.max(0, scrollMetrics.x + (direction * viewportWidth.current * 0.72)));
    scrollRef.current?.scrollTo({ x: nextX, animated: true });
    void Haptics.selectionAsync();
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    setScrollMetrics({
      x: Math.max(0, contentOffset.x),
      viewport: layoutMeasurement.width,
      content: contentSize.width,
    });
  };

  return (
    <Surface style={styles.surface}>
      <View style={[styles.accent, { backgroundColor: colors.primary }]} />

      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="grid-outline" size={20} color={colors.primary} />
        </View>
        <View style={styles.headerCopy}>
          <AppText variant="title">{t('consistency', { year })}</AppText>
          <AppText variant="caption" muted>{t('squareHelp')}</AppText>
        </View>
        <View style={[styles.countBadge, { backgroundColor: colors.primarySoft }]}>
          <AppText variant="title" style={{ color: colors.primary }}>{workoutByDate.size}</AppText>
          <AppText variant="caption" style={{ color: colors.primary }}>{t('workout')}</AppText>
        </View>
      </View>

      <View style={styles.legendRow}>
        <Legend color={colors.strength} label={t('strength')} />
        <Legend color={colors.cardio} label={t('cardio')} />
        <SplitLegend left={colors.strength} right={colors.cardio} label={t('both')} />
        {Boolean(vacationDates?.size) && <Legend color={colors.warning} label={t('vacationDay')} />}
        {trackingStartDate > `${year}-01-01` ? (
          <Legend color={colors.surfaceMuted} label={t('notTracked')} faded />
        ) : null}
      </View>

      <View style={[styles.heatmapFrame, { backgroundColor: colors.background, borderColor: colors.border }]}>
        <View style={styles.gridBody}>
          <View style={styles.dayLabels}>
            {weekdayLabels.map((label, index) => (
              <AppText
                key={`${index}-${label}`}
                variant="caption"
                muted
                numberOfLines={1}
                style={styles.dayLabel}
              >
                {label.slice(0, 1)}
              </AppText>
            ))}
          </View>

          <ScrollView
            ref={scrollRef}
            horizontal
            directionalLockEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            onScroll={onScroll}
            onLayout={(event) => {
              viewportWidth.current = event.nativeEvent.layout.width;
              setScrollMetrics((current) => ({ ...current, viewport: viewportWidth.current }));
              scrollToFocus();
            }}
            onContentSizeChange={(width) => {
              contentWidth.current = width;
              setScrollMetrics((current) => ({ ...current, content: width }));
              scrollToFocus();
            }}
          >
            <View>
              <View style={styles.monthRow}>
                {monthLabels.map((label, index) => (
                  <View key={`${index}-${label ?? 'empty'}`} style={styles.monthSlot}>
                    {label ? (
                      <AppText variant="caption" muted numberOfLines={1} style={styles.monthLabel}>
                        {label}
                      </AppText>
                    ) : null}
                  </View>
                ))}
              </View>

              <View style={styles.weeks}>
                {weeks.map((week, weekIndex) => (
                  <View key={weekIndex} style={styles.week}>
                    {week.map((date, dayIndex) => {
                      const workoutType = date ? workoutByDate.get(date) : undefined;
                      const future = date ? date > today : false;
                      const untracked = date ? date < trackingStartDate : false;
                      const isToday = date === today;
                      const vacation = !!date && vacationDates?.has(date);
                      const status = vacation ? t('vacationDay') : untracked
                        ? t('notTracked')
                        : workoutType
                          ? workoutLabel(workoutType, t)
                          : t('noWorkout');

                      return (
                        <View
                          key={date ?? `${weekIndex}-${dayIndex}`}
                          accessible={Boolean(date)}
                          accessibilityLabel={date ? `${date}: ${status}` : undefined}
                          style={[
                            styles.cell,
                            {
                              borderRadius: radius.sm / 2,
                              borderColor: isToday ? colors.primary : 'transparent',
                              backgroundColor: vacation ? colors.warning : workoutType ? workoutColor(workoutType, colors) : colors.surfaceMuted,
                              opacity: vacation ? 1 : untracked ? 0.2 : future ? 0.42 : 1,
                            },
                            !date && styles.hiddenCell,
                          ]}
                        >
                          {workoutType === 'STRENGTH_CARDIO' ? (
                            <>
                              <View style={[styles.splitCellLeft, { backgroundColor: colors.strength }]} />
                              <View style={[styles.splitCellRight, { backgroundColor: colors.cardio }]} />
                              <View style={styles.workoutDot} />
                            </>
                          ) : workoutType ? <View style={styles.workoutDot} /> : null}
                        </View>
                      );
                    })}
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>
        </View>

        <View style={styles.navigationRow}>
          <ScrollButton
            direction="left"
            disabled={!canScrollLeft}
            onPress={() => scrollByPage(-1)}
            color={colors.primary}
            background={colors.surface}
            border={colors.border}
            label={t('previousMonth')}
          />
          <View style={[styles.scrollTrack, { backgroundColor: colors.surfaceMuted }]}>
            <View
              style={[
                styles.scrollThumb,
                {
                  backgroundColor: colors.primary,
                  width: `${thumbWidth}%`,
                  left: `${Math.min(100 - thumbWidth, Math.max(0, thumbLeft))}%`,
                },
              ]}
            />
          </View>
          <ScrollButton
            direction="right"
            disabled={!canScrollRight}
            onPress={() => scrollByPage(1)}
            color={colors.primary}
            background={colors.surface}
            border={colors.border}
            label={t('nextMonth')}
          />
        </View>
      </View>
    </Surface>
  );
}

function workoutColor(
  type: WorkoutType,
  colors: ReturnType<typeof useAppTheme>['colors'],
) {
  if (type === 'STRENGTH') return colors.strength;
  if (type === 'CARDIO') return colors.cardio;
  return colors.primary;
}

function workoutLabel(type: WorkoutType, t: ReturnType<typeof useI18n>['t']) {
  if (type === 'STRENGTH') return t('strength');
  if (type === 'CARDIO') return t('cardio');
  return t('both');
}

function Legend({ color, label, faded = false }: { color: string; label: string; faded?: boolean }) {
  return (
    <View style={[styles.legend, faded && styles.fadedLegend]}>
      <View style={[styles.legendCell, { backgroundColor: color }]} />
      <AppText variant="caption" muted>{label}</AppText>
    </View>
  );
}

function SplitLegend({ left, right, label }: { left: string; right: string; label: string }) {
  return (
    <View style={styles.legend}>
      <View style={styles.legendCell}>
        <View style={[styles.legendHalfLeft, { backgroundColor: left }]} />
        <View style={[styles.legendHalfRight, { backgroundColor: right }]} />
      </View>
      <AppText variant="caption" muted>{label}</AppText>
    </View>
  );
}

function ScrollButton({
  direction,
  disabled,
  onPress,
  color,
  background,
  border,
  label,
}: {
  direction: 'left' | 'right';
  disabled: boolean;
  onPress: () => void;
  color: string;
  background: string;
  border: string;
  label: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.scrollButton,
        { backgroundColor: background, borderColor: border },
        disabled && styles.disabledButton,
        pressed && !disabled && styles.pressedButton,
      ]}
    >
      <Ionicons name={direction === 'left' ? 'chevron-back' : 'chevron-forward'} size={17} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  surface: { padding: 0, overflow: 'hidden' },
  accent: { height: 4 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 16 },
  headerIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  headerCopy: { flex: 1, gap: 1 },
  countBadge: { minWidth: 58, borderRadius: 13, alignItems: 'center', paddingHorizontal: 8, paddingVertical: 5 },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 16, paddingTop: 14 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  fadedLegend: { opacity: 0.55 },
  legendCell: { width: 11, height: 11, borderRadius: 3, overflow: 'hidden', flexDirection: 'row' },
  legendHalfLeft: { width: '50%', height: '100%' },
  legendHalfRight: { width: '50%', height: '100%' },
  heatmapFrame: { margin: 12, padding: 10, borderWidth: 1, borderRadius: 14, gap: 10 },
  gridBody: { flexDirection: 'row' },
  dayLabels: { width: 23, paddingTop: 23, paddingRight: 5 },
  dayLabel: { height: CELL_SIZE, marginBottom: CELL_GAP, fontSize: 9, lineHeight: CELL_SIZE, textAlign: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { paddingRight: 1 },
  monthRow: { height: 23, flexDirection: 'row', gap: CELL_GAP },
  monthSlot: { width: CELL_SIZE, overflow: 'visible' },
  monthLabel: { position: 'absolute', width: 46, fontSize: 9, lineHeight: 16, textTransform: 'capitalize' },
  weeks: { flexDirection: 'row', gap: CELL_GAP },
  week: { gap: CELL_GAP },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  hiddenCell: { opacity: 0 },
  splitCellLeft: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '50%' },
  splitCellRight: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '50%' },
  workoutDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: '#FFFFFF' },
  navigationRow: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 10 },
  scrollButton: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  disabledButton: { opacity: 0.3 },
  pressedButton: { transform: [{ scale: 0.94 }], opacity: 0.75 },
  scrollTrack: { flex: 1, height: 5, borderRadius: 999, overflow: 'hidden' },
  scrollThumb: { position: 'absolute', height: '100%', borderRadius: 999 },
});
