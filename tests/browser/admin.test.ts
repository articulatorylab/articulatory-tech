// The /admin page in a real browser (headless Chromium), with the GitHub API faked.
import { describe, it, expect, inject, beforeAll, afterAll, beforeEach } from 'vitest';
import { chromium, type Browser, type Page, type Route } from 'playwright';
import { serve } from '../setup/serve';
import { encodeBase64, decodeBase64 } from '../../src/lib/github';

const API = 'https://api.github.com/repos/articulatorylab/articulatory-tech/contents/';
const WHO = { name: 'Articulatory', email: 'jkang@articulatory.tech' };
const published = '---\ntitle: "Old post"\ndate: 2026-12-01\nlang: en\ntags: ["vowels"]\ndraft: false\n---\n\n## Hello\n\nSome **bold** text.\n';
const draft = '---\ntitle: "Half done"\ndate: 2026-12-10\nlang: ko\ntags: []\ndraft: true\n---\n\n초안.\n';
const research = '---\ntitle: "UMOS"\ndate: 2026-05-26\nkind: demo\nvenue: Speech Prosody 2026\nurl: /2026-speech-prosody\npaper: https://example.org/p\ntags: [ultrasound]\nimage: /images/thumbs/umos.jpg\n---\n';

type Put = { path: string; body: { message: string; content: string; sha?: string; author?: unknown } };
let browser: Browser, site: { url: string; close: () => Promise<void> };
let page: Page;
let puts: Put[], deletes: Array<{ path: string; body: { message: string; sha: string; author?: unknown } }>;
let files: Record<string, { text: string; sha: string }>;
let tokenOk: boolean;
let dialogs: string[];

beforeAll(async () => {
  site = await serve(inject('outDir'));
  browser = await chromium.launch();
});
afterAll(async () => { await browser?.close(); await site?.close(); });

beforeEach(async () => {
  puts = []; deletes = []; dialogs = []; tokenOk = true;
  files = {
    'src/content/blog/old-post.md': { text: published, sha: 's1' },
    'src/content/blog/half-done.md': { text: draft, sha: 's2' },
    'src/content/research/umos.md': { text: research, sha: 's3' },
  };
  page = await browser.newPage();
  page.on('dialog', (d) => { dialogs.push(d.message()); d.accept(); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.abort());
  await page.route(API + '**', async (route: Route) => {
    const req = route.request();
    const path = decodeURIComponent(new URL(req.url()).pathname.replace('/repos/articulatorylab/articulatory-tech/contents/', ''));
    const json = (status: number, body: unknown) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (!tokenOk || req.headers()['authorization'] !== 'Bearer good-token') return json(401, { message: 'Bad credentials' });
    if (req.method() === 'PUT') {
      const body = req.postDataJSON();
      puts.push({ path, body });
      files[path] = { text: decodeBase64(body.content), sha: 'n' + puts.length };
      return json(200, { content: { sha: files[path].sha } });
    }
    if (req.method() === 'DELETE') {
      deletes.push({ path, body: req.postDataJSON() });
      delete files[path];
      return json(200, { commit: { sha: 'd' } });
    }
    const dir = path.endsWith('.md') || path.startsWith('public/') ? null : path;
    if (dir) {
      return json(200, Object.keys(files).filter((p) => p.startsWith(dir + '/')).map((p) => ({ type: 'file', name: p.split('/').pop(), path: p, sha: files[p].sha })));
    }
    const f = files[path];
    return f ? json(200, { content: encodeBase64(f.text), sha: f.sha }) : json(404, { message: 'Not Found' });
  });
});

async function connect() {
  await page.goto(site.url + '/admin/');
  await page.fill('#token', 'good-token');
  await page.click('#connect-btn');
  await page.waitForSelector('#list-view:not([hidden]) .admin-row');
}
const rowTitles = () => page.$$eval('#items .admin-row .open', (els) => els.map((e) => e.textContent!.trim()));

// A PNG of the given size, drawn in the page, as a file for an <input type=file>
async function png(width: number, height: number) {
  const b64 = await page.evaluate(([w, h]) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d')!; g.fillStyle = '#3a63d8'; g.fillRect(0, 0, w, h);
    return c.toDataURL('image/png').split(',')[1];
  }, [width, height]);
  return { name: 'My Figure.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') };
}
// width × height of a JPEG sent to GitHub, decoded in the page
const jpegSize = (b64: string) => page.evaluate(async (data) => {
  const bmp = await createImageBitmap(new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], { type: 'image/jpeg' }));
  return [bmp.width, bmp.height];
}, b64);

