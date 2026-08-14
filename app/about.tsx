import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';

type InfoCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  copy: string;
};

function InfoCard({ icon, title, copy }: InfoCardProps) {
  const { colors } = useAppTheme();
  return (
    <Surface style={styles.card}>
      <View style={[styles.cardIcon, { backgroundColor: colors.primarySoft }]}>
        <Ionicons name={icon} size={21} color={colors.primary} />
      </View>
      <View style={styles.cardCopy}>
        <AppText variant="label">{title}</AppText>
        <AppText muted>{copy}</AppText>
      </View>
    </Surface>
  );
}

export default function AboutScreen() {
  const { t } = useI18n();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Image source={require('../assets/icon.png')} style={styles.icon} accessibilityIgnoresInvertColors />
        <View style={styles.heroCopy}>
          <AppText variant="heading">RepDay</AppText>
          <AppText variant="caption" muted>{t('appVersion')} {version}</AppText>
        </View>
      </View>

      <AppText style={styles.intro}>{t('aboutIntro')}</AppText>

      <InfoCard icon="calendar-outline" title={t('aboutTrackingTitle')} copy={t('aboutTrackingCopy')} />
      <InfoCard icon="cloud-offline-outline" title={t('aboutOfflineTitle')} copy={t('aboutOfflineCopy')} />
      <InfoCard icon="lock-closed-outline" title={t('sharingTitle')} copy={t('sharingCopy')} />
      <InfoCard icon="medkit-outline" title={t('medicalTitle')} copy={t('medicalCopy')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, paddingBottom: 36 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 4 },
  icon: { width: 76, height: 76, borderRadius: 18 },
  heroCopy: { flex: 1, gap: 2 },
  intro: { marginBottom: 4 },
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  cardIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardCopy: { flex: 1, gap: 5 },
});
