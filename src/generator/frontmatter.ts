import yaml from 'js-yaml';
import type { BlogOptions, Frontmatter, SEOMeta } from '../types.js';
import { formatDate } from '../utils/date.js';

/**
 * 옵션과 SEO 메타데이터로부터 Frontmatter 객체를 조립한다.
 */
export function buildFrontmatter(options: BlogOptions, seo: SEOMeta): Frontmatter {
  return {
    title: seo.title,
    description: seo.description,
    date: options.date ?? formatDate(),
    tags: seo.tags,
    slug: seo.slug,
    ...(options.category ? { category: options.category } : {}),
    draft: options.draft ?? true,
    ...(options.canonical ? { canonical: options.canonical } : {}),
  };
}

/**
 * Frontmatter 객체를 YAML 문자열로 직렬화한다.
 * `---` 구분자로 감싸진 프론트매터 블록을 반환한다.
 */
export function renderFrontmatter(fm: Frontmatter): string {
  const yamlStr = yaml.dump(fm, {
    lineWidth: -1,        // no line wrapping
    quotingType: '"',
    forceQuotes: false,
    sortKeys: false,
  });

  return `---\n${yamlStr.trim()}\n---`;
}