describe('/admin: connecting', () => {
  it('the old /write address leads here', async () => {
    await page.goto(site.url + '/write/');
    await page.waitForURL('**/admin/');
  });

  it('asks for a token first, and keeps it after connecting', async () => {
    await page.goto(site.url + '/admin/');
    expect(await page.isVisible('#connect')).toBe(true);
    expect(await page.isVisible('#list-view')).toBe(false);
    await connect();
    await page.reload();
    await page.waitForSelector('#list-view:not([hidden]) .admin-row');
    expect(await page.evaluate(() => localStorage.getItem('write.token'))).toBe('good-token');
  });

  it('shows a plain message for a rejected token, and stays on the connect form', async () => {
    tokenOk = false;
    await page.goto(site.url + '/admin/');
    await page.fill('#token', 'good-token');
    await page.click('#connect-btn');
    await expect.poll(() => dialogs.length).toBe(1);
    expect(dialogs[0]).toMatch(/token/i);
    expect(await page.isVisible('#connect')).toBe(true);
    expect(await page.evaluate(() => localStorage.getItem('write.token'))).toBeNull();
  });
});

describe('/admin: the list', () => {
  it('lists posts and research together, newest first, with draft or published', async () => {
    await connect();
    expect(await rowTitles()).toEqual(['Half done', 'Old post', 'UMOS']);
    const status = await page.$$eval('#items .admin-row .status', (els) => els.map((e) => e.textContent!.trim()));
    expect(status).toEqual(['Draft', 'Published', 'Published']);
  });

  it('filters by kind', async () => {
    await connect();
    await page.selectOption('#filter', 'research');
    expect(await rowTitles()).toEqual(['UMOS']);
    await page.selectOption('#filter', 'blog');
    expect(await rowTitles()).toEqual(['Half done', 'Old post']);
  });

  it('deletes after a confirmation, a draft without a site build', async () => {
    await connect();
    await page.click('.admin-row:has-text("Half done") .delete');
    await expect.poll(() => deletes.length).toBe(1);
    expect(dialogs[0]).toMatch(/Delete "Half done"/);
    expect(deletes[0]).toEqual({ path: 'src/content/blog/half-done.md', body: { message: 'Delete draft: Half done [skip ci]', sha: 's2', branch: 'main', author: WHO, committer: WHO } });
    await expect.poll(rowTitles).toEqual(['Old post', 'UMOS']);
  });
});

