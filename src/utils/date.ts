const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(key: string): Date {
  if (!DATE_KEY_PATTERN.test(key)) {
    throw new Error(`Invalid local date: ${key}`);
  }
  const [yearText, monthText, dayText] = key.split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const parsed = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    throw new Error(`Invalid local date: ${key}`);
  }
  return parsed;
}

export function isDateKey(value: string): boolean {
  try {
    parseDateKey(value);
    return true;
  } catch {
    return false;
  }
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function addDays(key: string, amount: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

export function startOfWeekKey(key: string): string {
  const date = parseDateKey(key);
  const mondayOffset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - mondayOffset);
  return toDateKey(date);
}

export function endOfWeekKey(key: string): string {
  return addDays(startOfWeekKey(key), 6);
}

export function startOfMonthKey(key: string): string {
  const date = parseDateKey(key);
  return toDateKey(new Date(date.getFullYear(), date.getMonth(), 1, 12));
}

export function endOfMonthKey(key: string): string {
  const date = parseDateKey(key);
  return toDateKey(new Date(date.getFullYear(), date.getMonth() + 1, 0, 12));
}

export function startOfYearKey(key: string): string {
  const date = parseDateKey(key);
  return `${date.getFullYear()}-01-01`;
}

export function endOfYearKey(key: string): string {
  const date = parseDateKey(key);
  return `${date.getFullYear()}-12-31`;
}

export function daysInclusive(startKey: string, endKey: string): number {
  const start = parseDateKey(startKey);
  const end = parseDateKey(endKey);
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.floor((endUtc - startUtc) / 86_400_000) + 1;
}

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function monthBounds(month: string): { start: string; end: string } {
  return {
    start: `${month}-01`,
    end: endOfMonthKey(`${month}-01`),
  };
}

export function addMonths(month: string, amount: number): string {
  const [yearText, monthText] = month.split('-');
  const date = new Date(Number(yearText), Number(monthText) - 1 + amount, 1, 12);
  return monthKey(date);
}

export function calendarGrid(month: string): (string | null)[] {
  const { start, end } = monthBounds(month);
  const first = parseDateKey(start);
  const leading = (first.getDay() + 6) % 7;
  const dayCount = parseDateKey(end).getDate();
  const cells: (string | null)[] = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= dayCount; day += 1) {
    cells.push(`${month}-${String(day).padStart(2, '0')}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function formatDisplayDate(key: string, options?: Intl.DateTimeFormatOptions, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { ...(options ?? {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }), calendar: 'gregory' }).format(parseDateKey(key));
}

export function formatMonth(month: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { calendar: 'gregory', month: 'long', year: 'numeric' }).format(
    parseDateKey(`${month}-01`),
  );
}
