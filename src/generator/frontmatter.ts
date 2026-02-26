import yaml from 'js-yaml';
import type { BlogOptions, Frontmatter, SEOMeta } from '../types.js';
import { formatDate } from '../utils/date.js';

/**
 * Build a Frontmatter object from options + SEO metadata.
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
 * Serialise a Frontmatter object to YAML frontmatter block.
 *
 * ```
 * ---
 * title: "My Post"
 * ...
 * ---
 * ```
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
