import { PropsWithChildren } from 'react';
import { StyleProp, Text, TextProps, TextStyle } from 'react-native';

import { useAppTheme } from '@/theme/theme';

type Variant = 'body' | 'caption' | 'label' | 'title' | 'heading' | 'hero';

const variantStyles: Record<Variant, TextStyle> = {
  body: { fontSize: 16, lineHeight: 23 },
  caption: { fontSize: 13, lineHeight: 18 },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  heading: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  hero: { fontSize: 36, lineHeight: 42, fontWeight: '800', letterSpacing: -1 },
};

interface AppTextProps extends TextProps {
  variant?: Variant;
  muted?: boolean;
  style?: StyleProp<TextStyle>;
}

export function AppText({ children, variant = 'body', muted, style, ...props }: PropsWithChildren<AppTextProps>) {
  const { colors } = useAppTheme();
  return (
    <Text
      allowFontScaling
      maxFontSizeMultiplier={1.5}
      style={[variantStyles[variant], { color: muted ? colors.textMuted : colors.text }, style]}
      {...props}
    >
      {children}
    </Text>
  );
}
