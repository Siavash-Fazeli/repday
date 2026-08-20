import { ProgressPeriod } from './statistics';
import { WorkoutEntry } from '@/types/domain';
import { addDays, parseDateKey } from '@/utils/date';

export interface ActivityBar {
  key: string;
  label: string;
  value: number;
  future: boolean;
  tracked: boolean;
}

function uniqueWorkoutDates(entries: WorkoutEntry[]): Set<string> {
  return new Set(entries.map((entry) => entry.date));
}

export function createActivityBars(
  entries: WorkoutEntry[],
  period: ProgressPeriod,
  periodStart: string,
  periodEnd: string,
  trackingStart: string,
  today: string,
  locale: string,
): ActivityBar[] {
  const workoutDates = uniqueWorkoutDates(entries);

  if (period === 'year') {
    const year = Number(periodStart.slice(0, 4));
    return Array.from({ length: 12 }, (_, month) => {
      const start = `${year}-${String(month + 1).padStart(2, '0')}-01`;
      const endDate = new Date(year, month + 1, 0, 12);
      const end = `${year}-${String(month + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;
      let value = 0;
      for (const date of workoutDates) if (date >= start && date <= end && date >= trackingStart && date <= today) value += 1;
      return {
        key: start,
        label: new Intl.DateTimeFormat(locale, { calendar: 'gregory', month: 'narrow' }).format(parseDateKey(start)),
        value,
        future: start > today,
        tracked: end >= trackingStart,
      };
    });
  }

  const bars: ActivityBar[] = [];
  for (let date = periodStart; date <= periodEnd; date = addDays(date, 1)) {
    const parsed = parseDateKey(date);
    const label = period === 'week'
      ? new Intl.DateTimeFormat(locale, { calendar: 'gregory', weekday: 'narrow' }).format(parsed)
      : String(parsed.getDate());
    bars.push({
      key: date,
      label,
      value: workoutDates.has(date) && date >= trackingStart && date <= today ? 1 : 0,
      future: date > today,
      tracked: date >= trackingStart,
    });
  }
  return bars;
}
