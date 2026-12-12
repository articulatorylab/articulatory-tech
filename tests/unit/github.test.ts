import { describe, it, expect } from 'vitest';
import { createRepoClient, encodeBase64, decodeBase64 } from '../../src/lib/github';

type Call = { url: string; init?: RequestInit };
function fakeFetch(responses: Array<{ status: number; body: unknown }>) {
  const calls: Call[] = [];
  const fn = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    const r = responses.shift() ?? { status: 500, body: {} };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { 'content-type': 'application/json' } });
  };
  return { fn, calls };
}
const opts = { owner: 'articulatorylab', repo: 'articulatory-tech', branch: 'main', token: 'tok' };

describe('base64', () => {
  it('round-trips UTF-8 text, Korean included', () => {
    const s = '모음 공간 — vowel space ✓';
    expect(decodeBase64(encodeBase64(s))).toBe(s);
  });
  it('decodes GitHub content with line breaks', () => {
    const b = encodeBase64('hello world, a longer line of text');
    expect(decodeBase64(b.slice(0, 10) + '\n' + b.slice(10))).toBe('hello world, a longer line of text');
  });
});

describe('createRepoClient', () => {
  it('lists the Markdown files of a folder', async () => {
    const { fn, calls } = fakeFetch([{ status: 200, body: [
      { type: 'file', name: 'a.md', path: 'src/content/blog/a.md', sha: '1' },
      { type: 'file', name: 'notes.txt', path: 'src/content/blog/notes.txt', sha: '2' },
      { type: 'dir', name: 'img', path: 'src/content/blog/img', sha: '3' },
    ] }]);
    const files = await createRepoClient({ ...opts, fetch: fn }).list('src/content/blog');
    expect(files).toEqual([{ name: 'a.md', path: 'src/content/blog/a.md', sha: '1' }]);
    expect(calls[0].url).toBe('https://api.github.com/repos/articulatorylab/articulatory-tech/contents/src/content/blog?ref=main');
    expect((calls[0].init!.headers as Record<string, string>).Authorization).toBe('Bearer tok');
  });

  it('reads a file as text with its sha', async () => {
    const { fn } = fakeFetch([{ status: 200, body: { content: encodeBase64('# 안녕'), sha: 'abc', encoding: 'base64' } }]);
    expect(await createRepoClient({ ...opts, fetch: fn }).read('src/content/blog/a.md')).toEqual({ text: '# 안녕', sha: 'abc' });
  });

  it('writes a file with a message, the branch and the old sha, and returns the new sha', async () => {
    const { fn, calls } = fakeFetch([{ status: 200, body: { content: { sha: 'new' } } }]);
    const sha = await createRepoClient({ ...opts, fetch: fn }).write('src/content/blog/a.md', '본문', 'Draft: a', 'old');
    expect(sha).toBe('new');
    expect(calls[0].init!.method).toBe('PUT');
    const body = JSON.parse(calls[0].init!.body as string);
    expect(body).toEqual({ message: 'Draft: a', content: encodeBase64('본문'), branch: 'main', sha: 'old' });
  });

  it('commits under the given name, not the token owner\'s account', async () => {
    const { fn, calls } = fakeFetch([{ status: 200, body: { content: { sha: 'n' } } }]);
    const who = { name: 'Articulatory', email: 'jkang@articulatory.tech' };
    await createRepoClient({ ...opts, fetch: fn, author: who }).write('a.md', 'x', 'm');
    const body = JSON.parse(calls[0].init!.body as string);
    expect(body.author).toEqual(who);
    expect(body.committer).toEqual(who);
  });

  it('creates a new file without a sha', async () => {
    const { fn, calls } = fakeFetch([{ status: 201, body: { content: { sha: 'n1' } } }]);
    await createRepoClient({ ...opts, fetch: fn }).write('src/content/blog/b.md', 'x', 'New: b');
    expect(JSON.parse(calls[0].init!.body as string).sha).toBeUndefined();
  });

  it('reports a rejected token and a conflicting edit in plain words', async () => {
    const c1 = createRepoClient({ ...opts, fetch: fakeFetch([{ status: 401, body: { message: 'Bad credentials' } }]).fn });
    await expect(c1.list('x')).rejects.toThrow(/token/i);
    const c2 = createRepoClient({ ...opts, fetch: fakeFetch([{ status: 409, body: { message: 'sha mismatch' } }]).fn });
    await expect(c2.write('x.md', 'y', 'm', 'old')).rejects.toThrow(/changed/i);
  });

  it('deletes a file with its sha, under the given name', async () => {
    const { fn, calls } = fakeFetch([{ status: 200, body: { commit: { sha: 'c' } } }]);
    const who = { name: 'Articulatory', email: 'jkang@articulatory.tech' };
    await createRepoClient({ ...opts, fetch: fn, author: who }).remove('src/content/blog/a.md', 'Delete: a', 's1');
    expect(calls[0].init!.method).toBe('DELETE');
    expect(calls[0].url).toBe('https://api.github.com/repos/articulatorylab/articulatory-tech/contents/src/content/blog/a.md');
    expect(JSON.parse(calls[0].init!.body as string)).toEqual({ message: 'Delete: a', sha: 's1', branch: 'main', author: who, committer: who });
  });

  it('writes binary files (images) byte for byte', async () => {
    const { fn, calls } = fakeFetch([{ status: 201, body: { content: { sha: 'img' } } }]);
    const bytes = new Uint8Array([0xff, 0xd8, 0x00, 0x80, 0xff]);
    await createRepoClient({ ...opts, fetch: fn }).write('public/images/x.jpg', bytes, 'Image');
    const sent = atob(JSON.parse(calls[0].init!.body as string).content);
    expect(Array.from(sent, (c) => c.charCodeAt(0))).toEqual([0xff, 0xd8, 0x00, 0x80, 0xff]);
  });

  it('returns null when a file does not exist', async () => {
    const c = createRepoClient({ ...opts, fetch: fakeFetch([{ status: 404, body: { message: 'Not Found' } }]).fn });
    expect(await c.read('nope.md')).toBeNull();
  });
});
