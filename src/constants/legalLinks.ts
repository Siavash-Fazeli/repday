import type { LanguageCode } from '@/i18n/translations';

const REP_DAY_SITE_URL = 'https://siavash-fazeli.github.io/repday-site';

export const PRIVACY_POLICY_URL = `${REP_DAY_SITE_URL}/privacy/`;
export const SUPPORT_URL = `${REP_DAY_SITE_URL}/support/`;

export function localizedLegalUrl(url: string, language: LanguageCode): string {
  return language === 'tr' || language === 'es' ? `${url}?lang=${language}` : url;
}
