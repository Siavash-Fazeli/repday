import { Suspense } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { migrateDatabase } from '@/database/migrations';
import { ProfileProvider } from '@/features/profiles/ProfileContext';
import { useAppTheme } from '@/theme/theme';

function AppNavigator() {
  const { colors, dark } = useAppTheme();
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
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="profiles" options={{ title: 'Switch profile' }} />
        <Stack.Screen name="profile-form" options={{ title: 'Profile' }} />
        <Stack.Screen name="measurement-form" options={{ title: 'Measurement', presentation: 'modal' }} />
        <Stack.Screen name="backup" options={{ title: 'Backup & Restore' }} />
        <Stack.Screen name="about" options={{ title: 'About RepDay' }} />
      </Stack>
    </>
  );
}

function Loading() {
  const { colors } = useAppTheme();
  return <View style={[styles.loading, { backgroundColor: colors.background }]}><ActivityIndicator color={colors.primary} /></View>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.fill}>
      <Suspense fallback={<Loading />}>
        <SQLiteProvider databaseName="repday.db" onInit={migrateDatabase} useSuspense>
          <ProfileProvider>
            <AppNavigator />
          </ProfileProvider>
        </SQLiteProvider>
      </Suspense>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center' } });
