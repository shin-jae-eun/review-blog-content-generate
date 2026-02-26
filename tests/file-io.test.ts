import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolveFilePath, writeFileSafe, buildBaseName } from '../src/utils/file-io.js';

const TEST_DIR = join(process.cwd(), '.test-output');

beforeEach(() => {
  if (existsSync(TEST_DIR)) {
    rmSync(TEST_DIR, { recursive: true });
  }
  mkdirSync(TEST_DIR, { recursive: true });
});

afterEach(() => {
  if (existsSync(TEST_DIR)) {
    rmSync(TEST_DIR, { recursive: true });
  }
});

describe('resolveFilePath', () => {
  it('returns base path when no collision', () => {
    const result = resolveFilePath(TEST_DIR, 'my-post', '.md');
    expect(result).toBe(join(TEST_DIR, 'my-post.md'));
  });

  it('appends -1 suffix on first collision', () => {
    // Create the first file
    writeFileSync(join(TEST_DIR, 'my-post.md'), 'exists');

    const result = resolveFilePath(TEST_DIR, 'my-post', '.md');
    expect(result).toBe(join(TEST_DIR, 'my-post-1.md'));
  });

  it('appends -2 suffix when -1 also exists', () => {
    writeFileSync(join(TEST_DIR, 'my-post.md'), 'exists');
    writeFileSync(join(TEST_DIR, 'my-post-1.md'), 'exists');

    const result = resolveFilePath(TEST_DIR, 'my-post', '.md');
    expect(result).toBe(join(TEST_DIR, 'my-post-2.md'));
  });

  it('handles .txt extension', () => {
    writeFileSync(join(TEST_DIR, 'my-post.txt'), 'exists');

    const result = resolveFilePath(TEST_DIR, 'my-post', '.txt');
    expect(result).toBe(join(TEST_DIR, 'my-post-1.txt'));
  });
});

describe('writeFileSafe', () => {
  it('creates parent directories if missing', () => {
    const nestedDir = join(TEST_DIR, 'a', 'b', 'c');
    const filePath = join(nestedDir, 'test.txt');

    writeFileSafe(filePath, 'hello');

    expect(existsSync(filePath)).toBe(true);
  });

  it('writes content correctly', () => {
    const filePath = join(TEST_DIR, 'content.md');
    writeFileSafe(filePath, '# Hello World');

    const content = readFileSync(filePath, 'utf-8');
    expect(content).toBe('# Hello World');
  });

  it('returns the file path', () => {
    const filePath = join(TEST_DIR, 'ret.txt');
    const result = writeFileSafe(filePath, 'test');
    expect(result).toBe(filePath);
  });
});

describe('buildBaseName', () => {
  it('combines date and slug', () => {
    expect(buildBaseName('2026-02-26', 'my-slug')).toBe('2026-02-26-my-slug');
  });

  it('handles empty slug', () => {
    expect(buildBaseName('2026-02-26', '')).toBe('2026-02-26-');
  });
});
