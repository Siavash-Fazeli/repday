import type { ConfigContext, ExpoConfig } from 'expo/config';

export const DEVELOPMENT_VARIANT = 'development';

export function applyAppVariant(config: ConfigContext['config'], variant = process.env.APP_VARIANT): ExpoConfig {
  const development = variant === DEVELOPMENT_VARIANT;

  return {
    ...config,
    name: development ? 'RepDay Dev' : 'RepDay',
    slug: config.slug ?? 'repday',
    scheme: development ? 'repday-dev' : 'repday',
    ios: {
      ...config.ios,
      bundleIdentifier: development ? 'com.fazelistudio.repday.dev' : 'com.fazelistudio.repday',
    },
    android: {
      ...config.android,
      package: development ? 'com.fazelistudio.repday.dev' : 'com.fazelistudio.repday',
    },
  };
}

export default ({ config }: ConfigContext): ExpoConfig => applyAppVariant(config);
