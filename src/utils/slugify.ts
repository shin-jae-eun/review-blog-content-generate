import { slugify as trSlugify } from 'transliteration';

/**
 * 임의 문자열(한국어/CJK 포함)을 URL 안전한 슬러그로 변환한다.
 *
 * 1. `transliteration` 라이브러리로 비라틴 문자를 로마자로 변환 (한글 → 영문 로마자)
 * 2. 소문자 변환, 공백→하이픈, 영숫자 외 문자 제거
 * 3. 연속 하이픈 병합, 앞뒤 하이픈 제거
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

  // 안전 장치: 연속 하이픈 병합, 양끝 하이픈 제거
  return romanized
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}
