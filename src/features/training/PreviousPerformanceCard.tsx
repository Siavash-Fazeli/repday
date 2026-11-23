import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { formatDisplayDate } from '@/utils/date';
import { ChoiceChip } from './ExerciseFilters';
import { ItemDraft } from './draft';
import { copyPreviousValues, PreviousPerformance } from './previousPerformance';
import { TrainingSummary } from './TrainingSummary';

export function CopyFeedback({ onUndo }: { onUndo: () => void }) {
  const { t } = useI18n();
  return <View style={styles.group}>
    <AppText variant="caption" accessibilityLiveRegion="polite">{t('previousCopied')}</AppText>
    <AppButton label={t('undoPreviousCopy')} variant="ghost" icon="arrow-undo-outline" onPress={onUndo} />
  </View>;
}

export function PreviousPerformanceCard({ item, history, selected, isProgram, onSelect, onCopy, onUndo }: {
  item: ItemDraft; history: PreviousPerformance[]; selected: PreviousPerformance; isProgram: boolean;
  onSelect: (date: string) => void; onCopy: () => void; onUndo?: () => void;
}) {
  const { locale, t } = useI18n();
  const { colors } = useAppTheme();
  const [expanded, setExpanded] = useState(false);
  return <View style={[styles.card, { backgroundColor: colors.surfaceMuted }]}>
    <AppText variant="label">{t('previousPerformance')} · {formatDisplayDate(selected.date, undefined, locale)}</AppText>
    <TrainingSummary item={selected.item} />
    {history.length > 1 && <>
      <Pressable accessibilityRole="button" accessibilityLabel={t('choosePreviousWorkout')} accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)} style={styles.choose}>
        <AppText variant="caption" style={{ flexShrink: 1, color: colors.primary }}>{t('choosePreviousWorkout')}</AppText>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.primary} />
      </Pressable>
      {expanded && <View style={styles.group}>
        <AppText variant="caption" muted>{t('previousRecentHelp')}</AppText>
        <View style={styles.dates}>{history.map((entry) => <ChoiceChip key={entry.date} label={formatDisplayDate(entry.date, undefined, locale)} selected={entry.date === selected.date} onPress={() => { onSelect(entry.date); setExpanded(false); }} />)}</View>
      </View>}
    </>}
    <AppText variant="caption" muted>{t(item.kind === 'CARDIO' ? 'previousCardioHelp' : 'previousSetsHelp')}</AppText>
    <AppButton label={t(item.kind === 'CARDIO' ? 'copyPreviousCardio' : isProgram ? 'copyMatchingSets' : 'copyUnfinishedSets')} variant="secondary" icon="copy-outline" disabled={copyPreviousValues(item, selected.item) === item} onPress={onCopy} />
    {onUndo && <CopyFeedback onUndo={onUndo} />}
  </View>;
}
const styles = StyleSheet.create({ card: { padding: 12, borderRadius: 12, gap: 8 }, group: { gap: 8 }, dates: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, choose: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 } });
