import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';

import { useProfiles } from '@/features/profiles/ProfileContext';
import { useAppTheme } from '@/theme/theme';

export default function Index() {
  const { loading, selectedProfile } = useProfiles();
  const { colors } = useAppTheme();
  if (loading) return <View style={[styles.loading, { backgroundColor: colors.background }]}><ActivityIndicator color={colors.primary} /></View>;
  return <Redirect href={selectedProfile ? '/(tabs)' : '/onboarding'} />;
}

const styles = StyleSheet.create({ loading: { flex: 1, alignItems: 'center', justifyContent: 'center' } });
