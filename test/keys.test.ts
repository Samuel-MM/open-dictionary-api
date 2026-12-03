import { describe, expect, it } from 'vitest';
import { fileNameForKey, normalizeWord, shardIndexForKey, wiktionaryUrl } from '../src/keys.ts';

describe('normalizeWord', () => {
  it('lowercases, trims and collapses whitespace', () => {
    expect(normalizeWord('  Ice   Cream ')).toBe('ice cream');
  });

  it('turns typographic apostrophes into straight ones', () => {
    expect(normalizeWord('O’clock')).toBe("o'clock");
  });

  it('composes accents so different encodings share one key', () => {
    expect(normalizeWord('café')).toBe(normalizeWord('café'));
  });
});

describe('fileNameForKey', () => {
  it('encodes characters that are unsafe in file names', () => {
    expect(fileNameForKey('w/o')).toBe('w%2Fo');
    expect(fileNameForKey('ice cream')).toBe('ice%20cream');
  });

  it('never produces dot only names', () => {
    expect(fileNameForKey('.')).toBe('%2E');
    expect(fileNameForKey('..')).toBe('%2E%2E');
    expect(fileNameForKey('e.g.')).toBe('e.g.');
  });

  it('rejects empty and overly long keys', () => {
    expect(fileNameForKey('')).toBeNull();
    expect(fileNameForKey('é'.repeat(100))).toBeNull();
  });
});

describe('shardIndexForKey', () => {
  it('is deterministic and inside the range', () => {
    const index = shardIndexForKey('hello', 256);
    expect(index).toBe(shardIndexForKey('hello', 256));
    expect(index).toBeGreaterThanOrEqual(0);
    expect(index).toBeLessThan(256);
  });
});

describe('wiktionaryUrl', () => {
  it('uses underscores for spaces like Wiktionary page titles', () => {
    expect(wiktionaryUrl('ice cream')).toBe('https://en.wiktionary.org/wiki/ice_cream');
  });
});
