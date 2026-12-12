// Checks on the built site (built once by tests/setup/build.ts).
import { describe, it, expect, inject } from 'vitest';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(__dirname, '../..');
const out = inject('outDir');
const page = (p: string) => readFileSync(join(out, p), 'utf8');
const walk = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));

describe('home page', () => {
  it('opens with the one-line intro, then the list', () => {
    const h = page('index.html');
    expect(h).toMatch(/<h1[^>]*class="tagline"[^>]*>Anything speech/);
    expect(h.indexOf('class="tagline"')).toBeLessThan(h.indexOf('class="entry"'));
  });
  it('lists posts and research together, newest first, each with a thumbnail and a linked title', () => {
    const h = page('index.html');
    const titles = [...h.matchAll(/<article class="entry"[\s\S]*?<h2[^>]*><a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => m[1]);
    expect(titles[0]).toBe('/blog/viva-la-vowel/');
    expect(titles).toContain('/2026-speech-prosody');
    const rows = h.split('<article class="entry"').slice(1);
    for (const r of rows) expect(r).toMatch(/class="entry-thumb"/);
  });
  it('has no business sections and no hero', () => {
    const h = page('index.html');
    expect(h).not.toContain('id="services"');
    expect(h).not.toContain('Making speech');
  });
});

describe('every page', () => {
  const pages = () => walk(out).filter((f) => f.endsWith('.html') && !f.includes('/apps/viva-la-vowel/'));

  it('has no contact band, and a small Contact link in the footer', () => {
    for (const f of pages().filter((p) => !p.includes('/write/'))) {
      const h = readFileSync(f, 'utf8');
      expect(h, f).not.toContain('class="band"');
      expect(h, f).toMatch(/<footer[\s\S]*data-contact[\s\S]*<\/footer>/);
    }
  });
  it('has the menu Blog, Research, Apps, About in that order, and no link to the admin page', () => {
    for (const f of pages().filter((p) => !p.includes('/write/'))) {
      const h = readFileSync(f, 'utf8');
      const nav = /<nav class="site-nav"[\s\S]*?<\/nav>/.exec(h)![0];
      expect([...nav.matchAll(/>([^<]+)<\/a>/g)].map((m) => m[1]), f).toEqual(['Blog', 'Research', 'Apps', 'About']);
      if (!/\/(write|admin)\//.test(f)) expect(h, f).not.toMatch(/href="\/(write|admin)/);
    }
  });
  it('links only to pages and files that exist', () => {
    for (const f of pages()) {
      const h = readFileSync(f, 'utf8');
      for (const [, href] of h.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
        if (href.startsWith('//')) continue;
        const target = join(out, href);
        const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
        expect(ok || existsSync(target + '.html'), `${f} → ${href}`).toBe(true);
      }
    }
  });
  it('never shows a personal name or e-mail address outside the paper page', () => {
    for (const f of pages().filter((p) => !p.includes('2026-speech-prosody'))) {
      const h = readFileSync(f, 'utf8');
      expect(h, f).not.toMatch(/Jaekoo|jkang@|@gmail\.com/);
    }
  });
});

describe('tags', () => {
  it('shows tags on rows, linking to /tags/<tag>/', () => {
    expect(page('index.html')).toMatch(/<a class="tag" href="\/tags\/[^"]+\/">/);
  });
  it('has a page per tag and an index of tags', () => {
    expect(page('tags/index.html')).toContain('href="/tags/vowels/"');
    const v = page('tags/vowels/index.html');
    expect(v).toContain('/blog/viva-la-vowel/');
    expect(v).not.toContain('href="/2026-speech-prosody"');
  });
});

describe('other pages', () => {
  it('About speaks as "I" and lists the work offered', () => {
    const h = page('about/index.html');
    expect(h).toContain('I’m a speech scientist');
    expect(h).toContain('Articulatory data acquisition');
  });
  it('Apps lists Viva la Vowel, and the app itself is still served', () => {
    expect(page('apps/index.html')).toContain('href="/apps/viva-la-vowel/"');
    expect(existsSync(join(out, 'apps/viva-la-vowel/index.html'))).toBe(true);
  });
  it('Blog and Research list only their own kind', () => {
    expect(page('blog/index.html')).toContain('/blog/viva-la-vowel/');
    expect(page('blog/index.html')).not.toContain('href="/2026-speech-prosody"');
    expect(page('research/index.html')).toContain('/2026-speech-prosody');
    expect(page('research/index.html')).not.toContain('href="/blog/viva-la-vowel/"');
  });
  it('a post page shows its tags', () => {
    expect(page('blog/viva-la-vowel/index.html')).toMatch(/<a class="tag" href="\/tags\/vowels\/">/);
  });
  it('the existing pages still build', () => {
    for (const p of ['2026-speech-prosody/index.html', 'blog/viva-la-vowel/index.html']) expect(existsSync(join(out, p)), p).toBe(true);
  });
});

describe('drafts', () => {
  it('never reach the built site', () => {
    const dir = join(root, 'src/content/blog');
    const drafts = readdirSync(dir).filter((n) => /^draft:\s*true/m.test(readFileSync(join(dir, n), 'utf8')));
    for (const n of drafts) expect(existsSync(join(out, 'blog', n.replace(/\.md$/, ''), 'index.html')), n).toBe(false);
  });
});

describe('the admin page', () => {
  it('exists, is hidden from search engines, and has the list, the editor and its buttons', () => {
    const h = page('admin/index.html');
    expect(h).toContain('<meta name="robots" content="noindex, nofollow"');
    for (const id of ['items', 'new-post', 'new-research', 'tab-write', 'tab-preview', 'save-draft', 'publish', 'delete', 'image-file', 'thumb-file']) expect(h, id).toContain(`id="${id}"`);
  });
  it('the old /write address sends you to /admin', () => {
    const h = page('write/index.html');
    expect(h).toContain('url=/admin/');
    expect(h).toContain('<meta name="robots" content="noindex, nofollow"');
  });
});
