import { describe, expect, it } from 'vitest';

import { LANGUAGES, isLanguagePreference, languageFromTag, resolveLanguagePreference, translate } from './translations';
import type { TranslationKey } from './translations';

const progressKeys = [
  'weekPeriod',
  'monthPeriod',
  'yearPeriod',
  'previousPeriod',
  'nextPeriod',
  'backToCurrent',
  'periodGoalProgress',
  'goalRemaining',
  'calendarDaysRemaining',
  'expectedByToday',
  'paceStatus',
  'onPace',
  'aheadOfPace',
  'behindPace',
  'trackingStarts',
  'progressExplanationTitle',
  'progressExplanation',
  'showExplanation',
  'hideExplanation',
  'periodNotTracked',
  'weeklyPace',
  'notTracked',
] satisfies readonly TranslationKey[];

const reminderKeys = [
  'reminders',
  'dailyReminder',
  'dailyReminderDetail',
  'reminderPermissionTitle',
  'reminderPermissionMessage',
  'enableReminders',
  'notNow',
  'notificationPermissionDenied',
  'notificationPermissionHelp',
  'openSettings',
  'notificationTitle',
  'notificationBody',
] satisfies readonly TranslationKey[];

describe('localization catalog', () => {
  it('contains 16 unique left-to-right languages with native labels and flags', () => {
    expect(LANGUAGES).toHaveLength(16);
    expect(new Set(LANGUAGES.map((item) => item.code)).size).toBe(16);
    for (const item of LANGUAGES) {
      expect(item.nativeName.length).toBeGreaterThan(1);
      expect(item.flag.length).toBeGreaterThan(1);
    }
  });

  it('resolves supported device locales and falls back to English', () => {
    expect(languageFromTag('tr-TR')).toBe('tr');
    expect(languageFromTag('zh-Hans-CN')).toBe('zh');
    expect(languageFromTag('ar-SA')).toBe('en');
    expect(languageFromTag('fa-IR')).toBe('en');
    expect(languageFromTag('ur-PK')).toBe('en');
    expect(languageFromTag('th-TH')).toBe('en');
    expect(languageFromTag('xx-XX')).toBe('en');
  });

  it('localizes the language and privacy screens for every non-English locale', () => {
    for (const item of LANGUAGES.filter((language) => language.code !== 'en')) {
      expect(translate(item.code, 'deviceLanguage')).not.toBe(translate('en', 'deviceLanguage'));
      expect(translate(item.code, 'privacyData')).not.toBe(translate('en', 'privacyData'));
      expect(translate(item.code, 'aboutIntro')).not.toBe(translate('en', 'aboutIntro'));
      expect(translate(item.code, 'openPrivacyPolicy')).not.toBe(translate('en', 'openPrivacyPolicy'));
    }
  });

  it('localizes every progress label in all 16 languages without English fallbacks', () => {
    const params = { count: 3, goal: 5, date: 'DATE' };

    for (const key of progressKeys) {
      const english = translate('en', key, params);
      expect(english.length).toBeGreaterThan(0);

      for (const item of LANGUAGES) {
        const value = translate(item.code, key, params);
        expect(value.length).toBeGreaterThan(0);
        if (item.code !== 'en') expect(value).not.toBe(english);
      }
    }
  });

  it('localizes reminder settings and notification copy in all 16 languages', () => {
    for (const key of reminderKeys) {
      const english = translate('en', key);
      expect(english.length).toBeGreaterThan(0);
      for (const item of LANGUAGES) {
        const value = translate(item.code, key);
        expect(value.length).toBeGreaterThan(0);
        if (item.code !== 'en') expect(value).not.toBe(english);
      }
    }
  });

  it('interpolates translated values', () => {
    expect(translate('tr', 'workoutsThisMonth', { count: 3 })).toContain('3');
  });

  it('validates stored preferences and resolves system versus manual selection', () => {
    expect(isLanguagePreference('system')).toBe(true);
    expect(isLanguagePreference('tr')).toBe(true);
    expect(isLanguagePreference('ar')).toBe(false);
    expect(isLanguagePreference(null)).toBe(false);
    expect(resolveLanguagePreference('system', 'tr')).toBe('tr');
    expect(resolveLanguagePreference('es', 'tr')).toBe('es');
  });
});
