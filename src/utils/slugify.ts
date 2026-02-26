import { slugify as trSlugify } from 'transliteration';

/**
 * Convert any string (including Korean / CJK) into a URL-safe slug.
 *
 * 1. `transliteration` romanises non-Latin scripts (한글 → romanized).
 * 2. Result is lowercased, spaces → hyphens, non-alphanumeric stripped.
 * 3. Consecutive hyphens collapsed, leading/trailing hyphens trimmed.
 */
export function slugify(input: string): string {
  if (!input || !input.trim()) {
    return '';
  }

  const romanized = trSlugify(input, {
    lowercase: true,
    separator: '-',
    allowedChars: 'a-zA-Z0-9',
  });

  // Extra safety: collapse multiple hyphens, trim edges
  return romanized
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}
