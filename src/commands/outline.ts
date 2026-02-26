import { resolve } from 'node:path';
import chalk from 'chalk';
import type { BlogOptions } from '../types.js';
import { validateOptions } from '../utils/validate.js';
import { formatDate } from '../utils/date.js';
import { resolveFilePath, writeFileSafe, buildBaseName } from '../utils/file-io.js';
import { createProvider } from '../generator/content.js';

/**
 * `bloggen outline` — generate SEO metadata + outline only.
 *
 * Prints the outline to stdout. Optionally saves to a file.
 */
export async function runOutline(
  opts: BlogOptions & { save?: boolean },
): Promise<void> {
  // ── Validate ─────────────────────────────────────────────────────
  const validation = validateOptions(opts);
  if (!validation.valid) {
    console.error(chalk.red('Validation errors:'));
    validation.errors.forEach((e) => console.error(chalk.red(`  • ${e}`)));
    process.exit(1);
  }

  const provider = createProvider(opts);

  const seo = await provider.generateSEO(opts);
  const outline = await provider.generateOutline(opts, seo);

  // ── Print SEO ────────────────────────────────────────────────────
  console.log('');
  console.log(chalk.bold.underline('SEO Metadata'));
  console.log(chalk.bold('  Title:       ') + seo.title);
  console.log(chalk.bold('  Description: ') + seo.description);
  console.log(chalk.bold('  Slug:        ') + seo.slug);
  console.log(chalk.bold('  Tags:        ') + seo.tags.join(', '));
  console.log('');

  // ── Print Outline ────────────────────────────────────────────────
  console.log(chalk.bold.underline('Outline'));
  for (const h of outline.headings) {
    const indent = h.level === 'h1' ? '' : h.level === 'h2' ? '  ' : '    ';
    const marker = h.level === 'h1' ? '#' : h.level === 'h2' ? '##' : '###';
    console.log(`${indent}${chalk.dim(marker)} ${h.text}`);
  }
  console.log('');

  // ── Optionally save ──────────────────────────────────────────────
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
