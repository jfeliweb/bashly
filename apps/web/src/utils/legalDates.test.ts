import { describe, expect, it } from 'vitest';

import { formatLegalDate } from './legalDates';

describe('formatLegalDate', () => {
  it('returns the fixed date in the page language, not today', () => {
    expect(formatLegalDate('terms', 'en')).toBe('December 28, 2026');
    expect(formatLegalDate('privacy', 'es')).toBe('28 de diciembre de 2026');
    expect(formatLegalDate('privacy', 'fr')).toBe('28 décembre 2026');
  });
});
