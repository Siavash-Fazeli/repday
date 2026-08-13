import { PropsWithChildren } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { useAppTheme } from '@/theme/theme';

export function Surface({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const { colors, radius } = useAppTheme();
  return (
    <View style={[styles.surface, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  surface: { borderWidth: 1, padding: 16 },
});
