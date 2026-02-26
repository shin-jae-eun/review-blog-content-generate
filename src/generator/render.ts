import type { BlogOptions, GeneratedPost, SEOMeta, Outline } from '../types.js';
import { buildFrontmatter, renderFrontmatter } from './frontmatter.js';

/**
 * Render the final GeneratedPost from all parts.
 *
 * Markdown file:
 *   ---
 *   (frontmatter)
 *   ---
 *
 *   # Title
 *
 *   (body)
 *
 * Text file:
 *   Title
 *
 *   (body — no frontmatter)
 */
export function renderPost(
  options: BlogOptions,
  seo: SEOMeta,
  outline: Outline,
  body: string,
): GeneratedPost {
  const frontmatter = buildFrontmatter(options, seo);
  const fmBlock = renderFrontmatter(frontmatter);

  // ── Markdown ─────────────────────────────────────────────────────
  const markdown = [
    fmBlock,
    '',
    `# ${seo.title}`,
    '',
    body,
    '',
  ].join('\n');

  // ── Plain text (title + blank line + body) ───────────────────────
  // Strip markdown heading markers for cleaner text
  const plainBody = body
    .replace(/^#{1,3}\s/gm, '')  // remove # / ## / ### prefixes
    .replace(/\*\*([^*]+)\*\*/g, '$1')  // bold → plain
    .replace(/`{3}[\s\S]*?`{3}/g, (match) => {
      // Keep code blocks but remove the language identifier line
      return match.replace(/^```\w*\n?/gm, '').replace(/```$/gm, '');
    });

  const plaintext = [
    seo.title,
    '',
    plainBody,
    '',
  ].join('\n');

  return { frontmatter, outline, markdown, plaintext };
}
