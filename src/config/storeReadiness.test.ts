import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

type AppConfig = {
  expo: {
    version: string;
    plugins: unknown[];
    ios: {
      bundleIdentifier: string;
      buildNumber: string;
      supportsTablet: boolean;
      config: { usesNonExemptEncryption: boolean };
      privacyManifests: {
        NSPrivacyTracking: boolean;
        NSPrivacyCollectedDataTypes: unknown[];
        NSPrivacyAccessedAPITypes: {
          NSPrivacyAccessedAPIType: string;
          NSPrivacyAccessedAPITypeReasons: string[];
        }[];
      };
    };
    android: {
      package: string;
      versionCode: number;
      allowBackup: boolean;
      blockedPermissions: string[];
    };
  };
};

type EasConfig = {
  cli: { appVersionSource: string; promptToConfigurePushNotifications: boolean };
  build: {
    development: {
      developmentClient: boolean;
      distribution: string;
      env: { APP_VARIANT: string };
    };
    production: { autoIncrement: boolean };
  };
  submit: { production: { ios: { ascAppId: string }; android: { releaseStatus: string } } };
};

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const readJson = <T>(fileName: string): T => JSON.parse(readFileSync(resolve(projectRoot, fileName), 'utf8')) as T;
const appConfig = readJson<AppConfig>('app.json');
const easConfig = readJson<EasConfig>('eas.json');
const packageConfig = readJson<{ version: string }>('package.json');

describe('store release configuration', () => {
  it('keeps the release version in sync and preserves the store identifiers', () => {
    expect(appConfig.expo.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(appConfig.expo.version).toBe(packageConfig.version);
    expect(appConfig.expo.ios.bundleIdentifier).toBe('com.fazelistudio.repday');
    expect(appConfig.expo.android.package).toBe('com.fazelistudio.repday');
    expect(easConfig.submit.production.ios.ascAppId).toBe('6801912115');
    expect(appConfig.expo.ios.buildNumber).toBe('1');
    expect(appConfig.expo.android.versionCode).toBe(1);
    expect(easConfig.cli.appVersionSource).toBe('remote');
    expect(easConfig.build.production.autoIncrement).toBe(true);
  });

  it('keeps sensitive local data out of Android backups and removes broad permissions', () => {
    expect(appConfig.expo.android.allowBackup).toBe(false);
    expect(appConfig.expo.android.blockedPermissions).toEqual(expect.arrayContaining([
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
    ]));
  });

  it('declares no tracking or collection in the Apple privacy manifest', () => {
    const manifest = appConfig.expo.ios.privacyManifests;
    expect(manifest.NSPrivacyTracking).toBe(false);
    expect(manifest.NSPrivacyCollectedDataTypes).toEqual([]);
    expect(manifest.NSPrivacyAccessedAPITypes.map((item) => item.NSPrivacyAccessedAPIType)).toEqual(expect.arrayContaining([
      'NSPrivacyAccessedAPICategoryFileTimestamp',
      'NSPrivacyAccessedAPICategoryDiskSpace',
      'NSPrivacyAccessedAPICategoryUserDefaults',
      'NSPrivacyAccessedAPICategorySystemBootTime',
    ]));
    expect(appConfig.expo.ios.config.usesNonExemptEncryption).toBe(false);
  });

  it('uses a native splash plugin and keeps automated Android submission as a draft', () => {
    expect(appConfig.expo.plugins.some((plugin) => Array.isArray(plugin) && plugin[0] === 'expo-splash-screen')).toBe(true);
    expect(appConfig.expo.ios.supportsTablet).toBe(false);
    expect(easConfig.submit.production.android.releaseStatus).toBe('draft');
  });

  it('uses local notifications without enabling the push-credential setup flow', () => {
    expect(appConfig.expo.plugins).toContain('expo-notifications');
    expect(easConfig.cli.promptToConfigurePushNotifications).toBe(false);
  });

  it('keeps daily development separate from the store application', () => {
    expect(easConfig.build.development.developmentClient).toBe(true);
    expect(easConfig.build.development.distribution).toBe('internal');
    expect(easConfig.build.development.env.APP_VARIANT).toBe('development');
  });
});
