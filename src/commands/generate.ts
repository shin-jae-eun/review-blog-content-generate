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
 * `bloggen generate` — full blog post generation pipeline.
 *
 * 1. Validate input
 * 2. Generate SEO metadata (title, description, slug, tags)
 * 3. Generate outline (H1/H2/H3)
 * 4. Generate full body content
 * 5. Render markdown + plaintext
 * 6. Write .md and .txt files (collision-safe)
 */
export async function runGenerate(opts: BlogOptions): Promise<void> {
  // ── 1. Validate ──────────────────────────────────────────────────
  const validation = validateOptions(opts);
  if (!validation.valid) {
    console.error(chalk.red('Validation errors:'));
    validation.errors.forEach((e) => console.error(chalk.red(`  • ${e}`)));
    process.exit(1);
  }

  const spinner = ora({ text: 'Generating blog post…', spinner: 'dots' }).start();

  try {
    // ── 2. Provider ──────────────────────────────────────────────────
    const provider = createProvider(opts);
    const providerName = opts.noAi || !process.env['OPENAI_API_KEY']
      ? 'template'
      : 'openai';

    spinner.text = `SEO metadata (${providerName} mode)…`;
    const seo = await provider.generateSEO(opts);

    // ── 3. Outline ───────────────────────────────────────────────────
    spinner.text = 'Generating outline…';
    const outline = await provider.generateOutline(opts, seo);

    // ── 4. Content ───────────────────────────────────────────────────
    spinner.text = 'Generating content…';
    const body = await provider.generateContent(opts, seo, outline);

    // ── 5. Render ────────────────────────────────────────────────────
    spinner.text = 'Rendering post…';
    const post = renderPost(opts, seo, outline, body);

    // ── 6. Write files ───────────────────────────────────────────────
    spinner.text = 'Writing files…';
    const date = opts.date ?? formatDate();
    const baseName = buildBaseName(date, seo.slug);
    const outputDir = resolve(opts.outputDir ?? 'content/posts');

    const mdPath = resolveFilePath(outputDir, baseName, '.md');
    const txtPath = resolveFilePath(outputDir, baseName, '.txt');

    writeFileSafe(mdPath, post.markdown);
    writeFileSafe(txtPath, post.plaintext);

    spinner.succeed(chalk.green('Blog post generated!'));

    // ── Summary ──────────────────────────────────────────────────────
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
