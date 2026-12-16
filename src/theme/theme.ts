import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

const shared = {
  success: '#2E8B57',
  strength: '#6D5BD0',
  cardio: '#D65A72',
  warning: '#C78323',
  danger: '#C44747',
};

export const lightColors = {
  ...shared,
  background: '#F6F8F7',
  surface: '#FFFFFF',
  surfaceMuted: '#EDF2EF',
  text: '#17211B',
  textMuted: '#68746D',
  border: '#DCE4DF',
  primary: '#1D7047',
  primarySoft: '#DDF0E5',
  onPrimary: '#FFFFFF',
  overlay: 'rgba(10, 20, 14, 0.45)',
};

export const darkColors = {
  ...shared,
  background: '#101512',
  surface: '#18201B',
  surfaceMuted: '#222C26',
  text: '#EEF5F0',
  textMuted: '#9DABA2',
  border: '#334139',
  primary: '#71C995',
  primarySoft: '#203E2D',
  onPrimary: '#0C2A18',
  overlay: 'rgba(0, 0, 0, 0.62)',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 18, pill: 999 } as const;

const subscribeToAppearance = (onChange: () => void) => {
  const subscription = Appearance.addChangeListener(onChange);
  return () => subscription.remove();
};
const appearanceSnapshot = () => Appearance.getColorScheme() ?? 'light';
const serverAppearanceSnapshot = () => 'light' as const;

export function useAppTheme() {
  // Keep mounted screens consistent when the system appearance changes.
  const scheme = useSyncExternalStore(subscribeToAppearance, appearanceSnapshot, serverAppearanceSnapshot);
  return {
    dark: scheme === 'dark',
    colors: scheme === 'dark' ? darkColors : lightColors,
    spacing,
    radius,
  };
}

export type AppTheme = ReturnType<typeof useAppTheme>;
