import type { BlogOptions, SEOMeta } from '../types.js';
import { slugify } from '../utils/slugify.js';

// ─── Title patterns: REVIEW style (체험단/맛집/리뷰) ─────────────────
const REVIEW_TITLE_PATTERNS: Record<string, string[]> = {
  ko: [
    '{keyword} 솔직 후기 — 직접 다녀왔습니다',
    '{keyword} 방문 후기, 이 정도면 재방문 각!',
    '{keyword} 리얼 후기 | 기대 이상이었던 이유',
    '{keyword} 추천! 직접 가보고 느낀 점',
    '{keyword} 다녀온 솔직 후기 (내돈내산)',
  ],
  en: [
    'Honest Review: My {keyword} Experience',
    '{keyword} — Was It Worth the Hype?',
    '{keyword} Review: What I Really Thought',
  ],
  ja: [
    '{keyword}に行ってきた正直レビュー',
    '{keyword}体験レポート — リピートしたい理由',
  ],
};

// ─── Title patterns: TECH style (기술블로그) ─────────────────────────
const TECH_TITLE_PATTERNS: Record<string, string[]> = {
  ko: [
    '{keyword}, 핵심 가이드 — 시작부터 실전까지',
    '{keyword}: 알아야 할 모든 것 총정리',
    '{keyword} 완벽 정리 — 왜 중요하고 어떻게 활용할까',
  ],
  en: [
    'The Complete Guide to {keyword}',
    '{keyword}: Everything You Need to Know',
    '{keyword} — A Practical Deep Dive',
  ],
  ja: [
    '{keyword}の完全ガイド — 基礎から実践まで',
    '{keyword}: 知っておくべきすべてのこと',
  ],
};

// ─── Description patterns: REVIEW ────────────────────────────────────
const REVIEW_DESC_PATTERNS: Record<string, string[]> = {
  ko: [
    '{keyword} 직접 다녀온 솔직 후기! 분위기, 메뉴, 가격, 맛 평가까지 상세하게 정리했어요.',
    '{keyword} 방문 후기입니다. 실제 경험을 바탕으로 좋았던 점, 아쉬운 점 솔직하게 남깁니다.',
    '{keyword} 추천 이유와 방문 팁을 정리한 리얼 후기. 가기 전에 꼭 읽어보세요!',
  ],
  en: [
    'My honest review of {keyword} — atmosphere, menu, pricing, and overall experience covered in detail.',
    'A real visit review of {keyword}. Pros, cons, and tips from my personal experience.',
  ],
  ja: [
    '{keyword}に実際に行ってきたリアルレビュー。雰囲気・メニュー・価格まで詳しくまとめました。',
  ],
};

// ─── Description patterns: TECH ──────────────────────────────────────
const TECH_DESC_PATTERNS: Record<string, string[]> = {
  ko: [
    '{keyword}의 핵심 개념부터 실전 활용법까지 빠짐없이 정리했습니다. 초보자도 이해할 수 있도록 쉽게 설명합니다.',
    '{keyword}이(가) 왜 중요한지, 어떻게 시작하는지 한 글에서 모두 다룹니다.',
  ],
  en: [
    'Learn everything about {keyword} — from core concepts to practical tips.',
    'Explore {keyword} in depth: why it matters and best practices you should know.',
  ],
  ja: [
    '{keyword}の基本概念から実践的な活用法まで、分かりやすく解説します。',
  ],
};

// ─── 리뷰 스타일 추가 태그 ─────────────────────────────────────────
const REVIEW_EXTRA_TAGS: Record<string, string[]> = {
  ko: ['후기', '리뷰', '추천', '방문후기', '솔직후기', '맛집', '내돈내산'],
  en: ['review', 'honest', 'recommendation', 'experience', 'visit'],
  ja: ['レビュー', '口コミ', 'おすすめ', '体験'],
};

const TECH_EXTRA_TAGS: Record<string, string[]> = {
  ko: ['가이드', '팁', '정리', '입문', '실전'],
  en: ['guide', 'tips', 'howto', 'beginner', 'advanced'],
  ja: ['ガイド', 'ヒント', '入門', '実践'],
};

/**
 * 배열에서 랜덤으로 하나를 선택한다.
 */
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

/**
 * 키워드를 기반으로 태그 목록을 생성한다.
 * 키워드를 공백 기준으로 분리한 후, 스타일별 추가 태그를 병합하여 5~10개를 반환한다.
 */
function generateTags(keyword: string, lang: string, style: string): string[] {
  const tokens = keyword
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const extra = style === 'review'
    ? (REVIEW_EXTRA_TAGS[lang] ?? REVIEW_EXTRA_TAGS['en']!)
    : (TECH_EXTRA_TAGS[lang] ?? TECH_EXTRA_TAGS['en']!);

  const pool = [...tokens, ...extra];
  const unique = [...new Set(pool)];
  return unique.slice(0, Math.min(10, Math.max(5, unique.length)));
}

/**
 * 블로그 옵션에서 SEO 메타데이터를 생성한다.
 * - title: 60자 이하 (사용자 지정 제목 우선)
 * - description: 155자 이하
 * - slug: URL 안전 문자열
 * - tags: 5~10개
 */
export function generateSEO(options: BlogOptions): SEOMeta {
  const lang = options.lang ?? 'ko';
  const style = options.style ?? 'review';
  const keyword = options.keyword;

  // ── 제목 생성 (사용자 지정 우선) ──────────────────────────────
  let title: string;
  if (options.title) {
    title = options.title;
  } else {
    const patterns = style === 'review'
      ? (REVIEW_TITLE_PATTERNS[lang] ?? REVIEW_TITLE_PATTERNS['ko']!)
      : (TECH_TITLE_PATTERNS[lang] ?? TECH_TITLE_PATTERNS['ko']!);
    const pattern = pick(patterns);
    title = pattern.replace('{keyword}', keyword);
  }
  if (title.length > 60) {
    title = title.slice(0, 57) + '...';
  }

  // ── 설명문 생성 ─────────────────────────────────────────────
  const descPatterns = style === 'review'
    ? (REVIEW_DESC_PATTERNS[lang] ?? REVIEW_DESC_PATTERNS['ko']!)
    : (TECH_DESC_PATTERNS[lang] ?? TECH_DESC_PATTERNS['ko']!);
  const descPattern = pick(descPatterns);
  let description = descPattern.replace('{keyword}', keyword);
  if (description.length > 155) {
    description = description.slice(0, 152) + '...';
  }

  // ── 슬러그 생성 ──────────────────────────────────────────────
  const slug = slugify(keyword);

  // ── 태그 생성 ───────────────────────────────────────────────
  const tags = generateTags(keyword, lang, style);

  return { title, description, slug, tags };
}
