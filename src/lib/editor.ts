// The logic behind the /admin page: checks, file paths, commit messages, images and the preview.
import { marked } from 'marked';
import { normalizeTags } from './tags';
import { slugify, RESEARCH_KINDS, type Post, type Collection } from './post';

export const DIRS: Record<Collection, string> = { blog: 'src/content/blog', research: 'src/content/research' };

export function emptyPost(now = new Date(), collection: Collection = 'blog'): Post {
  const pad = (n: number) => String(n).padStart(2, '0');
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const p: Post = { title: '', date, lang: 'en', tags: [], summary: '', image: '', draft: true, body: '' };
  return collection === 'research' ? { ...p, kind: 'paper', venue: '', url: '', paper: '', pdf: '' } : p;
}

export function validatePost(p: Post, collection: Collection): string[] {
  const errors: string[] = [];
  if (!p.title.trim()) errors.push('Add a title.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date) || Number.isNaN(Date.parse(p.date))) errors.push('Write the date as YYYY-MM-DD.');
  if (p.image && !p.image.startsWith('/')) errors.push('The image path must start with /, e.g. /images/thumbs/x.jpg.');
  if (collection === 'research') {
    if (!(RESEARCH_KINDS as readonly string[]).includes(p.kind ?? '')) errors.push('Pick a kind: paper, talk, demo, poster or project.');
    if ([p.paper, p.pdf].some((u) => u && !/^https?:\/\/\S+$/.test(u))) errors.push('Paper and PDF links must start with http:// or https://.');
  }
  return errors;
}

export function docPath(collection: Collection, slug: string): string {
  return `${DIRS[collection]}/${slug}.md`;
}

// A draft is not shown on the site, so its commits skip the deploy workflow ([skip ci]).
export function commitMessage(p: Post, collection: Collection): string {
  if (p.draft) return `Draft: ${p.title} [skip ci]`;
  return `${collection === 'research' ? 'Research' : 'Post'}: ${p.title}`;
}

export function deleteMessage(p: Post): string {
  return p.draft ? `Delete draft: ${p.title} [skip ci]` : `Delete: ${p.title}`;
}

// Images: saved as JPEG in the repository under public/, served from the same path without "public".
const asJpeg = (repoPath: string) => ({ repoPath, url: repoPath.replace(/^public/, '') });

export function imagePaths(slug: string, fileName: string) {
  return asJpeg(`public/images/posts/${slug}/${slugify(fileName.replace(/\.[^.]+$/, ''))}.jpg`);
}

export function thumbPaths(slug: string) {
  return asJpeg(`public/images/thumbs/${slug}.jpg`);
}

export function fitSize(width: number, height: number, maxWidth: number) {
  if (width <= maxWidth) return { width, height };
  return { width: maxWidth, height: Math.round((height * maxWidth) / width) };
}

export function markdownImage(alt: string, url: string): string {
  return `![${alt.replace(/[[\]]/g, '')}](${url})`;
}

// Inserts a block (an image line) at the cursor, on a line of its own.
export function insertAt(text: string, at: number, block: string): string {
  const before = text.slice(0, at), after = text.slice(at);
  const lead = before && !before.endsWith('\n') ? '\n' : '';
  const tail = after.startsWith('\n') ? '' : '\n';
  return before + lead + block + tail + after;
}

export function sortForAdmin<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// The entry as it will look on its page. `resolve` maps image paths to local copies (images uploaded in this
// session are not on the site until the next build).
export function renderPreview(p: Post, resolve: (src: string) => string = (s) => s): string {
  const tags = normalizeTags(p.tags);
  const meta = [p.date, p.kind ? p.kind.charAt(0).toUpperCase() + p.kind.slice(1) : '', p.venue ?? '', p.lang === 'ko' ? '한국어' : '', p.draft ? 'Draft' : ''].filter(Boolean).join(' · ');
  const body = (marked.parse(p.body, { async: false }) as string).replace(/(<img[^>]*\ssrc=")([^"]+)(")/g, (_, a, src, b) => a + esc(resolve(src)) + b);
  return (
    `<p class="mono muted">${esc(meta)}</p>` +
    `<h1>${esc(p.title)}</h1>` +
    (tags.length ? `<p class="tags">${tags.map((t) => `<span class="tag">#${esc(t)}</span>`).join('')}</p>` : '') +
    `<div class="prose">${body}</div>`
  );
}
