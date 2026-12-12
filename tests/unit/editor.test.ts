import { describe, it, expect } from 'vitest';
import { validatePost, postPath, commitMessage, renderPreview, emptyPost } from '../../src/lib/editor';
import type { Post } from '../../src/lib/post';

const p: Post = { title: 'Vowel space', date: '2026-12-12', lang: 'en', tags: ['vowels'], summary: 'Short.', image: '', draft: true, body: '## Hi\n\nSome **bold** text.' };

describe('validatePost', () => {
  it('accepts a complete post', () => {
    expect(validatePost(p)).toEqual([]);
  });
  it('asks for a title and a date in YYYY-MM-DD form', () => {
    expect(validatePost({ ...p, title: '  ' })).toContain('Add a title.');
    expect(validatePost({ ...p, date: '12/12/2026' })).toContain('Write the date as YYYY-MM-DD.');
  });
  it('wants an image path that starts with /', () => {
    expect(validatePost({ ...p, image: 'images/x.jpg' })).toContain('The image path must start with /, e.g. /images/thumbs/x.jpg.');
  });
});

describe('postPath', () => {
  it('puts posts in the blog collection', () => {
    expect(postPath('vowel-space')).toBe('src/content/blog/vowel-space.md');
  });
});

describe('commitMessage', () => {
  it('skips the site build for drafts', () => {
    expect(commitMessage(p)).toBe('Draft: Vowel space [skip ci]');
  });
  it('publishes without skipping the build', () => {
    expect(commitMessage({ ...p, draft: false })).toBe('Post: Vowel space');
  });
});

describe('renderPreview', () => {
  it('shows the title, the date line, the tags and the Markdown as HTML', () => {
    const html = renderPreview(p);
    expect(html).toContain('<h1>Vowel space</h1>');
    expect(html).toContain('2026-12-12');
    expect(html).toContain('#vowels');
    expect(html).toContain('<h2>Hi</h2>');
    expect(html).toContain('<strong>bold</strong>');
  });
  it('escapes the title', () => {
    expect(renderPreview({ ...p, title: '<b>x</b>' })).toContain('&lt;b&gt;x&lt;/b&gt;');
  });
  it('marks a draft', () => {
    expect(renderPreview(p)).toContain('Draft');
    expect(renderPreview({ ...p, draft: false })).not.toContain('Draft');
  });
});

describe('emptyPost', () => {
  it('starts as an English draft dated today', () => {
    const e = emptyPost(new Date('2026-12-12T12:00:00Z'));
    expect(e).toMatchObject({ title: '', date: '2026-12-12', lang: 'en', tags: [], draft: true, body: '' });
  });
});
