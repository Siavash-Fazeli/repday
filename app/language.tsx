import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { LanguagePreference, languageInfo } from '@/i18n/translations';
import { useAppTheme } from '@/theme/theme';

export default function LanguageScreen() {
  const { colors } = useAppTheme();
  const { preference, language, deviceLanguage, languages, t, setLanguagePreference } = useI18n();
  const deviceInfo = languageInfo(deviceLanguage);
  const selectedInfo = languageInfo(language);

  const select = async (next: LanguagePreference) => {
    await setLanguagePreference(next);
    await Haptics.selectionAsync();
  };

  return (
    <Screen contentContainerStyle={styles.content}>
      <Surface style={styles.summary}>
        <View style={styles.summaryRow}>
          <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="phone-portrait-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.copy}>
            <AppText variant="caption" muted>{t('deviceLanguage')}</AppText>
            <AppText variant="label">{deviceInfo.flag} {deviceInfo.nativeName}</AppText>
          </View>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryRow}>
          <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="checkmark-circle-outline" size={21} color={colors.primary} />
          </View>
          <View style={styles.copy}>
            <AppText variant="caption" muted>{t('selectedLanguage')}</AppText>
            <AppText variant="label">{selectedInfo.flag} {selectedInfo.nativeName}</AppText>
          </View>
        </View>
      </Surface>

      <AppText variant="label" muted style={styles.sectionTitle}>{t('chooseLanguage')}</AppText>
      <Surface style={styles.list}>
        <Pressable
          accessibilityRole="radio"
          accessibilityState={{ selected: preference === 'system' }}
          onPress={() => void select('system')}
          style={styles.row}
        >
          <View style={[styles.iconBox, { backgroundColor: colors.surfaceMuted }]}>
            <Ionicons name="globe-outline" size={23} color={colors.text} />
          </View>
          <View style={styles.copy}>
            <AppText variant="label">{t('useDeviceLanguage')}</AppText>
            <AppText variant="caption" muted>{deviceInfo.flag} {deviceInfo.nativeName}</AppText>
          </View>
          {preference === 'system' ? <Ionicons name="checkmark-circle" size={24} color={colors.primary} /> : null}
        </Pressable>

        {languages.map((item) => (
          <Pressable
            key={item.code}
            accessibilityRole="radio"
            accessibilityState={{ selected: preference === item.code }}
            onPress={() => void select(item.code)}
            style={[styles.row, { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth }]}
          >
            <View style={styles.iconBox}>
              <AppText style={styles.flag}>{item.flag}</AppText>
            </View>
            <AppText variant="label" style={styles.copy}>{item.nativeName}</AppText>
            {preference === item.code ? <Ionicons name="checkmark-circle" size={24} color={colors.primary} /> : null}
          </Pressable>
        ))}
      </Surface>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, paddingBottom: 36 },
  summary: { gap: 12 },
  summaryRow: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 12 },
  summaryDivider: { height: StyleSheet.hairlineWidth, marginLeft: 46 },
  sectionTitle: { marginTop: 8, paddingHorizontal: 4 },
  list: { padding: 0, overflow: 'hidden' },
  row: { minHeight: 64, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  flag: { fontSize: 24, lineHeight: 32 },
  copy: { flex: 1, gap: 2 },
});
