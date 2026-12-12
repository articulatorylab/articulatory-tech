import { describe, it, expect } from 'vitest';
import { toEntries, filterByTag } from '../../src/lib/entries';

const d = (s: string) => new Date(s + 'T00:00:00Z');
const posts = [
  { id: 'old-post', data: { title: 'Old post', date: d('2026-01-10'), lang: 'en', summary: 'Old.', tags: ['vowels'] } },
  { id: 'ko-post', data: { title: '한국어 글', date: d('2026-03-01'), lang: 'ko', tags: ['Vowels', 'korean'] } },
  { id: 'hidden', data: { title: 'Draft', date: d('2026-12-31'), lang: 'en', draft: true, tags: [] } },
];
const research = [
  { id: 'umos', data: { title: 'UMOS', date: d('2026-05-26'), kind: 'demo', venue: 'Speech Prosody 2026', url: '/2026-speech-prosody', image: '/images/thumbs/umos.jpg', tags: ['ultrasound'] } },
  { id: 'paper-x', data: { title: 'Paper X', date: d('2025-07-01'), kind: 'paper' } },
];

describe('toEntries', () => {
  const all = toEntries(posts, research);

  it('merges posts and research, newest first', () => {
    expect(all.map((e) => e.title)).toEqual(['UMOS', '한국어 글', 'Old post', 'Paper X']);
  });
  it('leaves out drafts', () => {
    expect(all.find((e) => e.title === 'Draft')).toBeUndefined();
  });
  it('links posts to /blog/<id>/ and research to its url, or /research/<id>/', () => {
    expect(all.find((e) => e.title === 'Old post')!.href).toBe('/blog/old-post/');
    expect(all.find((e) => e.title === 'UMOS')!.href).toBe('/2026-speech-prosody');
    expect(all.find((e) => e.title === 'Paper X')!.href).toBe('/research/paper-x/');
  });
  it('writes the meta line: date · kind · venue (or language for Korean posts)', () => {
    expect(all.find((e) => e.title === 'UMOS')!.meta).toBe('2026-05-26 · Demo · Speech Prosody 2026');
    expect(all.find((e) => e.title === 'Old post')!.meta).toBe('2026-01-10 · Post');
    expect(all.find((e) => e.title === '한국어 글')!.meta).toBe('2026-03-01 · Post · 한국어');
  });
  it('normalizes tags and defaults to none', () => {
    expect(all.find((e) => e.title === '한국어 글')!.tags).toEqual(['vowels', 'korean']);
    expect(all.find((e) => e.title === 'Paper X')!.tags).toEqual([]);
  });
  it('keeps the thumbnail, summary and language', () => {
    const u = all.find((e) => e.title === 'UMOS')!;
    expect(u.image).toBe('/images/thumbs/umos.jpg');
    expect(all.find((e) => e.title === 'Old post')!.summary).toBe('Old.');
    expect(all.find((e) => e.title === '한국어 글')!.lang).toBe('ko');
  });
  it('can take one collection only', () => {
    expect(toEntries(posts, []).every((e) => e.kind === 'blog')).toBe(true);
    expect(toEntries([], research).every((e) => e.kind === 'research')).toBe(true);
  });
});

describe('filterByTag', () => {
  it('keeps the entries that carry the tag', () => {
    const all = toEntries(posts, research);
    expect(filterByTag(all, 'vowels').map((e) => e.title)).toEqual(['한국어 글', 'Old post']);
    expect(filterByTag(all, 'none')).toEqual([]);
  });
});
