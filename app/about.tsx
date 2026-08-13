import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { useAppTheme } from '@/theme/theme';

export default function AboutScreen() {
  const { colors } = useAppTheme();
  return (
    <Screen contentContainerStyle={styles.content}>
      <View style={[styles.mark, { backgroundColor: colors.primary }]}><AppText variant="heading" style={{ color: colors.onPrimary }}>R</AppText></View>
      <AppText variant="heading">RepDay</AppText>
      <AppText muted style={styles.center}>A calm, local-first way to track workout consistency and body measurements.</AppText>
      <Surface style={styles.card}>
        <AppText variant="label">Private by design</AppText>
        <AppText muted>There is no account, backend, analytics service, or cloud database. Your information stays in the local RepDay SQLite database unless you export it.</AppText>
      </Surface>
      <AppText variant="caption" muted>Body fat percentages are estimates based on body measurements and are not medical diagnoses.</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', gap: 12, paddingTop: 40 },
  mark: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center', maxWidth: 320 },
  card: { gap: 8, marginTop: 18, width: '100%' },
});
