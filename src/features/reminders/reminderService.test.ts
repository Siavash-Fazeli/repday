import { describe, expect, it } from 'vitest';

import { buildReminderCandidates, REMINDER_HOUR, settingToBoolean } from './reminderSchedule';

describe('workout reminder scheduling', () => {
  it('defaults a missing setting to enabled', () => {
    expect(settingToBoolean(null, true)).toBe(true);
    expect(settingToBoolean('false', true)).toBe(false);
    expect(settingToBoolean('true', false)).toBe(true);
  });

  it('includes today before 22:00 and skips a day with a workout', () => {
    const now = new Date(2026, 7, 20, 21, 30);
    const candidates = buildReminderCandidates(now, new Set(['2026-08-21']), 3);
    expect(candidates.map((item) => item.dateKey)).toEqual(['2026-08-20', '2026-08-22']);
    expect(candidates[0]!.triggerDate.getHours()).toBe(REMINDER_HOUR);
  });

  it('starts tomorrow once today\'s reminder time has passed', () => {
    const now = new Date(2026, 7, 20, 22, 1);
    const candidates = buildReminderCandidates(now, new Set(), 2);
    expect(candidates.map((item) => item.dateKey)).toEqual(['2026-08-21']);
  });

  it('uses local calendar dates across daylight-saving changes', () => {
    const now = new Date(2026, 9, 24, 12, 0);
    const candidates = buildReminderCandidates(now, new Set(), 3);
    expect(candidates.map((item) => item.dateKey)).toEqual(['2026-10-24', '2026-10-25', '2026-10-26']);
    expect(candidates.every((item) => item.triggerDate.getHours() === REMINDER_HOUR)).toBe(true);
  });
});
