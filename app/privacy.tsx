import { Ionicons } from '@expo/vector-icons';
import { Alert, Linking, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { PRIVACY_POLICY_URL } from '@/constants/legalLinks';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { formatDisplayDate } from '@/utils/date';

type PrivacySectionProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  copy: string;
};

function PrivacySection({ icon, title, copy }: PrivacySectionProps) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.section}>
      <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
        <Ionicons name={icon} size={21} color={colors.primary} />
      </View>
      <View style={styles.sectionCopy}>
        <AppText variant="label">{title}</AppText>
        <AppText muted>{copy}</AppText>
      </View>
    </View>
  );
}

export default function PrivacyScreen() {
  const { locale, t } = useI18n();
  const updated = formatDisplayDate('2026-10-12', { day: 'numeric', month: 'long', year: 'numeric' }, locale);

  const openPrivacyPolicy = () => {
    void Linking.openURL(PRIVACY_POLICY_URL).catch(() => {
      Alert.alert(t('error'), t('tryAgain'));
    });
  };

  return (
    <Screen contentContainerStyle={styles.content}>
      <Surface style={styles.card}>
        <PrivacySection icon="person-circle-outline" title={t('noAccountTitle')} copy={t('noAccountCopy')} />
        <PrivacySection icon="phone-portrait-outline" title={t('storedDataTitle')} copy={t('storedDataCopy')} />
        <PrivacySection icon="barbell-outline" title={t('training')} copy={`${t('trainingDataCopy')} ${t('draftHelp')} ${t('draftBackupHelp')} ${t('trainingResetCopy')}`} />
        <PrivacySection icon="sunny-outline" title={t('vacationDays')} copy={t('vacationPrivacyCopy')} />
        <PrivacySection icon="shield-checkmark-outline" title={t('sharingTitle')} copy={t('sharingCopy')} />
        <PrivacySection icon="trash-outline" title={t('deletionTitle')} copy={t('deletionCopy')} />
        <PrivacySection icon="document-outline" title={t('filesTitle')} copy={t('filesCopy')} />
        <PrivacySection icon="medkit-outline" title={t('medicalTitle')} copy={t('medicalCopy')} />
      </Surface>
      <AppButton
        icon="open-outline"
        label={t('openPrivacyPolicy')}
        onPress={openPrivacyPolicy}
        variant="secondary"
      />
      <AppText variant="caption" muted style={styles.updated}>{t('lastUpdated', { date: updated })}</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, paddingBottom: 36 },
  card: { gap: 20 },
  section: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  sectionCopy: { flex: 1, gap: 5 },
  updated: { textAlign: 'center' },
});
