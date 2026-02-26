import { describe, it, expect } from 'vitest';
import { buildFrontmatter, renderFrontmatter } from '../src/generator/frontmatter.js';
import type { BlogOptions, SEOMeta } from '../src/types.js';

const baseSeo: SEOMeta = {
  title: 'Test Title',
  description: 'Test description for SEO.',
  slug: 'test-title',
  tags: ['test', 'example', 'guide', 'tips', 'howto'],
};

const baseOptions: BlogOptions = {
  keyword: 'test keyword',
  lang: 'ko',
  tone: 'casual',
  length: 'medium',
  date: '2026-02-26',
};

describe('buildFrontmatter', () => {
  it('produces correct structure with required fields', () => {
    const fm = buildFrontmatter(baseOptions, baseSeo);

    expect(fm.title).toBe('Test Title');
    expect(fm.description).toBe('Test description for SEO.');
    expect(fm.date).toBe('2026-02-26');
    expect(fm.tags).toEqual(['test', 'example', 'guide', 'tips', 'howto']);
    expect(fm.slug).toBe('test-title');
    expect(fm.draft).toBe(true);
  });

  it('includes optional category when provided', () => {
    const opts = { ...baseOptions, category: 'tech' };
    const fm = buildFrontmatter(opts, baseSeo);
    expect(fm.category).toBe('tech');
  });

  it('includes optional canonical when provided', () => {
    const opts = { ...baseOptions, canonical: 'https://example.com/post' };
    const fm = buildFrontmatter(opts, baseSeo);
    expect(fm.canonical).toBe('https://example.com/post');
  });

  it('defaults draft to true', () => {
    const fm = buildFrontmatter(baseOptions, baseSeo);
    expect(fm.draft).toBe(true);
  });

  it('respects draft=false override', () => {
    const opts = { ...baseOptions, draft: false };
    const fm = buildFrontmatter(opts, baseSeo);
    expect(fm.draft).toBe(false);
  });

  it('uses today date when not specified', () => {
    const opts = { ...baseOptions, date: undefined };
    const fm = buildFrontmatter(opts, baseSeo);
    expect(fm.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('renderFrontmatter', () => {
  it('renders valid YAML frontmatter block', () => {
    const fm = buildFrontmatter(baseOptions, baseSeo);
    const rendered = renderFrontmatter(fm);

    expect(rendered).toMatch(/^---\n/);
    expect(rendered).toMatch(/\n---$/);
    expect(rendered).toContain('title:');
    expect(rendered).toContain('description:');
    expect(rendered).toContain('date:');
    expect(rendered).toContain('tags:');
    expect(rendered).toContain('slug:');
    expect(rendered).toContain('draft:');
  });

  it('includes category only when present', () => {
    const fmWith = buildFrontmatter({ ...baseOptions, category: 'tech' }, baseSeo);
    const fmWithout = buildFrontmatter(baseOptions, baseSeo);

    expect(renderFrontmatter(fmWith)).toContain('category:');
    expect(renderFrontmatter(fmWithout)).not.toContain('category:');
  });
});
