// A blog post file: YAML front matter between --- lines, then Markdown.
// The writer quotes every string as JSON (valid YAML), so titles with colons, quotes or Korean are safe.
// The reader understands that and the plain `key: value` lines of the files written by hand.
import { normalizeTags } from './tags';

export interface Post {
  title: string;
  date: string; // YYYY-MM-DD
  lang: 'en' | 'ko';
  tags: string[];
  summary: string;
  image: string;
  draft: boolean;
  body: string;
}

export function serializePost(p: Post): string {
  const lines = [
    `title: ${JSON.stringify(p.title)}`,
    `date: ${p.date}`,
    `lang: ${p.lang}`,
    `tags: ${JSON.stringify(normalizeTags(p.tags))}`,
  ];
  if (p.summary) lines.push(`summary: ${JSON.stringify(p.summary)}`);
  if (p.image) lines.push(`image: ${JSON.stringify(p.image)}`);
  lines.push(`draft: ${p.draft}`);
  return `---\n${lines.join('\n')}\n---\n\n${p.body}`;
}

function value(raw: string): unknown {
  const v = raw.trim();
  if (v.startsWith('"')) return JSON.parse(v);
  if (v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1).replace(/''/g, "'");
  if (v.startsWith('[')) {
    try { return JSON.parse(v); } catch { /* a YAML flow list without quotes */ }
    return v.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  }
  if (v === 'true' || v === 'false') return v === 'true';
  return v;
}

export function parsePost(text: string): Post {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) throw new Error('The file has no front matter (--- lines at the top).');
  const data: Record<string, unknown> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const k = /^([A-Za-z_]\w*):\s*(.*)$/.exec(line);
    if (k) data[k[1]] = value(k[2]);
  }
  const s = (key: string) => (typeof data[key] === 'string' ? (data[key] as string) : '');
  return {
    title: s('title'),
    date: s('date'),
    lang: data.lang === 'ko' ? 'ko' : 'en',
    tags: normalizeTags(Array.isArray(data.tags) ? (data.tags as string[]) : typeof data.tags === 'string' ? data.tags : []),
    summary: s('summary'),
    image: s('image'),
    draft: data.draft === true,
    body: text.slice(m[0].length).replace(/^\r?\n/, ''),
  };
}

export function slugify(title: string): string {
  const s = title.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
  return s || 'post';
}
