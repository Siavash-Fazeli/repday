import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { addMonths, calendarGrid, formatDisplayDate, formatMonth } from '@/utils/date';
import { AppText } from './AppText';

interface CalendarDayPickerProps {
  value: string;
  minimum: string;
  maximum: string;
  onSelect: (date: string) => void;
}

export function CalendarDayPicker({ value, minimum, maximum, onSelect }: CalendarDayPickerProps) {
  const { locale, t } = useI18n();
  const { colors } = useAppTheme();
  const firstMonth = minimum.slice(0, 7);
  const lastMonth = maximum.slice(0, 7);
  const [month, setMonth] = useState(value.slice(0, 7));
  const weekday = new Intl.DateTimeFormat(locale, { calendar: 'gregory', weekday: 'narrow' });
  const number = new Intl.NumberFormat(locale);
  const navigation = [
    { offset: -12, icon: 'play-back-outline', label: t('previousYear') },
    { offset: -1, icon: 'chevron-back', label: t('previousMonth') },
    { offset: 1, icon: 'chevron-forward', label: t('nextMonth') },
    { offset: 12, icon: 'play-forward-outline', label: t('nextYear') },
  ] as const;

  return <View style={styles.calendar}>
    <AppText variant="label" accessibilityLiveRegion="polite" style={styles.month}>{formatMonth(month, locale)}</AppText>
    <View style={styles.navigation}>
      {navigation.map(({ offset, icon, label }) => {
        const disabled = month === (offset < 0 ? firstMonth : lastMonth);
        const destination = addMonths(month, offset);
        const clamped = destination.length > 7 ? lastMonth
          : destination.length < 7 || destination < firstMonth ? firstMonth
          : destination > lastMonth ? lastMonth : destination;
        return <Pressable key={offset} accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
          accessibilityState={{ disabled }} onPress={() => setMonth(clamped)} style={styles.arrow}>
          <Ionicons name={icon} size={20} color={colors.text} style={{ opacity: disabled ? 0.25 : 1 }} />
        </Pressable>;
      })}
    </View>
    <View style={styles.grid}>
      {Array.from({ length: 7 }, (_, index) => <AppText key={index} variant="caption" muted style={styles.weekday}>
        {weekday.format(new Date(2024, 0, index + 1))}
      </AppText>)}
      {calendarGrid(month).map((date, index) => {
        if (!date) return <View key={index} style={styles.day} />;
        const selected = date === value;
        const disabled = date < minimum || date > maximum;
        return <Pressable key={date} accessibilityRole="button" accessibilityState={{ disabled, selected }} disabled={disabled}
          accessibilityLabel={formatDisplayDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, locale)}
          onPress={() => onSelect(date)} style={({ pressed }) => [styles.day, { opacity: disabled ? 0.3 : pressed ? 0.65 : 1 }]}>
          <View style={[styles.number, selected && { backgroundColor: colors.primary }]}>
            <AppText variant="label" style={selected ? { color: colors.onPrimary } : undefined}>{number.format(Number(date.slice(-2)))}</AppText>
          </View>
        </Pressable>;
      })}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  calendar: { gap: 4 },
  month: { textAlign: 'center' },
  navigation: { flexDirection: 'row', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: `${100 / 7}%`, textAlign: 'center', paddingBottom: 4 },
  day: { width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' },
  number: { minWidth: 31, height: 31, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
