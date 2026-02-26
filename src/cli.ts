#!/usr/bin/env node
/** bloggen CLI 진입점 — Commander.js 기반 명령어 파서 및 실행기 */
import { Command } from 'commander';
import type { BlogOptions } from './types.js';
import { runGenerate } from './commands/generate.js';
import { runOutline } from './commands/outline.js';

const program = new Command();

program
  .name('bloggen')
  .description('CLI blog post generator — keyword → SEO → Markdown + TXT')
  .version('0.1.0');

// ─── generate 커맨드: 블로그 글 전체 생성 ─────────────────────────────
program
  .command('generate')
  .description('Generate a full blog post (Markdown + TXT)')
  .requiredOption('-k, --keyword <keyword>', 'Main keyword or topic')
  .option('-l, --lang <lang>', 'Language: ko | en | ja', 'ko')
  .option('-t, --tone <tone>', 'Tone: formal | casual | professional', 'casual')
  .option('--length <length>', 'Length: short | medium | long', 'medium')
  .option('--title <title>', 'Force a specific title (overrides auto-generation)')
  .option('--target-audience <audience>', 'Target audience description')
  .option('--category <category>', 'Post category')
  .option('--date <date>', 'Date override (YYYY-MM-DD)')
  .option('--no-draft', 'Mark as published (draft=false)')
  .option('--canonical <url>', 'Canonical URL')
  .option('--output-dir <dir>', 'Output directory', 'content/posts')
  .option('--no-ai', 'Force template-based generation (no OpenAI)')
  .option('-s, --style <style>', 'Style: review (체험단/리뷰) | tech (기술블로그)', 'review')
  .action(async (rawOpts) => {
    const opts: BlogOptions = {
      keyword: rawOpts.keyword,
      lang: rawOpts.lang,
      tone: rawOpts.tone,
      length: rawOpts.length,
      style: rawOpts.style,
      title: rawOpts.title,
      targetAudience: rawOpts.targetAudience,
      category: rawOpts.category,
      date: rawOpts.date,
      draft: rawOpts.draft,
      canonical: rawOpts.canonical,
      outputDir: rawOpts.outputDir,
      noAi: rawOpts.ai === false,  // commander maps --no-ai to ai=false
    };
    await runGenerate(opts);
  });

// ─── outline 커맨드: SEO + 아웃라인만 생성 ───────────────────────────
program
  .command('outline')
  .description('Generate SEO metadata + outline only (no full content)')
  .requiredOption('-k, --keyword <keyword>', 'Main keyword or topic')
  .option('-l, --lang <lang>', 'Language: ko | en | ja', 'ko')
  .option('-t, --tone <tone>', 'Tone: formal | casual | professional', 'casual')
  .option('--length <length>', 'Length: short | medium | long', 'medium')
  .option('--title <title>', 'Force a specific title')
  .option('--target-audience <audience>', 'Target audience description')
  .option('--category <category>', 'Post category')
  .option('--date <date>', 'Date override (YYYY-MM-DD)')
  .option('--output-dir <dir>', 'Output directory', 'content/posts')
  .option('--no-ai', 'Force template-based generation')
  .option('-s, --save', 'Save outline to file')
  .option('--style <style>', 'Style: review | tech', 'review')
  .action(async (rawOpts) => {
    const opts: BlogOptions & { save?: boolean } = {
      keyword: rawOpts.keyword,
      lang: rawOpts.lang,
      tone: rawOpts.tone,
      length: rawOpts.length,
      style: rawOpts.style,
      title: rawOpts.title,
      targetAudience: rawOpts.targetAudience,
      category: rawOpts.category,
      date: rawOpts.date,
      draft: true,
      outputDir: rawOpts.outputDir,
      noAi: rawOpts.ai === false,
      save: rawOpts.save,
    };
    await runOutline(opts);
  });

program.parse();
