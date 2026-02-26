import type { BlogOptions, GeneratedPost, SEOMeta, Outline } from '../types.js';
import { buildFrontmatter, renderFrontmatter } from './frontmatter.js';

/**
 * 모든 구성 요소를 조합하여 최종 GeneratedPost를 렌더링한다.
 *
 * Markdown 파일:
 *   --- (프론트매터) --- + # 제목 + 본문
 *
 * Text 파일:
 *   제목 + 빈 줄 + 본문 (프론트매터 없음)
 */
export function renderPost(
  options: BlogOptions,
  seo: SEOMeta,
  outline: Outline,
  body: string,
): GeneratedPost {
  const frontmatter = buildFrontmatter(options, seo);
  const fmBlock = renderFrontmatter(frontmatter);

  // ── 마크다운 파일 조합 ────────────────────────────────────
  const markdown = [
    fmBlock,
    '',
    `# ${seo.title}`,
    '',
    body,
    '',
  ].join('\n');

  // ── 플레인 텍스트 (제목 + 빈 줄 + 본문) ───────────────────
  // 마크다운 헤딩 마커(#)를 제거하여 깨끗한 텍스트로 변환
  const plainBody = body
    .replace(/^#{1,3}\s/gm, '')  // remove # / ## / ### prefixes
    .replace(/\*\*([^*]+)\*\*/g, '$1')  // bold → plain
    .replace(/`{3}[\s\S]*?`{3}/g, (match) => {
      // 코드 블록은 유지하되 언어 식별자 줄만 제거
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
