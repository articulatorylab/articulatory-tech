// Blog posts and research entries as one list of rows, newest first. Drafts are left out.
import { normalizeTags } from './tags';

export interface Entry {
  kind: 'blog' | 'research';
  date: Date;
  href: string;
  title: string;
  lang: string;
  meta: string; // date · kind · venue (or language for a Korean post)
  summary?: string;
  image?: string;
  tags: string[];
}

interface PostIn { id: string; data: { title: string; date: Date; lang?: string; summary?: string; image?: string; tags?: string[]; draft?: boolean } }
interface ResearchIn { id: string; data: { title: string; date: Date; kind: string; venue?: string; summary?: string; url?: string; image?: string; tags?: string[]; draft?: boolean } }

const day = (d: Date) => d.toISOString().slice(0, 10);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function toEntries(posts: PostIn[], research: ResearchIn[]): Entry[] {
  const a: Entry[] = posts.filter((p) => !p.data.draft).map((p) => {
    const lang = p.data.lang ?? 'en';
    return {
      kind: 'blog', date: p.data.date, href: `/blog/${p.id}/`, title: p.data.title, lang,
      meta: [day(p.data.date), 'Post', lang === 'ko' ? '한국어' : ''].filter(Boolean).join(' · '),
      summary: p.data.summary, image: p.data.image, tags: normalizeTags(p.data.tags),
    };
  });
  const b: Entry[] = research.filter((r) => !r.data.draft).map((r) => ({
    kind: 'research', date: r.data.date, href: r.data.url ?? `/research/${r.id}/`, title: r.data.title, lang: 'en',
    meta: [day(r.data.date), cap(r.data.kind), r.data.venue].filter(Boolean).join(' · '),
    summary: r.data.summary, image: r.data.image, tags: normalizeTags(r.data.tags),
  }));
  return [...a, ...b].sort((x, y) => y.date.valueOf() - x.date.valueOf());
}

export function filterByTag(entries: Entry[], tag: string): Entry[] {
  return entries.filter((e) => e.tags.includes(tag));
}
