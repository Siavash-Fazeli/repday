import { describe, expect, it, vi } from 'vitest';

import { buildReminderCandidates, REMINDER_HOUR, settingToBoolean } from './reminderSchedule';
import { vacationDateSet } from '@/features/vacations/vacations';
import { REMINDER_KIND, syncDailyReminders } from './reminderService';

const notifications = vi.hoisted(() => ({
  cancelScheduledNotificationAsync: vi.fn(),
  getAllScheduledNotificationsAsync: vi.fn(),
  getPermissionsAsync: vi.fn(async () => ({ granted: true })),
  scheduleNotificationAsync: vi.fn(),
}));
vi.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
vi.mock('expo-notifications', () => ({ ...notifications, SchedulableTriggerInputTypes: { DATE: 'date' } }));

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

  it('skips the inclusive vacation range and keeps reminders for dates after it', () => {
    const now = new Date(2026, 11, 25, 12);
    const daysOff = vacationDateSet([{ startDate: '2026-12-25', endDate: '2027-01-03' }], '2026-12-25', '2027-01-10');
    const candidates = buildReminderCandidates(now, new Set(['2027-01-04']), 3, daysOff);
    expect(candidates.map((item) => item.dateKey)).toEqual(['2027-01-05', '2027-01-06']);
  });

  it('cancels the previously scheduled notification and restores it when the vacation is removed', async () => {
    const now = new Date(2026, 11, 25, 12);
    const profileId = 'repday-profile';
    const scheduledDate = '2026-12-25';
    notifications.getAllScheduledNotificationsAsync.mockResolvedValue([
      { identifier: 'pending-workout', content: { data: { kind: REMINDER_KIND, date: scheduledDate } } },
      { identifier: 'other', content: { data: { kind: 'other' } } },
    ]);
    const listRange = vi.fn().mockResolvedValue([{ id: 'vacation', profileId, startDate: scheduledDate, endDate: '2027-01-03' }]);
    const input = {
      now, profileId, enabled: true, title: 'Workout', body: 'Reminder', channelName: 'Workout',
      workouts: { listRange: vi.fn().mockResolvedValue([{ date: '2027-01-04' }]) },
      vacations: { listRange },
    };
    await syncDailyReminders(input);
    expect(notifications.cancelScheduledNotificationAsync.mock.calls).toEqual([['pending-workout']]);
    expect(notifications.scheduleNotificationAsync.mock.calls[0]?.[0].content.data.date).toBe('2027-01-05');
    expect(listRange).toHaveBeenCalledWith(profileId, scheduledDate, expect.any(String));

    notifications.scheduleNotificationAsync.mockClear();
    listRange.mockResolvedValue([]);
    await syncDailyReminders(input);
    expect(notifications.scheduleNotificationAsync.mock.calls[0]?.[0].content.data.date).toBe(scheduledDate);
  });
});
