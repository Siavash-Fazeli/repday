import * as Notifications from 'expo-notifications';
import { AppState, Alert } from 'react-native';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import { createRepositories } from '@/database/repositories';
import { createVacationRepository } from '@/database/vacationRepository';
import { useProfiles } from '@/features/profiles/ProfileContext';
import {
  cancelDailyReminders,
  notificationsAllowed,
  REMINDER_ENABLED_KEY,
  REMINDER_PROMPTED_KEY,
  requestReminderPermission,
  syncDailyReminders,
} from './reminderService';
import { settingToBoolean } from './reminderSchedule';
import { useI18n } from '@/i18n/I18nContext';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

interface ReminderContextValue {
  enabled: boolean;
  ready: boolean;
  permissionGranted: boolean;
  setEnabled: (enabled: boolean) => Promise<boolean>;
  refresh: () => Promise<void>;
}

const ReminderContext = createContext<ReminderContextValue | null>(null);

export function ReminderProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const repositories = useMemo(() => createRepositories(db), [db]);
  const vacations = useMemo(() => createVacationRepository(db), [db]);
  const { selectedProfile } = useProfiles();
  const { t } = useI18n();
  const profileId = selectedProfile?.id ?? null;
  const [enabled, setEnabledState] = useState(true);
  const [ready, setReady] = useState(false);
  const [prompted, setPrompted] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const promptingRef = useRef(false);

  const refresh = useCallback(async () => {
    if (!ready) return;
    try {
      const permission = await Notifications.getPermissionsAsync();
      const allowed = notificationsAllowed(permission);
      await syncDailyReminders({
        workouts: repositories.workouts,
        vacations,
        profileId,
        enabled: enabled && allowed,
        title: t('notificationTitle'),
        body: t('notificationBody'),
        channelName: t('reminders'),
      });
    } catch {
      // A reminder must never block the workout or settings flow.
    }
  }, [enabled, profileId, ready, repositories, t, vacations]);

  const setEnabled = useCallback(async (next: boolean): Promise<boolean> => {
    if (!next) {
      await repositories.settings.set(REMINDER_ENABLED_KEY, 'false');
      setEnabledState(false);
      setPermissionGranted(false);
      await cancelDailyReminders();
      return true;
    }
    const allowed = await requestReminderPermission(t('reminders'));
    setPermissionGranted(allowed);
    if (!allowed) {
      await repositories.settings.set(REMINDER_ENABLED_KEY, 'false');
      setEnabledState(false);
      await cancelDailyReminders();
      return false;
    }
    await repositories.settings.set(REMINDER_ENABLED_KEY, 'true');
    setEnabledState(true);
    await syncDailyReminders({
      workouts: repositories.workouts,
      vacations,
      profileId,
      enabled: true,
      title: t('notificationTitle'),
      body: t('notificationBody'),
      channelName: t('reminders'),
    });
    return true;
  }, [profileId, repositories, t, vacations]);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      repositories.settings.get(REMINDER_ENABLED_KEY),
      repositories.settings.get(REMINDER_PROMPTED_KEY),
      Notifications.getPermissionsAsync(),
    ]).then(([storedEnabled, storedPrompted, permission]) => {
      if (cancelled) return;
      setEnabledState(settingToBoolean(storedEnabled, true));
      setPrompted(storedPrompted === 'true');
      setPermissionGranted(notificationsAllowed(permission));
      setReady(true);
    }).catch(() => {
      if (!cancelled) setReady(true);
    });
    return () => { cancelled = true; };
  }, [repositories]);

  useEffect(() => {
    if (!ready || !enabled || !selectedProfile || prompted || promptingRef.current) return;
    promptingRef.current = true;
    void repositories.settings.set(REMINDER_PROMPTED_KEY, 'true').then(() => setPrompted(true));
    Alert.alert(t('reminderPermissionTitle'), t('reminderPermissionMessage'), [
      { text: t('notNow'), style: 'cancel', onPress: () => void setEnabled(false) },
      { text: t('enableReminders'), onPress: () => void setEnabled(true) },
    ]);
  }, [enabled, prompted, ready, repositories, selectedProfile, setEnabled, t]);

  useEffect(() => {
    if (ready) void refresh();
  }, [ready, refresh]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  const value = useMemo<ReminderContextValue>(() => ({ enabled, ready, permissionGranted, setEnabled, refresh }), [enabled, permissionGranted, ready, refresh, setEnabled]);
  return <ReminderContext.Provider value={value}>{children}</ReminderContext.Provider>;
}

export function useReminders(): ReminderContextValue {
  const value = useContext(ReminderContext);
  if (!value) throw new Error('useReminders must be used inside ReminderProvider');
  return value;
}
