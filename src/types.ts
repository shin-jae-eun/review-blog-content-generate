// ─── Blog Generation Options (CLI input) ────────────────────────────
export interface BlogOptions {
  keyword: string;
  lang: 'ko' | 'en' | 'ja';
  tone: 'formal' | 'casual' | 'professional';
  length: 'short' | 'medium' | 'long';
  style: 'review' | 'tech';  // review=체험단/맛집/리뷰, tech=기술블로그
  targetAudience?: string;
  category?: string;
  date?: string;       // YYYY-MM-DD override — defaults to today
  title?: string;      // user-forced title (skip auto-generation)
  draft?: boolean;     // frontmatter draft flag (default true)
  canonical?: string;  // optional canonical URL
  outputDir?: string;  // override default content/posts
  noAi?: boolean;      // force template-based generation
}

// ─── SEO Metadata ────────────────────────────────────────────────────
export interface SEOMeta {
  title: string;        // ≤ 60 chars
  description: string;  // ≤ 155 chars
  slug: string;         // lowercase-hyphenated
  tags: string[];       // 5–10 tags
}

// ─── Outline (heading tree) ──────────────────────────────────────────
export interface OutlineHeading {
  level: 'h1' | 'h2' | 'h3';
  text: string;
}

export interface Outline {
  headings: OutlineHeading[];
}

// ─── Frontmatter ─────────────────────────────────────────────────────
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

// ─── Generated Post ──────────────────────────────────────────────────
export interface GeneratedPost {
  frontmatter: Frontmatter;
  outline: Outline;
  markdown: string;   // full markdown including frontmatter
  plaintext: string;  // title + body only (no frontmatter)
}

// ─── Content Provider abstraction ────────────────────────────────────
export interface ContentProvider {
  generateSEO(options: BlogOptions): Promise<SEOMeta>;
  generateOutline(options: BlogOptions, seo: SEOMeta): Promise<Outline>;
  generateContent(options: BlogOptions, seo: SEOMeta, outline: Outline): Promise<string>;
}

// ─── Length ↔ word-count mapping ─────────────────────────────────────
export const LENGTH_MAP = {
  short:  { minWords: 800,  maxWords: 1200, sections: { h2Min: 4, h2Max: 5, h3Min: 1, h3Max: 2 } },
  medium: { minWords: 1500, maxWords: 2500, sections: { h2Min: 5, h2Max: 7, h3Min: 1, h3Max: 3 } },
  long:   { minWords: 3000, maxWords: 4500, sections: { h2Min: 6, h2Max: 8, h3Min: 2, h3Max: 3 } },
} as const;
