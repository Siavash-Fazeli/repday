import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { ChoiceChip } from './ExerciseFilters';
import { ExerciseMotionDrawing } from './ExerciseMotionDrawing';
import { ExerciseVideoLink } from './ExerciseVideoLink';
import { equipmentLabels, Equipment } from './exerciseCatalog';
import { exerciseVideo } from './exerciseVideos';
import { ExerciseMotion, MotionCopy, motionPositionForTime, motionTimeForPosition, Phase } from './motion/sequence';

const FRAME_INTERVAL_MS = 1000 / 30;
const phaseKey = {
  setup: 'visualPositionStart', lower: 'visualLowerPhase', lift: 'visualLiftPhase',
  press: 'visualPressPhase', pull: 'visualPullPhase', extend: 'visualExtendPhase',
  step: 'visualStepPhase', switch: 'visualSwitchPhase', hold: 'visualPositionHold',
  land: 'visualLandPhase', jump: 'visualJumpPhase', return: 'visualReturnPhase',
} as const satisfies Record<Phase, string>;

export function ExerciseVisualGuide({ id, name, motion, cue, equipment }: {
  id: string; name: string; motion: ExerciseMotion; cue?: MotionCopy | string; equipment?: readonly Equipment[];
}) {
  const { language, t } = useI18n();
  const [position, setPosition] = useState(0);
  const cursor = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [alternateAngle, setAlternateAngle] = useState(false);
  const video = exerciseVideo(id);
  const { frames, variant } = motion;
  const last = frames.length - 1;
  const index = Math.round(position);
  const localized = (copy?: MotionCopy | string) => typeof copy === 'string' ? copy : copy?.[language === 'tr' ? 'tr' : 'en'];
  const title = (step: number) => localized(frames[step]!.instruction?.title) ?? t(phaseKey[frames[step]!.phase]);
  const phaseCue = localized(frames[index]!.instruction?.cue ?? cue);
  const seek = useCallback((next: number) => {
    cursor.current = next;
    setPosition(next);
  }, []);
  const pause = useCallback(() => setPlaying(false), [setPlaying]);
  const choose = (next: number) => { pause(); seek(next); };
  useFocusEffect(useCallback(() => pause, [pause]));
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (active) setReduceMotion(value); }).catch(() => undefined);
    const motionPreference = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      setReduceMotion(value);
      if (value) pause();
    });
    const app = AppState.addEventListener('change', (state) => { if (state !== 'active') pause(); });
    return () => { active = false; motionPreference.remove(); app.remove(); };
  }, [pause]);

  useEffect(() => {
    if (!playing || reduceMotion) return;
    const origin = motionTimeForPosition(motion, cursor.current);
    let start: number | undefined;
    let lastDraw = -Infinity;
    let request: number;
    const advance = (time: number) => {
      start ??= time;
      const elapsed = origin + (time - start) / 1000;
      const next = motionPositionForTime(motion, elapsed);
      if (time - lastDraw >= FRAME_INTERVAL_MS || next === last) {
        seek(next);
        lastDraw = time;
      }
      if (next < last) request = requestAnimationFrame(advance);
      else pause();
    };
    request = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(request);
  }, [last, motion, pause, playing, reduceMotion, seek]);

  return <Surface style={styles.card}>
    <View style={styles.heading}>
      <AppText variant="title">{t('visualMotion3d')}</AppText>
      <AppText muted variant="caption">
        {variant ? `${localized(variant)} · ` : ''}{t('visualOffline')}
      </AppText>
    </View>
    <ExerciseMotionDrawing motion={motion} position={position} alternateAngle={alternateAngle} label={`${name}, ${title(index)}`} />
    <View style={styles.controls}>
      {reduceMotion ? <AppText muted variant="caption" style={styles.control}>{t('visualReducedMotion')}</AppText>
        : <AppButton label={t(playing ? 'visualPause' : 'visualPlay')} variant="secondary" style={styles.control}
          icon={playing ? 'pause-outline' : 'play-outline'} onPress={() => {
            if (!playing && position === last) seek(0);
            setPlaying(!playing);
          }} />}
      <AppButton label={t('visualChangeAngle')} variant="secondary" icon="sync-outline"
        onPress={() => setAlternateAngle((value) => !value)} />
    </View>
    <View style={styles.choices}>{frames.map((_, step) => <ChoiceChip key={step} label={`${step + 1}. ${title(step)}`}
      selected={index === step} onPress={() => choose(step)} />)}</View>
    <View style={styles.cue} accessibilityLiveRegion={playing ? 'none' : 'polite'}>
      <AppText variant="label">{t('visualStep', { current: index + 1, total: frames.length })} · {title(index)}</AppText>
      {phaseCue && <AppText>{phaseCue}</AppText>}
      {equipment?.length ? <AppText variant="caption" muted>{equipment.map((item) => t(equipmentLabels[item])).join(' · ')}</AppText> : null}
    </View>
    <View style={styles.controls}>
      <AppButton label={t('visualPrevious')} variant="secondary" icon="chevron-back" disabled={index === 0} onPress={() => choose(index - 1)} style={styles.control} />
      <AppButton label={t('visualNext')} variant="secondary" icon="chevron-forward" disabled={index === last} onPress={() => choose(index + 1)} style={styles.control} />
    </View>
    {video && <ExerciseVideoLink video={video} onOpen={pause} />}
  </Surface>;
}
const styles = StyleSheet.create({
  card: { gap: 12 }, heading: { gap: 4 }, choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cue: { gap: 7 }, controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, control: { flexGrow: 1, flexBasis: 120 },
});
