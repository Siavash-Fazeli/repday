import type { ExpoConfig } from 'expo/config';
import { describe, expect, it } from 'vitest';

import { applyAppVariant, DEVELOPMENT_VARIANT } from '../../app.config';

const baseConfig: ExpoConfig = {
  name: 'RepDay',
  slug: 'repday',
  scheme: 'repday',
  ios: { bundleIdentifier: 'com.fazelistudio.repday' },
  android: { package: 'com.fazelistudio.repday' },
};

describe('app variants', () => {
  it('keeps the App Store identifiers for production', () => {
    const config = applyAppVariant(baseConfig, 'production');

    expect(config.name).toBe('RepDay');
    expect(config.scheme).toBe('repday');
    expect(config.ios?.bundleIdentifier).toBe('com.fazelistudio.repday');
    expect(config.android?.package).toBe('com.fazelistudio.repday');
  });

  it('uses a separate install for the development client', () => {
    const config = applyAppVariant(baseConfig, DEVELOPMENT_VARIANT);

    expect(config.name).toBe('RepDay Dev');
    expect(config.scheme).toBe('repday-dev');
    expect(config.ios?.bundleIdentifier).toBe('com.fazelistudio.repday.dev');
    expect(config.android?.package).toBe('com.fazelistudio.repday.dev');
  });
});