describe('/admin: editing', () => {
  it('opens a post, previews it, and goes back to the list', async () => {
    await connect();
    await page.click('.admin-row:has-text("Old post") .open');
    await expect.poll(() => page.inputValue('#f-title')).toBe('Old post');
    expect(await page.isVisible('#research-fields')).toBe(false);
    expect(await page.inputValue('#f-slug')).toBe('old-post');
    await page.click('#tab-preview');
    expect(await page.isVisible('#f-body')).toBe(false);
    expect(await page.innerHTML('#preview')).toContain('<strong>bold</strong>');
    await page.click('#back');
    expect(await page.isVisible('#list-view')).toBe(true);
  });

  it('opens a research entry with its own fields', async () => {
    await connect();
    await page.click('.admin-row:has-text("UMOS") .open');
    await expect.poll(() => page.inputValue('#f-title')).toBe('UMOS');
    expect(await page.isVisible('#research-fields')).toBe(true);
    expect(await page.isVisible('#blog-fields')).toBe(false);
    expect(await page.inputValue('#f-kind')).toBe('demo');
    expect(await page.inputValue('#f-venue')).toBe('Speech Prosody 2026');
    expect(await page.inputValue('#f-paper')).toBe('https://example.org/p');
  });

  it('saves a new post as a draft without a site build, at a file named from the title, as Articulatory', async () => {
    await connect();
    await page.click('#new-post');
    await page.fill('#f-title', 'Vowel space, part 1');
    expect(await page.inputValue('#f-slug')).toBe('vowel-space-part-1');
    await page.fill('#f-tags', 'Vowels, formants');
    await page.fill('#f-body', 'Hello **world**.');
    await page.click('#save-draft');
    await expect.poll(() => puts.length).toBe(1);
    expect(puts[0].path).toBe('src/content/blog/vowel-space-part-1.md');
    expect(puts[0].body.message).toBe('Draft: Vowel space, part 1 [skip ci]');
    expect(puts[0].body.sha).toBeUndefined();
    expect(puts[0].body.author).toEqual(WHO);
    const text = decodeBase64(puts[0].body.content);
    expect(text).toContain('draft: true');
    expect(text).toContain('tags: ["vowels","formants"]');
    await expect.poll(() => page.textContent('#status')).toMatch(/Draft saved/);
  });

  it('publishes after a confirmation, sending the sha it opened', async () => {
    await connect();
    await page.click('.admin-row:has-text("Old post") .open');
    await expect.poll(() => page.inputValue('#f-title')).toBe('Old post');
    await page.fill('#f-body', 'Changed.');
    await page.click('#publish');
    await expect.poll(() => puts.length).toBe(1);
    expect(dialogs[0]).toMatch(/Update the published/);
    expect(puts[0].body.sha).toBe('s1');
    expect(puts[0].body.message).toBe('Post: Old post');
  });

  it('a new research entry checks its links, then publishes into the research collection', async () => {
    await connect();
    await page.click('#new-research');
    await page.fill('#f-title', 'A new paper');
    await page.selectOption('#f-kind', 'paper');
    await page.fill('#f-venue', 'Interspeech 2027');
    await page.fill('#f-paper', 'example.org/paper');
    await page.click('#publish');
    await expect.poll(() => page.textContent('#status')).toMatch(/must start with http/);
    expect(puts).toHaveLength(0);
    await page.fill('#f-paper', 'https://example.org/paper');
    await page.click('#publish');
    await expect.poll(() => puts.length).toBe(1);
    expect(puts[0].path).toBe('src/content/research/a-new-paper.md');
    expect(puts[0].body.message).toBe('Research: A new paper');
    const text = decodeBase64(puts[0].body.content);
    expect(text).toContain('kind: paper');
    expect(text).toContain('venue: "Interspeech 2027"');
    expect(text).not.toContain('lang:');
  });

  it('deletes the open entry', async () => {
    await connect();
    await page.click('.admin-row:has-text("Old post") .open');
    await expect.poll(() => page.inputValue('#f-title')).toBe('Old post');
    await page.click('#delete');
    await expect.poll(() => deletes.length).toBe(1);
    expect(deletes[0].body.message).toBe('Delete: Old post');
    await expect.poll(() => page.isVisible('#list-view')).toBe(true);
    await expect.poll(rowTitles).toEqual(['Half done', 'UMOS']);
  });

  it('refuses to overwrite an existing file with a new post', async () => {
    await connect();
    await page.click('#new-post');
    await page.fill('#f-title', 'Old post');
    await page.click('#save-draft');
    await expect.poll(() => page.textContent('#status')).toMatch(/already exists/);
    expect(puts).toHaveLength(0);
  });

  it('does not save without a title', async () => {
    await connect();
    await page.click('#new-post');
    await page.click('#save-draft');
    await expect.poll(() => page.textContent('#status')).toMatch(/Add a title/);
    expect(puts).toHaveLength(0);
  });

  it('restores unsaved text after a reload', async () => {
    await connect();
    await page.click('#new-post');
    await page.fill('#f-title', 'Half written');
    await page.fill('#f-body', 'Not saved yet.');
    await page.reload();
    await page.waitForSelector('#edit-view:not([hidden])');
    await expect.poll(() => page.inputValue('#f-title')).toBe('Half written');
    expect(await page.inputValue('#f-body')).toBe('Not saved yet.');
  });
});

describe('/admin: images', () => {
  it('inserts an image: shrinks it to 1600 px wide JPEG, uploads it under the post, adds Markdown, and previews it', async () => {
    await connect();
    await page.click('#new-post');
    await page.fill('#f-title', 'Vowel space');
    await page.fill('#f-body', 'Before.');
    await page.setInputFiles('#image-file', await png(2400, 1200));
    await expect.poll(() => puts.length).toBe(1);
    expect(puts[0].path).toBe('public/images/posts/vowel-space/my-figure.jpg');
    expect(puts[0].body.message).toBe('Image: vowel-space/my-figure.jpg [skip ci]');
    expect(await jpegSize(puts[0].body.content)).toEqual([1600, 800]);
    expect(await page.inputValue('#f-body')).toContain('![My Figure](/images/posts/vowel-space/my-figure.jpg)');
    await page.click('#tab-preview');
    expect(await page.getAttribute('#preview img', 'src')).toMatch(/^blob:/);
  });

  it('uploads a 480 px thumbnail and fills in its path', async () => {
    await connect();
    await page.click('#new-post');
    await page.fill('#f-title', 'Vowel space');
    await page.setInputFiles('#thumb-file', await png(1200, 750));
    await expect.poll(() => puts.length).toBe(1);
    expect(puts[0].path).toBe('public/images/thumbs/vowel-space.jpg');
    expect(await jpegSize(puts[0].body.content)).toEqual([480, 300]);
    expect(await page.inputValue('#f-image')).toBe('/images/thumbs/vowel-space.jpg');
  });

  it('asks for a title before an image can be stored', async () => {
    await connect();
    await page.click('#new-post');
    await page.setInputFiles('#image-file', await png(100, 100));
    await expect.poll(() => page.textContent('#status')).toMatch(/title first/);
    expect(puts).toHaveLength(0);
  });
});
