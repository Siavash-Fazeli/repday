import { describe, expect, it } from 'vitest';

import { localizedLegalUrl, PRIVACY_POLICY_URL, SUPPORT_URL } from './legalLinks';

describe('public legal links', () => {
  it('uses stable HTTPS routes for the published site', () => {
    expect(PRIVACY_POLICY_URL).toBe('https://siavash-fazeli.github.io/repday-site/privacy/');
    expect(SUPPORT_URL).toBe('https://siavash-fazeli.github.io/repday-site/support/');
  });

  it('requests supported website translations and falls back to English content', () => {
    expect(localizedLegalUrl(PRIVACY_POLICY_URL, 'tr')).toBe(`${PRIVACY_POLICY_URL}?lang=tr`);
    expect(localizedLegalUrl(SUPPORT_URL, 'es')).toBe(`${SUPPORT_URL}?lang=es`);
    expect(localizedLegalUrl(SUPPORT_URL, 'de')).toBe(SUPPORT_URL);
  });
});
