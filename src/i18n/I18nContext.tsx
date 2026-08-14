import { AppState } from 'react-native';
import { getLocales } from 'expo-localization';
import { useSQLiteContext } from 'expo-sqlite';
import { PropsWithChildren, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { createRepositories } from '@/database/repositories';
import { LANGUAGES, LanguageCode, LanguagePreference, TranslationKey, isLanguagePreference, languageFromTag, languageInfo, resolveLanguagePreference, translate } from './translations';

const LANGUAGE_SETTING_KEY = 'app_language';

interface I18nValue {
  language: LanguageCode;
  deviceLanguage: LanguageCode;
  preference: LanguagePreference;
  locale: string;
  languages: typeof LANGUAGES;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  setLanguagePreference: (preference: LanguagePreference) => Promise<void>;
}

const I18nContext = createContext<I18nValue | null>(null);

function deviceLanguage(): LanguageCode {
  return languageFromTag(getLocales()[0]?.languageTag);
}

export function I18nProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const repositories = useMemo(() => createRepositories(db), [db]);
  const [preference, setPreference] = useState<LanguagePreference>('system');
  const [device, setDevice] = useState<LanguageCode>(deviceLanguage);

  useEffect(() => {
    void repositories.settings.get(LANGUAGE_SETTING_KEY).then((stored) => {
      if (isLanguagePreference(stored)) setPreference(stored);
    });
  }, [repositories]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setDevice(deviceLanguage());
    });
    return () => subscription.remove();
  }, []);

  const language = resolveLanguagePreference(preference, device);
  const info = languageInfo(language);
  const setLanguagePreference = useCallback(async (next: LanguagePreference) => {
    await repositories.settings.set(LANGUAGE_SETTING_KEY, next);
    setPreference(next);
    if (next === 'system') setDevice(deviceLanguage());
  }, [repositories]);
  const t = useCallback((key: TranslationKey, params?: Record<string, string | number>) => translate(language, key, params), [language]);
  const value = useMemo<I18nValue>(() => ({ language, deviceLanguage: device, preference, locale: info.locale, languages: LANGUAGES, t, setLanguagePreference }), [device, info.locale, language, preference, setLanguagePreference, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}
