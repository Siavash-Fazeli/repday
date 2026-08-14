import { readFileSync } from 'node:fs';
import { URL, fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { LAUNCH_SPLASH_DURATION_MS, shouldShowLaunchSplash } from './launchSplash';

describe('launch splash', () => {
  it('keeps the launch image visible for two and a half seconds', () => {
    expect(LAUNCH_SPLASH_DURATION_MS).toBe(2500);
    expect(shouldShowLaunchSplash(0)).toBe(true);
    expect(shouldShowLaunchSplash(2499)).toBe(true);
    expect(shouldShowLaunchSplash(2500)).toBe(false);
  });

  it('ships a valid portrait PNG and points Expo at it', () => {
    const imagePath = fileURLToPath(new URL('../../assets/launch-splash.png', import.meta.url));
    const image = readFileSync(imagePath);
    const width = image.readUInt32BE(16);
    const height = image.readUInt32BE(20);
    const config = JSON.parse(readFileSync(fileURLToPath(new URL('../../app.json', import.meta.url)), 'utf8'));

    expect([...image.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(height).toBeGreaterThan(width);
    expect(config.expo.splash).toMatchObject({
      image: './assets/launch-splash.png',
      resizeMode: 'cover',
      backgroundColor: '#000000',
    });
  });
});
