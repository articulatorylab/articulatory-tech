import { describe, it, expect } from 'vitest';
import {
  validatePost, docPath, commitMessage, deleteMessage, renderPreview, emptyPost, imagePaths, thumbPaths, fitSize, insertAt, markdownImage, sortForAdmin,
} from '../../src/lib/editor';
import type { Post } from '../../src/lib/post';

const p: Post = { title: 'Vowel space', date: '2026-12-12', lang: 'en', tags: ['vowels'], summary: 'Short.', image: '', draft: true, body: '## Hi\n\nSome **bold** text.' };
const r: Post = { ...p, title: 'UMOS', kind: 'demo', venue: 'SP 2026', url: '', paper: 'https://example.org/p', pdf: '' };

describe('validatePost', () => {
  it('accepts a complete post', () => {
    expect(validatePost(p, 'blog')).toEqual([]);
    expect(validatePost(r, 'research')).toEqual([]);
  });
  it('asks for a title and a date in YYYY-MM-DD form', () => {
    expect(validatePost({ ...p, title: '  ' }, 'blog')).toContain('Add a title.');
    expect(validatePost({ ...p, date: '12/12/2026' }, 'blog')).toContain('Write the date as YYYY-MM-DD.');
  });
  it('wants an image path that starts with /', () => {
    expect(validatePost({ ...p, image: 'images/x.jpg' }, 'blog')).toContain('The image path must start with /, e.g. /images/thumbs/x.jpg.');
  });
  it('research: needs a known kind, and full links for paper and PDF (the site build rejects anything else)', () => {
    expect(validatePost({ ...r, kind: 'blogpost' }, 'research')).toContain('Pick a kind: paper, talk, demo, poster or project.');
    expect(validatePost({ ...r, paper: 'example.org/p' }, 'research')).toContain('Paper and PDF links must start with http:// or https://.');
    expect(validatePost({ ...r, pdf: 'ftp://x' }, 'research')).toContain('Paper and PDF links must start with http:// or https://.');
  });
});

describe('docPath', () => {
  it('puts each kind in its collection', () => {
    expect(docPath('blog', 'vowel-space')).toBe('src/content/blog/vowel-space.md');
    expect(docPath('research', 'umos')).toBe('src/content/research/umos.md');
  });
});

describe('commit messages', () => {
  it('skips the site build for drafts', () => {
    expect(commitMessage(p, 'blog')).toBe('Draft: Vowel space [skip ci]');
  });
  it('publishes without skipping the build', () => {
    expect(commitMessage({ ...p, draft: false }, 'blog')).toBe('Post: Vowel space');
    expect(commitMessage({ ...r, draft: false }, 'research')).toBe('Research: UMOS');
  });
  it('deleting a draft skips the build; deleting a published entry rebuilds the site', () => {
    expect(deleteMessage(p)).toBe('Delete draft: Vowel space [skip ci]');
    expect(deleteMessage({ ...p, draft: false })).toBe('Delete: Vowel space');
  });
});

describe('images', () => {
  it('stores post images under the post, with a clean file name, as JPEG', () => {
    expect(imagePaths('vowel-space', 'My Figure 1.PNG')).toEqual({ repoPath: 'public/images/posts/vowel-space/my-figure-1.jpg', url: '/images/posts/vowel-space/my-figure-1.jpg' });
  });
  it('stores the thumbnail under images/thumbs', () => {
    expect(thumbPaths('vowel-space')).toEqual({ repoPath: 'public/images/thumbs/vowel-space.jpg', url: '/images/thumbs/vowel-space.jpg' });
  });
  it('shrinks to a maximum width, keeping the shape, and never enlarges', () => {
    expect(fitSize(4000, 2000, 1600)).toEqual({ width: 1600, height: 800 });
    expect(fitSize(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
  it('writes Markdown for an image and inserts it at the cursor on its own line', () => {
    expect(markdownImage('My figure', '/x.jpg')).toBe('![My figure](/x.jpg)');
    expect(insertAt('ab\ncd', 2, '![a](/x.jpg)')).toBe('ab\n![a](/x.jpg)\ncd');
    expect(insertAt('', 0, '![a](/x.jpg)')).toBe('![a](/x.jpg)\n');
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
  it('shows images uploaded in this session before the site has them', () => {
    const html = renderPreview({ ...p, body: '![a](/images/posts/v/a.jpg)' }, (src) => (src === '/images/posts/v/a.jpg' ? 'blob:local-1' : src));
    expect(html).toContain('src="blob:local-1"');
  });
});

describe('emptyPost', () => {
  it('starts as an English draft dated today', () => {
    const e = emptyPost(new Date('2026-12-12T12:00:00Z'));
    expect(e).toMatchObject({ title: '', date: '2026-12-12', lang: 'en', tags: [], draft: true, body: '' });
  });
  it('a research entry starts as a paper', () => {
    expect(emptyPost(new Date('2026-12-12T12:00:00Z'), 'research')).toMatchObject({ kind: 'paper', venue: '', url: '', paper: '', pdf: '' });
  });
});

describe('sortForAdmin', () => {
  it('lists newest first', () => {
    const items = [{ date: '2026-01-01', title: 'a' }, { date: '2026-12-01', title: 'b' }, { date: '2026-06-01', title: 'c' }];
    expect(sortForAdmin(items).map((i) => i.title)).toEqual(['b', 'c', 'a']);
  });
});
