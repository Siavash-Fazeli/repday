import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { useAppTheme } from '@/theme/theme';

export function EmptyState({ icon, title, message }: { icon: keyof typeof Ionicons.glyphMap; title: string; message: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={34} color={colors.textMuted} />
      <AppText variant="title" style={styles.center}>{title}</AppText>
      <AppText muted style={styles.center}>{message}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 24, gap: 8 },
  center: { textAlign: 'center' },
});
