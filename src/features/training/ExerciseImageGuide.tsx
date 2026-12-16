import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/AppButton';
import { Surface } from '@/components/Surface';
import { useI18n } from '@/i18n/I18nContext';
import { ChoiceChip } from './ExerciseFilters';
import type { ExerciseIllustration, IllustrationPhase } from './exerciseIllustrations';

const phaseLabel = {
  start: 'visualPositionStart',
  mid: 'visualPositionMiddle',
  end: 'visualPositionEnd',
  hold: 'visualPositionHold',
} as const satisfies Record<IllustrationPhase, string>;

export function ExerciseImageGuide({ name, illustration }: { name: string; illustration: ExerciseIllustration }) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [index, setIndex] = useState(0);
  const { frames } = illustration;
  const frame = frames[index]!;
  const imageLabel = `${name}, ${t(phaseLabel[frame.phase])}`;

  return <Surface style={styles.card}>
    <AppButton label={t(expanded ? 'visualHidePositions' : 'visualShowPositions')} variant="secondary"
      icon={expanded ? 'chevron-up' : 'images-outline'} onPress={() => setExpanded(!expanded)} />
    {expanded && <>
      <View style={styles.stage}>
        <Image source={frame.source} resizeMode="contain" alt={imageLabel} accessibilityLabel={imageLabel} style={styles.image} />
      </View>
      {frames.length > 1 && <View style={styles.steps}>
        {frames.map(({ phase }, step) => <ChoiceChip key={phase} label={t(phaseLabel[phase])}
          selected={index === step} onPress={() => setIndex(step)} />)}
      </View>}
    </>}
  </Surface>;
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  stage: { alignItems: 'center', backgroundColor: '#171A20', borderRadius: 14, overflow: 'hidden' },
  image: { width: '100%', maxWidth: 620, height: 300 },
  steps: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
