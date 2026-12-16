import { addDays, daysInclusive, isDateKey } from '@/utils/date';

export const ANNUAL_VACATION_DAYS = 30;

export interface VacationDates {
  startDate: string;
  endDate: string;
}

export interface Vacation extends VacationDates {
  id: string;
  profileId: string;
}

export type VacationIssue = 'vacationInvalidDates' | 'vacationOverlap' | 'vacationLimitReached';

export class VacationValidationError extends Error {
  constructor(readonly issue: VacationIssue) {
    super(issue);
  }
}

export class VacationEntryError extends Error {
  constructor() {
    super('vacationEntryBlocked');
  }
}

export function validVacationDates({ startDate, endDate }: VacationDates): boolean {
  return typeof startDate === 'string' && typeof endDate === 'string' &&
    startDate >= '1000-01-01' && isDateKey(startDate) && isDateKey(endDate) && startDate <= endDate;
}

export function daysInRange(range: VacationDates, start: string, end: string): number {
  const first = range.startDate > start ? range.startDate : start;
  const last = range.endDate < end ? range.endDate : end;
  return first <= last ? daysInclusive(first, last) : 0;
}

export function vacationDaysInYear(vacations: VacationDates[], year: string): number {
  return vacations.reduce((sum, range) => sum + daysInRange(range, `${year}-01-01`, `${year}-12-31`), 0);
}

export function vacationIssue(dates: VacationDates, otherRanges: VacationDates[]): VacationIssue | null {
  if (!validVacationDates(dates)) return 'vacationInvalidDates';
  if (otherRanges.some((range) => range.startDate <= dates.endDate && range.endDate >= dates.startDate)) return 'vacationOverlap';
  // A valid continuous range spans at most two years and 60 days.
  if (daysInclusive(dates.startDate, dates.endDate) > ANNUAL_VACATION_DAYS * 2) return 'vacationLimitReached';
  const years = new Set([dates.startDate.slice(0, 4), dates.endDate.slice(0, 4)]);
  for (const year of years) {
    if (vacationDaysInYear([...otherRanges, dates], year) > ANNUAL_VACATION_DAYS) return 'vacationLimitReached';
  }
  return null;
}

export function vacationDateSet(ranges: VacationDates[], start: string, end: string): Set<string> {
  const dates = new Set<string>();
  for (const range of ranges) {
    const first = range.startDate > start ? range.startDate : start;
    const last = range.endDate < end ? range.endDate : end;
    for (let date = first; date <= last; date = addDays(date, 1)) {
      dates.add(date);
      if (date === last) break;
    }
  }
  return dates;
}
