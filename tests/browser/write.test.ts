// The /write page in a real browser (headless Chromium), with the GitHub API faked.
import { describe, it, expect, inject, beforeAll, afterAll, beforeEach } from 'vitest';
import { chromium, type Browser, type Page, type Route } from 'playwright';
import { serve } from '../setup/serve';
import { encodeBase64, decodeBase64 } from '../../src/lib/github';

const API = 'https://api.github.com/repos/articulatorylab/articulatory-tech/contents/';
const published = '---\ntitle: "Old post"\ndate: 2026-12-01\nlang: en\ntags: ["vowels"]\ndraft: false\n---\n\n## Hello\n\nSome **bold** text.\n';

let browser: Browser, site: { url: string; close: () => Promise<void> };
let page: Page;
let puts: Array<{ path: string; body: { message: string; content: string; sha?: string } }>;
let files: Record<string, { text: string; sha: string }>;
let tokenOk: boolean;
let dialogs: string[];

beforeAll(async () => {
  site = await serve(inject('outDir'));
  browser = await chromium.launch();
});
afterAll(async () => { await browser?.close(); await site?.close(); });

beforeEach(async () => {
  puts = []; dialogs = []; tokenOk = true;
  files = { 'src/content/blog/old-post.md': { text: published, sha: 's1' } };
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
      files[path] = { text: decodeBase64(body.content), sha: 's' + (puts.length + 1) };
      return json(200, { content: { sha: files[path].sha } });
    }
    if (path === 'src/content/blog') {
      return json(200, Object.keys(files).map((p) => ({ type: 'file', name: p.split('/').pop(), path: p, sha: files[p].sha })));
    }
    const f = files[path];
    return f ? json(200, { content: encodeBase64(f.text), sha: f.sha }) : json(404, { message: 'Not Found' });
  });
});

async function connect() {
  await page.goto(site.url + '/write/');
  await page.fill('#token', 'good-token');
  await page.click('#connect-btn');
  await page.waitForSelector('#editor:not([hidden])');
}

describe('/write', () => {
  it('asks for a token first, and keeps it after connecting', async () => {
    await page.goto(site.url + '/write/');
    expect(await page.isVisible('#connect')).toBe(true);
    expect(await page.isVisible('#editor')).toBe(false);
    await connect();
    await page.reload();
    await page.waitForSelector('#editor:not([hidden])');
    expect(await page.evaluate(() => localStorage.getItem('write.token'))).toBe('good-token');
  });

  it('shows a plain message for a rejected token, and stays on the connect form', async () => {
    tokenOk = false;
    await page.goto(site.url + '/write/');
    await page.fill('#token', 'good-token');
    await page.click('#connect-btn');
    await page.waitForFunction(() => !document.getElementById('connect')!.hidden);
    await expect.poll(() => dialogs.length).toBe(1);
    expect(dialogs[0]).toMatch(/token/i);
    expect(await page.evaluate(() => localStorage.getItem('write.token'))).toBeNull();
  });

  it('opens a post into the form, and previews it', async () => {
    await connect();
    await page.selectOption('#post-select', 'src/content/blog/old-post.md');
    await expect.poll(() => page.inputValue('#f-title')).toBe('Old post');
    expect(await page.inputValue('#f-tags')).toBe('vowels');
    expect(await page.inputValue('#f-slug')).toBe('old-post');
    expect(await page.getAttribute('#f-slug', 'readonly')).not.toBeNull();
    await page.click('#tab-preview');
    expect(await page.isVisible('#f-body')).toBe(false);
    expect(await page.innerHTML('#preview')).toContain('<strong>bold</strong>');
    expect(await page.innerHTML('#preview')).toContain('#vowels');
    await page.click('#tab-write');
    expect(await page.isVisible('#f-body')).toBe(true);
  });

  it('saves a new post as a draft without a site build, at a file named from the title', async () => {
    await connect();
    await page.fill('#f-title', 'Vowel space, part 1');
    expect(await page.inputValue('#f-slug')).toBe('vowel-space-part-1');
    await page.fill('#f-tags', 'Vowels, formants');
    await page.fill('#f-body', 'Hello **world**.');
    await page.click('#save-draft');
    await expect.poll(() => puts.length).toBe(1);
    expect(puts[0].path).toBe('src/content/blog/vowel-space-part-1.md');
    expect(puts[0].body.message).toBe('Draft: Vowel space, part 1 [skip ci]');
    expect(puts[0].body.sha).toBeUndefined();
    expect((puts[0].body as Record<string, unknown>).author).toEqual({ name: 'Articulatory', email: 'jkang@articulatory.tech' });
    const text = decodeBase64(puts[0].body.content);
    expect(text).toContain('draft: true');
    expect(text).toContain('tags: ["vowels","formants"]');
    expect(text).toContain('Hello **world**.');
    await expect.poll(() => page.textContent('#status')).toMatch(/Draft saved/);
  });

  it('publishes after a confirmation, sending the sha it opened', async () => {
    await connect();
    await page.selectOption('#post-select', 'src/content/blog/old-post.md');
    await expect.poll(() => page.inputValue('#f-title')).toBe('Old post');
    await page.fill('#f-body', 'Changed.');
    await page.click('#publish');
    await expect.poll(() => puts.length).toBe(1);
    expect(dialogs[0]).toMatch(/Update the published post/);
    expect(puts[0].body.sha).toBe('s1');
    expect(puts[0].body.message).toBe('Post: Old post');
    expect(decodeBase64(puts[0].body.content)).toContain('draft: false');
  });

  it('refuses to overwrite an existing file with a new post', async () => {
    await connect();
    await page.fill('#f-title', 'Old post');
    await page.click('#save-draft');
    await expect.poll(() => page.textContent('#status')).toMatch(/already exists/);
    expect(puts).toHaveLength(0);
  });

  it('does not save without a title', async () => {
    await connect();
    await page.click('#save-draft');
    await expect.poll(() => page.textContent('#status')).toMatch(/Add a title/);
    expect(puts).toHaveLength(0);
  });

  it('restores unsaved text after a reload', async () => {
    await connect();
    await page.fill('#f-title', 'Half written');
    await page.fill('#f-body', 'Not saved yet.');
    await page.reload();
    await page.waitForSelector('#editor:not([hidden])');
    await expect.poll(() => page.inputValue('#f-title')).toBe('Half written');
    expect(await page.inputValue('#f-body')).toBe('Not saved yet.');
  });
});
