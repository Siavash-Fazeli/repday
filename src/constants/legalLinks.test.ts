import { describe, expect, it } from 'vitest';

import { PRIVACY_POLICY_URL, SUPPORT_URL } from './legalLinks';

describe('public legal links', () => {
  it('uses stable HTTPS routes that explicitly request English content', () => {
    expect(PRIVACY_POLICY_URL).toBe('https://siavash-fazeli.github.io/repday-site/privacy/?lang=en');
    expect(SUPPORT_URL).toBe('https://siavash-fazeli.github.io/repday-site/support/?lang=en');
  });
});
