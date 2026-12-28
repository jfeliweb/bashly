/**
 * When the text of the terms or privacy policy last changed (YYYY-MM-DD).
 * Update the matching date whenever you change that text.
 */
const LEGAL_LAST_UPDATED = {
  terms: '2026-12-28',
  privacy: '2026-12-28',
} as const;

export function formatLegalDate(page: keyof typeof LEGAL_LAST_UPDATED, locale: string) {
  // Date-only strings parse as UTC, so format in UTC to keep the same day everywhere.
  return new Date(LEGAL_LAST_UPDATED[page]).toLocaleDateString(locale, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
