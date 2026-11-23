import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { extendRest, pauseRest, remainingRestMs, RestSettings, resumeRest, startRest } from './restTimer';

export function RestTimerCard({ value, onChange }: { value: RestSettings; onChange: (value: RestSettings) => void }) {
  const { t } = useI18n();
  const { colors } = useAppTheme();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (value.timer?.endsAt == null) return;
    const endsAt = value.timer.endsAt;
    const interval = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= endsAt) clearInterval(interval);
    }, 500);
    const subscription = AppState.addEventListener('change', () => setNow(Date.now()));
    return () => { clearInterval(interval); subscription.remove(); };
  }, [value.timer?.endsAt]);
  const seconds = value.timer ? Math.ceil(remainingRestMs(value.timer, now) / 1000) : value.seconds;
  const running = value.timer?.endsAt != null && seconds > 0;
  const paused = value.timer?.endsAt === null && seconds > 0;
  const finished = value.timer !== null && seconds === 0;
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return <Surface style={styles.card}>
    <View style={styles.row}><Ionicons name="timer-outline" size={24} color={colors.primary} /><AppText variant="title">{t('restTimer')}</AppText></View>
    <AppText variant="hero" accessibilityLabel={`${t('restTimer')}: ${time}`} style={{ color: colors.primary, fontVariant: ['tabular-nums'] }}>{time}</AppText>
    {finished && <AppText accessibilityLiveRegion="polite">{t('restFinished')}</AppText>}
    <View style={styles.row}>{[30, 60, 90, 120, 180].map((duration) => <Pressable key={duration} accessibilityRole="radio" aria-checked={value.seconds === duration} accessibilityLabel={t('restSeconds', { seconds: duration })} onPress={() => onChange({ ...value, seconds: duration })} style={[styles.preset, { borderColor: value.seconds === duration ? colors.primary : colors.border, backgroundColor: value.seconds === duration ? colors.primarySoft : colors.surface }]}><AppText variant="label">{duration}s</AppText></Pressable>)}</View>
    <View style={styles.row}>
      <AppButton label={t(running ? 'pauseRest' : paused ? 'resumeRest' : 'startRest')} icon={running ? 'pause' : 'play'} onPress={() => onChange({ ...value, timer: running && value.timer ? pauseRest(value.timer) : paused && value.timer ? resumeRest(value.timer) : startRest(value.seconds) })} />
      {value.timer && <><AppButton label={t('extendRest')} variant="secondary" onPress={() => onChange({ ...value, timer: extendRest(value.timer!) })} /><AppButton label={t('resetRest')} variant="ghost" onPress={() => onChange({ ...value, timer: null })} /></>}
    </View>
    <Pressable accessibilityRole="switch" accessibilityLabel={t('autoRest')} aria-checked={value.autoStart} onPress={() => onChange({ ...value, autoStart: !value.autoStart })} style={styles.row}>
      <Ionicons name={value.autoStart ? 'checkbox' : 'square-outline'} size={25} color={colors.primary} />
      <AppText style={styles.switchText}>{t('autoRest')}</AppText>
    </Pressable>
    <AppText variant="caption" muted>{t('restTimerHelp')}</AppText>
  </Surface>;
}
const styles = StyleSheet.create({ card: { gap: 12 }, row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }, preset: { minWidth: 48, minHeight: 44, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, switchText: { flex: 1 } });
