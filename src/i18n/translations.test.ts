import { describe, expect, it } from 'vitest';

import { LANGUAGES, isLanguagePreference, languageFromTag, resolveLanguagePreference, translate } from './translations';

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
