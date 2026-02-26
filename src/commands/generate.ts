import { resolve } from 'node:path';
import chalk from 'chalk';
import ora from 'ora';
import type { BlogOptions } from '../types.js';
import { validateOptions } from '../utils/validate.js';
import { formatDate } from '../utils/date.js';
import { resolveFilePath, writeFileSafe, buildBaseName } from '../utils/file-io.js';
import { createProvider } from '../generator/content.js';
import { renderPost } from '../generator/render.js';

/**
 * `bloggen generate` — 블로그 글 전체 생성 파이프라인
 *
 * 1. 입력 값 검증
 * 2. SEO 메타데이터 생성 (제목, 설명, 슬러그, 태그)
 * 3. 아웃라인 생성 (H1/H2/H3 구조)
 * 4. 본문 콘텐츠 생성
 * 5. Markdown + 평문 텍스트 렌더링
 * 6. .md 및 .txt 파일 저장 (파일명 충돌 회피 지원)
 */
export async function runGenerate(opts: BlogOptions): Promise<void> {
  // ── 1. 입력 값 검증 ──────────────────────────────────────────────
  const validation = validateOptions(opts);
  if (!validation.valid) {
    console.error(chalk.red('Validation errors:'));
    validation.errors.forEach((e) => console.error(chalk.red(`  • ${e}`)));
    process.exit(1);
  }

  const spinner = ora({ text: 'Generating blog post…', spinner: 'dots' }).start();

  try {
    // ── 2. 콘텐츠 프로바이더 선택 ──────────────────────────────────────
    const provider = createProvider(opts);
    const providerName = opts.noAi || !process.env['OPENAI_API_KEY']
      ? 'template'
      : 'openai';

    spinner.text = `SEO metadata (${providerName} mode)…`;
    const seo = await provider.generateSEO(opts);

    // ── 3. 아웃라인 생성 ─────────────────────────────────────────────
    spinner.text = 'Generating outline…';
    const outline = await provider.generateOutline(opts, seo);

    // ── 4. 본문 콘텐츠 생성 ───────────────────────────────────────────
    spinner.text = 'Generating content…';
    const body = await provider.generateContent(opts, seo, outline);

    // ── 5. Markdown + 평문 렌더링 ────────────────────────────────────────
    spinner.text = 'Rendering post…';
    const post = renderPost(opts, seo, outline, body);

    // ── 6. 파일 저장 ───────────────────────────────────────────────────
    spinner.text = 'Writing files…';
    const date = opts.date ?? formatDate();
    const baseName = buildBaseName(date, seo.slug);
    const outputDir = resolve(opts.outputDir ?? 'content/posts');

    const mdPath = resolveFilePath(outputDir, baseName, '.md');
    const txtPath = resolveFilePath(outputDir, baseName, '.txt');

    writeFileSafe(mdPath, post.markdown);
    writeFileSafe(txtPath, post.plaintext);

    spinner.succeed(chalk.green('Blog post generated!'));

    // ── 결과 요약 출력 ────────────────────────────────────────────────
    console.log('');
    console.log(chalk.bold('  Title:       ') + seo.title);
    console.log(chalk.bold('  Slug:        ') + seo.slug);
    console.log(chalk.bold('  Tags:        ') + seo.tags.join(', '));
    console.log(chalk.bold('  Sections:    ') + outline.headings.filter((h) => h.level === 'h2').length + ' H2');
    console.log(chalk.bold('  Provider:    ') + providerName);
    console.log('');
    console.log(chalk.bold('  Markdown:    ') + chalk.cyan(mdPath));
    console.log(chalk.bold('  Text:        ') + chalk.cyan(txtPath));
    console.log('');
  } catch (err) {
    spinner.fail(chalk.red('Generation failed'));
    if (err instanceof Error) {
      console.error(chalk.red(err.message));
    }
    process.exit(1);
  }
}
