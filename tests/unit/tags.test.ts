import { describe, it, expect } from 'vitest';
import { normalizeTag, normalizeTags, countTags } from '../../src/lib/tags';

describe('normalizeTag', () => {
  it('lowercases, trims and joins words with a hyphen', () => {
    expect(normalizeTag('  Speech Science ')).toBe('speech-science');
  });
  it('keeps Korean and digits, drops punctuation', () => {
    expect(normalizeTag('음성학!')).toBe('음성학');
    expect(normalizeTag('F0 / pitch')).toBe('f0-pitch');
  });
  it('returns an empty string for blank input', () => {
    expect(normalizeTag('   ')).toBe('');
    expect(normalizeTag('--')).toBe('');
  });
});

describe('normalizeTags', () => {
  it('normalizes, drops blanks and duplicates, keeps the first order', () => {
    expect(normalizeTags(['Ultrasound', 'ema', ' ', 'ultrasound', 'EMA'])).toEqual(['ultrasound', 'ema']);
  });
  it('accepts a comma-separated string', () => {
    expect(normalizeTags('apps, Vowels ,, apps')).toEqual(['apps', 'vowels']);
  });
  it('treats missing input as no tags', () => {
    expect(normalizeTags(undefined)).toEqual([]);
  });
});

describe('countTags', () => {
  it('counts each tag and sorts by count, then by name', () => {
    const entries = [{ tags: ['b', 'a'] }, { tags: ['a'] }, { tags: ['c'] }, { tags: [] }];
    expect(countTags(entries)).toEqual([
      { tag: 'a', count: 2 },
      { tag: 'b', count: 1 },
      { tag: 'c', count: 1 },
    ]);
  });
});
