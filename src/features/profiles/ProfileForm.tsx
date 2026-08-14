import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { FormField } from '@/components/FormField';
import { Profile, ProfileInput, Sex } from '@/types/domain';
import { useAppTheme } from '@/theme/theme';
import { ProfileErrors, validateProfile } from './profileValidation';
import { useI18n } from '@/i18n/I18nContext';

interface ProfileFormProps {
  profile?: Profile | null;
  submitLabel: string;
  onSubmit: (input: ProfileInput) => Promise<void>;
}

export function ProfileForm({ profile, submitLabel, onSubmit }: ProfileFormProps) {
  const { colors, radius } = useAppTheme();
  const { t } = useI18n();
  const [name, setName] = useState(profile?.name ?? '');
  const [sex, setSex] = useState<Sex>(profile?.sex ?? 'MALE');
  const [height, setHeight] = useState(profile ? String(profile.heightCm) : '');
  const [weeklyGoal, setWeeklyGoal] = useState(profile?.weeklyGoal ?? 4);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [saving, setSaving] = useState(false);
  const input = useMemo<ProfileInput>(() => ({
    name,
    sex,
    heightCm: Number(height.replace(',', '.')),
    weeklyGoal,
  }), [height, name, sex, weeklyGoal]);

  const submit = async () => {
    const nextErrors = validateProfile(input, t);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSaving(true);
    try {
      await onSubmit(input);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.form}>
      <FormField
        label={t('name')}
        value={name}
        onChangeText={setName}
        placeholder={t('yourName')}
        error={errors.name}
        autoFocus={!profile}
      />

      <View style={styles.group}>
        <AppText variant="label">{t('sex')}</AppText>
        <View style={[styles.segment, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
          {(['MALE', 'FEMALE'] as const).map((option) => {
            const selected = sex === option;
            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setSex(option)}
                style={[
                  styles.segmentButton,
                  { borderRadius: radius.sm, backgroundColor: selected ? colors.surface : 'transparent' },
                ]}
              >
                <AppText variant="label" style={{ color: selected ? colors.primary : colors.textMuted }}>
                  {option === 'MALE' ? t('male') : t('female')}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FormField
        label={t('height')}
        value={height}
        onChangeText={setHeight}
        placeholder="175"
        keyboardType="decimal-pad"
        suffix="cm"
        error={errors.heightCm}
      />

      <View style={styles.group}>
        <AppText variant="label">{t('weeklyGoal')}</AppText>
        <AppText variant="caption" muted>{t('weeklyGoalHelp')}</AppText>
        <View style={styles.goalRow}>
          {Array.from({ length: 7 }, (_, index) => index + 1).map((goal) => {
            const selected = weeklyGoal === goal;
            return (
              <Pressable
                key={goal}
                accessibilityRole="radio"
                accessibilityLabel={t('weeklyGoalShort', { count: goal })}
                accessibilityState={{ selected }}
                onPress={() => setWeeklyGoal(goal)}
                style={[
                  styles.goal,
                  {
                    borderRadius: radius.pill,
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected ? colors.primarySoft : colors.surface,
                  },
                ]}
              >
                <AppText variant="label" style={{ color: selected ? colors.primary : colors.text }}>{goal}</AppText>
              </Pressable>
            );
          })}
        </View>
        {errors.weeklyGoal ? <AppText variant="caption" style={{ color: colors.danger }}>{errors.weeklyGoal}</AppText> : null}
      </View>

      <AppButton label={submitLabel} onPress={() => void submit()} loading={saving} style={styles.submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 22 },
  group: { gap: 8 },
  segment: { flexDirection: 'row', padding: 4 },
  segmentButton: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6, marginTop: 4 },
  goal: { width: 40, height: 40, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  submit: { marginTop: 8 },
});
