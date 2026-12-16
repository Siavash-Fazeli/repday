import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { Repositories } from '@/database/repositories';
import { createVacationRepository } from '@/database/vacationRepository';
import { ANNUAL_VACATION_DAYS, vacationDateSet } from '@/features/vacations/vacations';
import { addDays, toDateKey } from '@/utils/date';
import { buildReminderCandidates, REMINDER_WINDOW_DAYS } from './reminderSchedule';

export const REMINDER_ENABLED_KEY = 'daily_workout_reminder_enabled';
export const REMINDER_PROMPTED_KEY = 'daily_workout_reminder_prompted';
export const REMINDER_CHANNEL_ID = 'workout-reminders';
export const REMINDER_KIND = 'repday-workout-reminder';
let reminderQueue: Promise<void> = Promise.resolve();

function enqueueReminderOperation<T>(operation: () => Promise<T>): Promise<T> {
  const result = reminderQueue.then(operation, operation);
  reminderQueue = result.then(() => undefined, () => undefined);
  return result;
}

export function notificationsAllowed(status: Notifications.NotificationPermissionsStatus): boolean {
  return status.granted || status.ios?.status === Notifications.IosAuthorizationStatus.AUTHORIZED
    || status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
    || status.ios?.status === Notifications.IosAuthorizationStatus.EPHEMERAL;
}

export async function ensureReminderChannel(channelName: string): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: channelName,
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: 'default',
    vibrationPattern: [0, 200, 120, 200],
  });
}

export async function requestReminderPermission(channelName: string): Promise<boolean> {
  await ensureReminderChannel(channelName);
  let status = await Notifications.getPermissionsAsync();
  if (!notificationsAllowed(status)) {
    status = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  }
  return notificationsAllowed(status);
}

async function cancelDailyRemindersNow(): Promise<void> {
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  const ours = pending.filter((request) => request.content.data?.kind === REMINDER_KIND);
  await Promise.all(ours.map((request) => Notifications.cancelScheduledNotificationAsync(request.identifier)));
}

export function cancelDailyReminders(): Promise<void> {
  return enqueueReminderOperation(cancelDailyRemindersNow);
}

interface SyncDailyRemindersInput {
  workouts: Pick<Repositories['workouts'], 'listRange'>;
  vacations: Pick<ReturnType<typeof createVacationRepository>, 'listRange'>;
  profileId: string | null;
  enabled: boolean;
  title: string;
  body: string;
  channelName: string;
  now?: Date;
}

async function syncDailyRemindersNow({
  workouts,
  vacations,
  profileId,
  enabled,
  title,
  body,
  channelName,
  now = new Date(),
}: SyncDailyRemindersInput): Promise<boolean> {
  await cancelDailyRemindersNow();
  if (!enabled || !profileId) return false;
  const permission = await Notifications.getPermissionsAsync();
  if (!notificationsAllowed(permission)) return false;

  await ensureReminderChannel(channelName);
  const firstDate = toDateKey(now);
  // The scheduling window can cross New Year and use two annual allowances.
  const lastDate = addDays(firstDate, REMINDER_WINDOW_DAYS + 2 * ANNUAL_VACATION_DAYS - 1);
  const [entries, ranges] = await Promise.all([
    workouts.listRange(profileId, firstDate, lastDate),
    vacations.listRange(profileId, firstDate, lastDate),
  ]);
  const candidates = buildReminderCandidates(
    now, new Set(entries.map((entry) => entry.date)), REMINDER_WINDOW_DAYS, vacationDateSet(ranges, firstDate, lastDate),
  );

  await Promise.all(candidates.map((candidate) => Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: 'default',
      data: { kind: REMINDER_KIND, date: candidate.dateKey, profileId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: candidate.triggerDate,
      channelId: Platform.OS === 'android' ? REMINDER_CHANNEL_ID : undefined,
    },
  })));
  return true;
}

export function syncDailyReminders(input: SyncDailyRemindersInput): Promise<boolean> {
  return enqueueReminderOperation(() => syncDailyRemindersNow(input));
}
