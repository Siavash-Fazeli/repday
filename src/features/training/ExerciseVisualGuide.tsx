import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, Linking, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { ChoiceChip } from './ExerciseFilters';
import { ExerciseDrawing } from './ExerciseDrawing';
import { ExerciseVisual, exerciseVideo, visualCopy } from './exerciseVisuals';

export function ExerciseVisualGuide({ id, name, visual }: { id: string; name: string; visual: ExerciseVisual }) {
  const { language, t } = useI18n();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [linkError, setLinkError] = useState(false);
  const video = exerciseVideo(id);
  const current = visual.frames[index]!;
  const choose = (next: number) => { setPlaying(false); setIndex(next); };
  useFocusEffect(useCallback(() => () => setPlaying(false), []));
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (active) setReduceMotion(value); }).catch(() => {});
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => { setReduceMotion(value); if (value) setPlaying(false); });
    const app = AppState.addEventListener('change', (state) => { if (state !== 'active') setPlaying(false); });
    return () => { active = false; motion.remove(); app.remove(); };
  }, []);
  useEffect(() => {
    if (!playing || reduceMotion) return;
    const timer = setTimeout(() => {
      if (index >= visual.frames.length - 1) setPlaying(false);
      else setIndex(index + 1);
    }, 2800);
    return () => clearTimeout(timer);
  }, [index, playing, reduceMotion, visual.frames.length]);
  const openVideo = async () => {
    if (!video) return;
    setPlaying(false); setLinkError(false);
    try { await Linking.openURL(video.url); } catch { setLinkError(true); }
  };
  return <Surface style={styles.card}>
    <View style={styles.card}><AppText variant="title">{t('visualGuide')}</AppText><AppText muted variant="caption">{visualCopy(visual.variant, language)} · {t('visualOffline')}</AppText></View>
    <ExerciseDrawing scene={visual.scene} frame={current} label={`${name}: ${visualCopy(current.title, language)}. ${visualCopy(current.cue, language)}`} />
    <View style={styles.choices}>{visual.frames.map((item, step) => <ChoiceChip key={step} label={`${step + 1}. ${visualCopy(item.title, language)}`} selected={index === step} onPress={() => choose(step)} />)}</View>
    <View style={styles.cue} accessibilityLiveRegion={playing ? 'none' : 'polite'}>
      <AppText variant="label">{t('visualStep', { current: index + 1, total: visual.frames.length })} · {visualCopy(current.title, language)}</AppText>
      <AppText>{visualCopy(current.cue, language)}</AppText>
    </View>
    <View style={styles.controls}><AppButton label={t('visualPrevious')} variant="secondary" icon="chevron-back" disabled={index === 0} onPress={() => choose(index - 1)} style={styles.control} /><AppButton label={t('visualNext')} variant="secondary" icon="chevron-forward" disabled={index === visual.frames.length - 1} onPress={() => choose(index + 1)} style={styles.control} /></View>
    {reduceMotion ? <AppText muted variant="caption">{t('visualReducedMotion')}</AppText> : <AppButton label={t(playing ? 'visualPause' : 'visualPlay')} variant="secondary" icon={playing ? 'pause-outline' : 'play-outline'} onPress={() => { if (!playing && index === visual.frames.length - 1) setIndex(0); setPlaying(!playing); }} />}
    <AppText muted variant="caption">{t('visualSchematicHelp')}</AppText>
    {video && <View style={styles.video}>
      <AppText variant="label">{t('visualVideoTitle')}</AppText>
      <AppText muted variant="caption">{t('visualVideoHelp', { provider: video.provider })}</AppText>
      <AppButton label={t('visualOpenVideo')} variant="secondary" icon="open-outline" onPress={() => void openVideo()} />
      {linkError && <AppText accessibilityRole="alert">{t('visualVideoError')}</AppText>}
    </View>}
  </Surface>;
}
const styles = StyleSheet.create({ card: { gap: 12 }, choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, cue: { gap: 7 }, controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, control: { flexGrow: 1, flexBasis: 120 }, video: { gap: 10, paddingTop: 8 } });
