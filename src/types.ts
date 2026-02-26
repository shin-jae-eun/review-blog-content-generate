// ─── 블로그 생성 옵션 (CLI 입력값) ───────────────────────────────────
/** 블로그 생성 시 필요한 모든 옵션을 정의하는 인터페이스 */
export interface BlogOptions {
  keyword: string;           // 메인 키워드 (필수)
  lang: 'ko' | 'en' | 'ja';  // 언어 (기본값: ko)
  tone: 'formal' | 'casual' | 'professional';  // 말투 (기본값: casual)
  length: 'short' | 'medium' | 'long';  // 글 길이 (기본값: medium)
  style: 'review' | 'tech';  // 스타일: review=체험단/맛집/리뷰, tech=기술블로그
  targetAudience?: string;   // 대상 독자층 (선택)
  category?: string;         // 블로그 카테고리 (선택)
  date?: string;             // 날짜 지정 (YYYY-MM-DD, 기본값: 오늘)
  title?: string;            // 제목 강제 지정 (자동 생성 건너뛰기)
  draft?: boolean;           // 프론트매터 draft 플래그 (기본값: true)
  canonical?: string;        // 캐노니컬 URL (선택)
  outputDir?: string;        // 출력 디렉토리 (기본값: content/posts)
  noAi?: boolean;            // AI 미사용 강제 (템플릿 모드)
}

// ─── SEO 메타데이터 ────────────────────────────────────────────────────
/** 생성된 SEO 메타데이터 (제목, 설명, 슬러그, 태그) */
export interface SEOMeta {
  title: string;        // 제목 (≤ 60자)
  description: string;  // 설명 (≤ 155자)
  slug: string;         // URL 슬러그 (소문자-하이픈)
  tags: string[];       // 태그 (5–10개)
}

// ─── 아웃라인 (제목 트리 구조) ─────────────────────────────────────────
/** 아웃라인 개별 제목 항목 (H1/H2/H3 레벨 + 텍스트) */
export interface OutlineHeading {
  level: 'h1' | 'h2' | 'h3';  // 제목 레벨
  text: string;                // 제목 텍스트
}

/** 아웃라인 전체 구조 (제목 항목 배열) */
export interface Outline {
  headings: OutlineHeading[];
}

// ─── 프론트매터 ─────────────────────────────────────────────────────────
/** Markdown 파일 상단에 들어가는 YAML 프론트매터 데이터 */
export interface Frontmatter {
  title: string;
  description: string;
  date: string;
  tags: string[];
  slug: string;
  category?: string;
  draft: boolean;
  canonical?: string;
}

// ─── 생성된 블로그 글 출력 결과 ──────────────────────────────────────────
/** 생성 완료된 블로그 글 전체 데이터 (프론트매터 + 아웃라인 + 본문) */
export interface GeneratedPost {
  frontmatter: Frontmatter;
  outline: Outline;
  markdown: string;   // Markdown 전문 (프론트매터 포함)
  plaintext: string;  // 평문 텍스트 (제목 + 본문만, 프론트매터 없음)
}

// ─── 콘텐츠 프로바이더 추상화 인터페이스 ────────────────────────────────
/** SEO, 아웃라인, 본문 생성을 담당하는 콘텐츠 프로바이더 추상화 인터페이스 */
export interface ContentProvider {
  generateSEO(options: BlogOptions): Promise<SEOMeta>;             // SEO 메타데이터 생성
  generateOutline(options: BlogOptions, seo: SEOMeta): Promise<Outline>;  // 아웃라인 생성
  generateContent(options: BlogOptions, seo: SEOMeta, outline: Outline): Promise<string>;  // 본문 생성
}

// ─── 글 길이 ↔ 단어 수 매핑 상수 ───────────────────────────────────────
export const LENGTH_MAP = {
  short:  { minWords: 800,  maxWords: 1200, sections: { h2Min: 4, h2Max: 5, h3Min: 1, h3Max: 2 } },
  medium: { minWords: 1500, maxWords: 2500, sections: { h2Min: 5, h2Max: 7, h3Min: 1, h3Max: 3 } },
  long:   { minWords: 3000, maxWords: 4500, sections: { h2Min: 6, h2Max: 8, h3Min: 2, h3Max: 3 } },
} as const;
