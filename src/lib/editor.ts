// The logic behind the /write page: checks, file paths, commit messages and the preview.
import { marked } from 'marked';
import { normalizeTags } from './tags';
import type { Post } from './post';

export const BLOG_DIR = 'src/content/blog';

export function emptyPost(now = new Date()): Post {
  const pad = (n: number) => String(n).padStart(2, '0');
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return { title: '', date, lang: 'en', tags: [], summary: '', image: '', draft: true, body: '' };
}

export function validatePost(p: Post): string[] {
  const errors: string[] = [];
  if (!p.title.trim()) errors.push('Add a title.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date) || Number.isNaN(Date.parse(p.date))) errors.push('Write the date as YYYY-MM-DD.');
  if (p.image && !p.image.startsWith('/')) errors.push('The image path must start with /, e.g. /images/thumbs/x.jpg.');
  return errors;
}

export function postPath(slug: string): string {
  return `${BLOG_DIR}/${slug}.md`;
}

// A draft does not need a new build of the site (it is not shown), so its commit skips the deploy workflow.
export function commitMessage(p: Post): string {
  return p.draft ? `Draft: ${p.title} [skip ci]` : `Post: ${p.title}`;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// The post as it will look on its page: date line, title, tags, then the Markdown.
export function renderPreview(p: Post): string {
  const tags = normalizeTags(p.tags);
  const meta = [p.date, p.lang === 'ko' ? '한국어' : '', p.draft ? 'Draft' : ''].filter(Boolean).join(' · ');
  return (
    `<p class="mono muted">${esc(meta)}</p>` +
    `<h1>${esc(p.title)}</h1>` +
    (tags.length ? `<p class="tags">${tags.map((t) => `<span class="tag">#${esc(t)}</span>`).join('')}</p>` : '') +
    `<div class="prose">${marked.parse(p.body, { async: false }) as string}</div>`
  );
}
