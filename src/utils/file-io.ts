import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, parse } from 'node:path';

/**
 * Resolve a collision-free file path.
 *
 * If `content/posts/2026-02-26-my-slug.md` already exists, returns
 * `content/posts/2026-02-26-my-slug-1.md`, then `-2`, etc.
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
 * Write content to a file, creating parent directories as needed.
 * Returns the absolute path that was written.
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
 * Build the canonical base-name for a blog post file.
 *   e.g.  "2026-02-26-vibe-coding-productivity"
 */
export function buildBaseName(date: string, slug: string): string {
  return `${date}-${slug}`;
}
