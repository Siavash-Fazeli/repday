import { PropsWithChildren } from 'react';
import { ScrollView, ScrollViewProps, StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/theme/theme';

interface ScreenProps extends ScrollViewProps {
  scroll?: boolean;
  padded?: boolean;
}

export function Screen({ children, scroll = true, padded = true, contentContainerStyle, ...props }: PropsWithChildren<ScreenProps>) {
  const { colors } = useAppTheme();
  if (!scroll) {
    return <View style={[styles.fill, { backgroundColor: colors.background }, padded && styles.padding]}>{children}</View>;
  }
  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, padded && styles.padding, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      {...props}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1 },
  padding: { padding: 16 },
});
