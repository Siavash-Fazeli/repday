import { KeyboardTypeOptions, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from './AppText';
import { useAppTheme } from '@/theme/theme';

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  suffix?: string;
  autoFocus?: boolean;
  accessibilityHint?: string;
  multiline?: boolean;
  maxLength?: number;
  editable?: boolean;
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  keyboardType,
  suffix,
  autoFocus,
  accessibilityHint,
  multiline = false,
  maxLength,
  editable = true,
}: FormFieldProps) {
  const { colors, radius } = useAppTheme();
  return (
    <View style={styles.wrapper}>
      <AppText variant="label">{label}</AppText>
      <View style={[styles.inputRow, { borderColor: error ? colors.danger : colors.border, borderRadius: radius.md, backgroundColor: colors.surface }]}>
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={accessibilityHint}
          autoCapitalize={keyboardType ? 'none' : 'words'}
          autoCorrect={!keyboardType}
          autoFocus={autoFocus}
          keyboardType={keyboardType}
          multiline={multiline}
          maxLength={maxLength}
          editable={editable}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          style={[styles.input, multiline && { minHeight: 100, textAlignVertical: 'top' }, { color: colors.text }]}
          value={value}
        />
        {suffix ? <AppText muted>{suffix}</AppText> : null}
      </View>
      {error ? <AppText variant="caption" style={{ color: colors.danger }}>{error}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 7 },
  inputRow: {
    borderWidth: 1,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  input: { flex: 1, fontSize: 16, paddingVertical: 12 },
});
