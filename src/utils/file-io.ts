import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, parse } from 'node:path';

/**
 * 충돌 없는 파일 경로를 반환한다.
 *
 * `content/posts/2026-02-26-my-slug.md`가 이미 존재하면
 * `2026-02-26-my-slug-1.md`, `-2` 순으로 suffix를 붙여 충돌을 회피한다.
 */
export function resolveFilePath(dir: string, baseName: string, ext: string): string {
  const base = join(dir, `${baseName}${ext}`);
  if (!existsSync(base)) return base;

  let counter = 1;
  while (true) {
    const candidate = join(dir, `${baseName}-${counter}${ext}`);
    if (!existsSync(candidate)) return candidate;
    counter++;
    if (counter > 999) {
      throw new Error(`Too many collisions for ${baseName}${ext}`);
    }
  }
}

/**
 * 파일에 콘텐츠를 쓴다. 부모 디렉터리가 없으면 자동 생성한다.
 * 작성된 파일의 절대 경로를 반환한다.
 */
export function writeFileSafe(filePath: string, content: string): string {
  const dir = dirname(filePath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  writeFileSync(filePath, content, 'utf-8');
  return filePath;
}

/**
 * 블로그 포스트 파일의 기본 이름을 조합한다.
 * 예: "2026-02-26-vibe-coding-productivity"
 */
export function buildBaseName(date: string, slug: string): string {
  return `${date}-${slug}`;
}
