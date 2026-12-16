import { Link } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import type { ExerciseVideo } from './exerciseVideos';

export function ExerciseVideoLink({ video, onOpen }: { video: ExerciseVideo; onOpen?: () => void }) {
  const { t } = useI18n();
  const { colors, radius } = useAppTheme();
  const [failed, setFailed] = useState(false);

  const open = async () => {
    onOpen?.();
    setFailed(false);
    try {
      await Linking.openURL(video.url);
    } catch {
      setFailed(true);
    }
  };

  return <View style={styles.section}>
    {Platform.OS === 'web' ? (
      <Link href={video.url} target="_self" rel="noreferrer" onPress={onOpen}
        style={[styles.link, { backgroundColor: colors.primary, color: colors.onPrimary, borderRadius: radius.md }]}>
        {t('visualOpenVideo')}
      </Link>
    ) : <AppButton label={t('visualOpenVideo')} icon="play-circle-outline" onPress={() => void open()} />}
    <AppText variant="caption" muted>{t('visualVideoHelp', { provider: video.provider })}</AppText>
    {failed && <AppText accessibilityRole="alert">{t('visualVideoError')}</AppText>}
  </View>;
}

const styles = StyleSheet.create({
  section: { gap: 6 },
  link: { minHeight: 48, paddingVertical: 14, paddingHorizontal: 18, textAlign: 'center', fontSize: 15, lineHeight: 20, fontWeight: '600' },
});
