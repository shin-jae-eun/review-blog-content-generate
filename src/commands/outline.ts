import { resolve } from 'node:path';
import chalk from 'chalk';
import type { BlogOptions } from '../types.js';
import { validateOptions } from '../utils/validate.js';
import { formatDate } from '../utils/date.js';
import { resolveFilePath, writeFileSafe, buildBaseName } from '../utils/file-io.js';
import { createProvider } from '../generator/content.js';

/**
 * `bloggen outline` — SEO 메타데이터 + 아웃라인만 생성하는 서브커맨드
 *
 * 아웃라인을 터미널에 출력하고, --save 옵션 사용 시 파일로도 저장
 */
export async function runOutline(
  opts: BlogOptions & { save?: boolean },
): Promise<void> {
  // ── 입력 값 검증 ─────────────────────────────────────────────────
  const validation = validateOptions(opts);
  if (!validation.valid) {
    console.error(chalk.red('Validation errors:'));
    validation.errors.forEach((e) => console.error(chalk.red(`  • ${e}`)));
    process.exit(1);
  }

  const provider = createProvider(opts);

  const seo = await provider.generateSEO(opts);
  const outline = await provider.generateOutline(opts, seo);

  // ── SEO 메타데이터 출력 ────────────────────────────────────────────
  console.log('');
  console.log(chalk.bold.underline('SEO Metadata'));
  console.log(chalk.bold('  Title:       ') + seo.title);
  console.log(chalk.bold('  Description: ') + seo.description);
  console.log(chalk.bold('  Slug:        ') + seo.slug);
  console.log(chalk.bold('  Tags:        ') + seo.tags.join(', '));
  console.log('');

  // ── 아웃라인 출력 ──────────────────────────────────────────────
  console.log(chalk.bold.underline('Outline'));
  for (const h of outline.headings) {
    const indent = h.level === 'h1' ? '' : h.level === 'h2' ? '  ' : '    ';
    const marker = h.level === 'h1' ? '#' : h.level === 'h2' ? '##' : '###';
    console.log(`${indent}${chalk.dim(marker)} ${h.text}`);
  }
  console.log('');

  // ── --save 옵션 사용 시 파일로 저장 ──────────────────────────────────
  if (opts.save) {
    const date = opts.date ?? formatDate();
    const baseName = buildBaseName(date, seo.slug);
    const outputDir = resolve(opts.outputDir ?? 'content/posts');

    const outlineText = outline.headings
      .map((h) => {
        const prefix = h.level === 'h1' ? '#' : h.level === 'h2' ? '##' : '###';
        return `${prefix} ${h.text}`;
      })
      .join('\n');

    const content = [
      `# Outline: ${seo.title}`,
      '',
      `> ${seo.description}`,
      '',
      `Tags: ${seo.tags.join(', ')}`,
      '',
      '---',
      '',
      outlineText,
    ].join('\n');

    const filePath = resolveFilePath(outputDir, `${baseName}-outline`, '.md');
    writeFileSafe(filePath, content);
    console.log(chalk.green(`Outline saved → ${filePath}`));
  }
}
