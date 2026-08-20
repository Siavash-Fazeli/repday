import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import type { ReactNode } from 'react';

import { AppText } from './AppText';
import { useAppTheme } from '@/theme/theme';

interface SettingsRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  detail?: string;
  onPress?: () => void;
  danger?: boolean;
  disabled?: boolean;
  accessory?: ReactNode;
  accessibilityRole?: 'button' | 'switch';
  checked?: boolean;
}

export function SettingsRow({ icon, label, detail, onPress, danger, disabled, accessory, accessibilityRole, checked }: SettingsRowProps) {
  const { colors } = useAppTheme();
  const tint = danger ? colors.danger : colors.text;
  return (
    <Pressable
      accessibilityRole={onPress ? (accessibilityRole ?? 'button') : undefined}
      accessibilityLabel={label}
      accessibilityState={accessibilityRole === 'switch' ? { checked, disabled } : { disabled }}
      disabled={!onPress || disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { opacity: disabled ? 0.4 : pressed ? 0.6 : 1 }]}
    >
      <View style={[styles.icon, { backgroundColor: danger ? `${colors.danger}18` : colors.surfaceMuted }]}>
        <Ionicons name={icon} size={20} color={danger ? colors.danger : colors.primary} />
      </View>
      <View style={styles.copy}>
        <AppText variant="label" style={{ color: tint }}>{label}</AppText>
        {detail ? <AppText variant="caption" muted>{detail}</AppText> : null}
      </View>
      {accessory ? <View pointerEvents="none">{accessory}</View> : onPress ? <Ionicons name="chevron-forward" size={20} color={colors.textMuted} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 12 },
  icon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 2 },
});
