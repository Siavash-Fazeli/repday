import { addDays, toDateKey } from '@/utils/date';

export const REMINDER_HOUR = 22;
export const REMINDER_WINDOW_DAYS = 30;

export interface ReminderCandidate {
  dateKey: string;
  triggerDate: Date;
}

export function settingToBoolean(value: string | null, fallback: boolean): boolean {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return fallback;
}

export function buildReminderCandidates(
  now: Date,
  workoutDates: ReadonlySet<string>,
  windowDays = REMINDER_WINDOW_DAYS,
): ReminderCandidate[] {
  const today = toDateKey(now);
  const candidates: ReminderCandidate[] = [];
  for (let offset = 0; offset < windowDays; offset += 1) {
    const dateKey = addDays(today, offset);
    if (workoutDates.has(dateKey)) continue;
    const [year = 0, month = 1, day = 1] = dateKey.split('-').map(Number);
    const triggerDate = new Date(year, month - 1, day, REMINDER_HOUR, 0, 0, 0);
    if (triggerDate.getTime() > now.getTime()) candidates.push({ dateKey, triggerDate });
  }
  return candidates;
}
