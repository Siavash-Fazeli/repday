import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { FormField } from '@/components/FormField';
import { useI18n } from '@/i18n/I18nContext';
import { useAppTheme } from '@/theme/theme';
import { emptyExerciseFilter, equipmentLabels, equipmentTypes, ExerciseFilter, ExerciseMetadata, muscleGroups, muscleLabels } from './exerciseCatalog';

export function ChoiceChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { colors } = useAppTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} aria-pressed={selected} onPress={onPress}
    style={[styles.chip, { backgroundColor: selected ? colors.primarySoft : colors.surface, borderColor: selected ? colors.primary : colors.border }]}>
    <AppText variant="caption" style={{ color: selected ? colors.primary : colors.text }}>{label}</AppText>
  </Pressable>;
}

export function ExerciseFilters({ value, onChange }: { value: ExerciseFilter; onChange: (value: ExerciseFilter) => void }) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const advancedCount = Number(value.muscle !== 'ALL') + Number(value.equipment !== 'ALL');
  return <View style={styles.group}>
    <FormField label={t('searchExercises')} value={value.query} onChangeText={(query) => onChange({ ...value, query })} maxLength={80} />
    <View style={styles.choices}>
      {(['ALL', 'STRENGTH', 'CARDIO'] as const).map((kind) => <ChoiceChip key={kind} label={t(kind === 'ALL' ? 'allExercises' : kind === 'STRENGTH' ? 'strength' : 'cardio')} selected={value.kind === kind} onPress={() => onChange({ ...value, kind })} />)}
      <ChoiceChip label={t('favoritesOnly')} selected={value.favoritesOnly} onPress={() => onChange({ ...value, favoritesOnly: !value.favoritesOnly })} />
    </View>
    <View style={styles.choices}>
      <ChoiceChip label={`${t('exerciseFilters')}${advancedCount ? ` (${advancedCount})` : ''}`} selected={expanded} onPress={() => setExpanded(!expanded)} />
      {(advancedCount > 0 || value.favoritesOnly || value.kind !== 'ALL' || value.query.length > 0) && <ChoiceChip label={t('clearFilters')} selected={false} onPress={() => onChange(emptyExerciseFilter())} />}
    </View>
    {expanded && <>
      <AppText variant="label">{t('primaryMuscle')}</AppText>
      <View style={styles.choices}>
        <ChoiceChip label={t('allMuscles')} selected={value.muscle === 'ALL'} onPress={() => onChange({ ...value, muscle: 'ALL' })} />
        {muscleGroups.map((muscle) => <ChoiceChip key={muscle} label={t(muscleLabels[muscle])} selected={value.muscle === muscle} onPress={() => onChange({ ...value, muscle })} />)}
      </View>
      <AppText variant="label">{t('equipment')}</AppText>
      <View style={styles.choices}>
        <ChoiceChip label={t('allEquipment')} selected={value.equipment === 'ALL'} onPress={() => onChange({ ...value, equipment: 'ALL' })} />
        {equipmentTypes.map((equipment) => <ChoiceChip key={equipment} label={t(equipmentLabels[equipment])} selected={value.equipment === equipment} onPress={() => onChange({ ...value, equipment })} />)}
      </View>
    </>}
  </View>;
}

export function ExerciseMetadataFields({ value, onChange }: { value: ExerciseMetadata; onChange: (value: ExerciseMetadata) => void }) {
  const { t } = useI18n();
  return <View style={styles.group}>
    <AppText variant="label">{t('primaryMuscleOptional')}</AppText>
    <View style={styles.choices}>
      <ChoiceChip label={t('unspecifiedMuscle')} selected={!value.muscleGroup} onPress={() => onChange({ ...value, muscleGroup: undefined })} />
      {muscleGroups.map((muscleGroup) => <ChoiceChip key={muscleGroup} label={t(muscleLabels[muscleGroup])} selected={value.muscleGroup === muscleGroup} onPress={() => onChange({ ...value, muscleGroup })} />)}
    </View>
    <AppText variant="label">{t('equipmentOptional')}</AppText>
    <View style={styles.choices}>
      {equipmentTypes.map((equipment) => <ChoiceChip key={equipment} label={t(equipmentLabels[equipment])} selected={value.equipment?.includes(equipment) ?? false}
        onPress={() => onChange({ ...value, equipment: value.equipment?.includes(equipment) ? value.equipment.filter((item) => item !== equipment) : [...(value.equipment ?? []), equipment] })} />)}
    </View>
  </View>;
}
const styles = StyleSheet.create({ group: { gap: 10 }, choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderRadius: 12 } });
