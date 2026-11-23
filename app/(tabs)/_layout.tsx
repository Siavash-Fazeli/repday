import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Redirect, Tabs, router } from 'expo-router';

import { useProfiles } from '@/features/profiles/ProfileContext';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';

function SettingsButton() {
  const { colors } = useAppTheme();
  const { t } = useI18n();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('settings')} hitSlop={10} onPress={() => router.push('/settings')} style={styles.settings}>
      <Ionicons name="settings-outline" size={23} color={colors.text} />
    </Pressable>
  );
}

export default function TabLayout() {
  const { loading, selectedProfile } = useProfiles();
  const { colors } = useAppTheme();
  const { t } = useI18n();
  if (loading) return <View style={[styles.loading, { backgroundColor: colors.background }]}><ActivityIndicator color={colors.primary} /></View>;
  if (!selectedProfile) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        headerRight: SettingsButton,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('calendar'), tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" color={color} size={size} /> }} />
      <Tabs.Screen name="training" options={{ title: t('training'), tabBarIcon: ({ color, size }) => <Ionicons name="barbell-outline" color={color} size={size} /> }} />
      <Tabs.Screen name="progress" options={{ title: t('progress'), tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart-outline" color={color} size={size} /> }} />
      <Tabs.Screen name="body" options={{ title: t('body'), tabBarIcon: ({ color, size }) => <Ionicons name="body-outline" color={color} size={size} /> }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  settings: { minWidth: 44, minHeight: 44, marginRight: 6, alignItems: 'center', justifyContent: 'center' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
