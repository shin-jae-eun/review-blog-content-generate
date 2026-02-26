import type { BlogOptions } from '../types.js';

/** 유효성 검사 결과 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

const VALID_LANGS = ['ko', 'en', 'ja'] as const;
const VALID_TONES = ['formal', 'casual', 'professional'] as const;
const VALID_LENGTHS = ['short', 'medium', 'long'] as const;
const VALID_STYLES = ['review', 'tech'] as const;

/**
 * CLI 옵션의 유효성을 검사한다.
 * keyword 필수 여부, lang/tone/length/style 허용값, date 포맷, title 길이 등을 체크한다.
 */
export function validateOptions(opts: Partial<BlogOptions>): ValidationResult {
  const errors: string[] = [];

  if (!opts.keyword || !opts.keyword.trim()) {
    errors.push('--keyword is required and cannot be empty.');
  }

  if (opts.lang && !VALID_LANGS.includes(opts.lang as typeof VALID_LANGS[number])) {
    errors.push(`--lang must be one of: ${VALID_LANGS.join(', ')}`);
  }

  if (opts.tone && !VALID_TONES.includes(opts.tone as typeof VALID_TONES[number])) {
    errors.push(`--tone must be one of: ${VALID_TONES.join(', ')}`);
  }

  if (opts.length && !VALID_LENGTHS.includes(opts.length as typeof VALID_LENGTHS[number])) {
    errors.push(`--length must be one of: ${VALID_LENGTHS.join(', ')}`);
  }

  if (opts.style && !VALID_STYLES.includes(opts.style as typeof VALID_STYLES[number])) {
    errors.push(`--style must be one of: ${VALID_STYLES.join(', ')}`);
  }

  if (opts.date && !/^\d{4}-\d{2}-\d{2}$/.test(opts.date)) {
    errors.push('--date must be in YYYY-MM-DD format.');
  }

  if (opts.title && opts.title.length > 100) {
    errors.push('--title must be 100 characters or fewer.');
  }

  return { valid: errors.length === 0, errors };
}
