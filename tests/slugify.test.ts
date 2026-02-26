import { describe, it, expect } from 'vitest';
import { slugify } from '../src/utils/slugify.js';

describe('slugify', () => {
  it('converts Korean text to romanized slug', () => {
    const result = slugify('바이브 코딩');
    expect(result).toMatch(/^[a-z0-9-]+$/);
    expect(result.length).toBeGreaterThan(0);
    expect(result).not.toMatch(/^-|-$/); // no leading/trailing hyphens
  });

  it('handles Korean with spaces', () => {
    const result = slugify('바이브 코딩 생산성');
    expect(result).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('converts English with spaces to hyphenated slug', () => {
    expect(slugify('Hello World Test')).toBe('hello-world-test');
  });

  it('removes special characters', () => {
    const result = slugify('hello! @world #test');
    expect(result).toMatch(/^[a-z0-9-]+$/);
    expect(result).not.toContain('!');
    expect(result).not.toContain('@');
    expect(result).not.toContain('#');
  });

  it('collapses consecutive hyphens', () => {
    const result = slugify('hello   world');
    expect(result).not.toContain('--');
  });

  it('returns empty string for empty input', () => {
    expect(slugify('')).toBe('');
    expect(slugify('   ')).toBe('');
  });

  it('handles mixed Korean and English', () => {
    const result = slugify('React 상태관리 가이드');
    expect(result).toMatch(/^[a-z0-9-]+$/);
    expect(result).toContain('react');
  });

  it('handles numbers in the keyword', () => {
    const result = slugify('Top 10 Tips');
    expect(result).toMatch(/^[a-z0-9-]+$/);
    expect(result).toContain('10');
  });

  it('handles long CJK text', () => {
    const result = slugify('프로그래밍 언어 비교 분석 2024');
    expect(result).toMatch(/^[a-z0-9-]+$/);
    expect(result.length).toBeGreaterThan(0);
  });
});
