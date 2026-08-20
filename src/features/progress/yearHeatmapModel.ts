import { WorkoutEntry } from '@/types/domain';
import { addDays, parseDateKey } from '@/utils/date';

const WEEK_WIDTH = 16;
const DAY_LABEL_WIDTH = 0;

export function buildHeatmapWeeks(year: number): (string | null)[][] {
  const start = `${year}-01-01`;
  const end = `${year}-12-31`;
  const leading = (parseDateKey(start).getDay() + 6) % 7;
  const flat: (string | null)[] = Array.from({ length: leading }, () => null);
  for (let date = start; date <= end; date = addDays(date, 1)) flat.push(date);
  while (flat.length % 7 !== 0) flat.push(null);
  return Array.from({ length: flat.length / 7 }, (_, index) => flat.slice(index * 7, index * 7 + 7));
}

export function findHeatmapFocusWeek(
  weeks: (string | null)[][],
  entries: WorkoutEntry[],
  today: string,
): number {
  const latestWorkout = entries.reduce(
    (latest, entry) => entry.date <= today && entry.date > latest ? entry.date : latest,
    '',
  );
  const focusDate = latestWorkout || today;
  return Math.max(0, weeks.findIndex((week) => week.includes(focusDate)));
}

export function calculateHeatmapScrollOffset(
  focusWeekIndex: number,
  viewportWidth: number,
  contentWidth: number,
): number {
  if (viewportWidth <= 0 || contentWidth <= viewportWidth) return 0;
  const desired = DAY_LABEL_WIDTH + ((focusWeekIndex + 1) * WEEK_WIDTH) - viewportWidth + (WEEK_WIDTH * 2);
  return Math.min(contentWidth - viewportWidth, Math.max(0, desired));
}

export function heatmapWeekdayLabels(locale: string): string[] {
  return Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    weekday: 'short',
  }).format(new Date(2024, 0, 1 + index, 12)));
}

export function heatmapMonthLabels(weeks: (string | null)[][], locale: string): (string | null)[] {
  return weeks.map((week) => {
    const firstOfMonth = week.find((date) => date?.endsWith('-01'));
    if (!firstOfMonth) return null;
    return new Intl.DateTimeFormat(locale, {
      calendar: 'gregory',
      month: 'short',
    }).format(parseDateKey(firstOfMonth));
  });
}
