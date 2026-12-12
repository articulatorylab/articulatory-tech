import { describe, it, expect } from 'vitest';
import { serializePost, parsePost, slugify, type Post } from '../../src/lib/post';

const sample: Post = {
  title: 'Viva la Vowel: "watching" vowels',
  date: '2026-12-06',
  lang: 'en',
  tags: ['apps', 'vowels'],
  summary: 'What the dot means: F1 & F2.',
  image: '/images/thumbs/viva-la-vowel.jpg',
  draft: true,
  body: '# Hello\n\nSome *text*.\n',
};

describe('serializePost / parsePost', () => {
  it('round-trips every field', () => {
    expect(parsePost(serializePost(sample))).toEqual(sample);
  });
  it('round-trips Korean text, colons, quotes and a leading dash', () => {
    const p = { ...sample, title: '모음: "아" 와 \'이\'', summary: '- not a list', tags: ['음성학'], lang: 'ko' as const };
    expect(parsePost(serializePost(p))).toEqual(p);
  });
  it('writes front matter between --- lines, then the body', () => {
    const text = serializePost(sample);
    expect(text.startsWith('---\n')).toBe(true);
    expect(text).toContain('\n---\n\n# Hello');
    expect(text).toContain('draft: true');
  });
  it('leaves out empty optional fields', () => {
    const text = serializePost({ ...sample, summary: '', image: '' });
    expect(text).not.toContain('summary:');
    expect(text).not.toContain('image:');
  });
  it('reads the existing hand-written files (unquoted values, no tags)', () => {
    const text = '---\ntitle: "Viva la Vowel: watching vowels move in a browser"\ndate: 2026-12-06\nlang: en\nsummary: What the dot on the vowel chart means, how to try it.\ndraft: false\nimage: /images/thumbs/viva-la-vowel.jpg\n---\n\nBody here.\n';
    expect(parsePost(text)).toEqual({
      title: 'Viva la Vowel: watching vowels move in a browser', date: '2026-12-06', lang: 'en', tags: [],
      summary: 'What the dot on the vowel chart means, how to try it.', image: '/images/thumbs/viva-la-vowel.jpg', draft: false, body: 'Body here.\n',
    });
  });
  it('reads a flow list of tags with or without quotes', () => {
    expect(parsePost('---\ntitle: A\ndate: 2026-01-01\ntags: [ema, "ultrasound tongue"]\n---\nx').tags).toEqual(['ema', 'ultrasound-tongue']);
  });
  it('rejects text without front matter', () => {
    expect(() => parsePost('no front matter')).toThrow(/front matter/);
  });
});

describe('slugify', () => {
  it('makes a file name from a title', () => {
    expect(slugify('Viva la Vowel: watching vowels!')).toBe('viva-la-vowel-watching-vowels');
  });
  it('keeps Korean', () => {
    expect(slugify('모음 공간 이야기')).toBe('모음-공간-이야기');
  });
  it('falls back to "post" for an empty title', () => {
    expect(slugify('???')).toBe('post');
  });
});
