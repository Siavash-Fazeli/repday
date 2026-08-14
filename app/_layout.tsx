import { Suspense, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { migrateDatabase } from '@/database/migrations';
import { LaunchSplash } from '@/components/LaunchSplash';
import { ProfileProvider } from '@/features/profiles/ProfileContext';
import { I18nProvider, useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { LAUNCH_SPLASH_DURATION_MS } from '@/utils/launchSplash';

function AppNavigator() {
  const { colors, dark } = useAppTheme();
  const { t } = useI18n();
  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="settings" options={{ title: t('settings') }} />
        <Stack.Screen name="language" options={{ title: t('chooseLanguage') }} />
        <Stack.Screen name="profiles" options={{ title: t('switchProfile') }} />
        <Stack.Screen name="profile-form" options={{ title: t('profile') }} />
        <Stack.Screen name="measurement-form" options={{ title: t('addMeasurement'), presentation: 'modal' }} />
        <Stack.Screen name="backup" options={{ title: t('backupRestore') }} />
        <Stack.Screen name="privacy" options={{ title: t('privacyData') }} />
        <Stack.Screen name="about" options={{ title: t('about') }} />
      </Stack>
    </>
  );
}

function Loading() {
  const { colors } = useAppTheme();
  return <View style={[styles.loading, { backgroundColor: colors.background }]}><ActivityIndicator color={colors.primary} /></View>;
}

export default function RootLayout() {
  const [showLaunchSplash, setShowLaunchSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowLaunchSplash(false), LAUNCH_SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <GestureHandlerRootView style={styles.fill}>
      <Suspense fallback={<Loading />}>
        <SQLiteProvider databaseName="repday.db" onInit={migrateDatabase} useSuspense>
          <I18nProvider>
            <ProfileProvider>
              <AppNavigator />
            </ProfileProvider>
          </I18nProvider>
        </SQLiteProvider>
      </Suspense>
      {showLaunchSplash ? <LaunchSplash /> : null}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center' } });
