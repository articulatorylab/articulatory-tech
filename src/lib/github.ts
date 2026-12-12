// A small client for the GitHub contents API, used by the /write page to read and save posts.
// The token is a fine-grained personal access token (Contents: read and write, this repository only),
// kept in the writer's browser. Nothing here runs on the public pages.

export function encodeBase64(content: string | Uint8Array): string {
  const bytes = typeof content === 'string' ? new TextEncoder().encode(content) : content;
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function decodeBase64(b64: string): string {
  const bin = atob(b64.replace(/\s+/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export interface RepoOptions {
  owner: string;
  repo: string;
  branch: string;
  token: string;
  author?: { name: string; email: string }; // commit as this name instead of the token owner's account
  fetch?: (url: string, init?: RequestInit) => Promise<Response>;
}

export interface RepoFile { name: string; path: string; sha: string }

export function createRepoClient(o: RepoOptions) {
  const f = o.fetch ?? ((url: string, init?: RequestInit) => fetch(url, init));
  const base = `https://api.github.com/repos/${o.owner}/${o.repo}/contents/`;
  const headers = { Authorization: `Bearer ${o.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };

  async function call(path: string, init?: RequestInit, allow404 = false) {
    const res = await f(base + path, { ...init, headers: { ...headers, ...(init?.body ? { 'Content-Type': 'application/json' } : {}) } });
    if (res.status === 404 && allow404) return null;
    if (res.status === 401 || res.status === 403) throw new Error('GitHub did not accept the token. Check that it is valid and can write to this repository.');
    if (res.status === 409 || res.status === 422) throw new Error('The file was changed elsewhere since you opened it. Reload it and try again.');
    if (!res.ok) throw new Error(`GitHub answered ${res.status}.`);
    return res.json();
  }

  return {
    async list(dir: string): Promise<RepoFile[]> {
      const items = (await call(`${dir}?ref=${encodeURIComponent(o.branch)}`)) as Array<{ type: string; name: string; path: string; sha: string }>;
      return items.filter((i) => i.type === 'file' && i.name.endsWith('.md')).map(({ name, path, sha }) => ({ name, path, sha }));
    },
    async read(path: string): Promise<{ text: string; sha: string } | null> {
      const r = await call(`${path}?ref=${encodeURIComponent(o.branch)}`, undefined, true);
      return r ? { text: decodeBase64(r.content), sha: r.sha } : null;
    },
    // text, or bytes for an image
    async write(path: string, content: string | Uint8Array, message: string, sha?: string): Promise<string> {
      const body: Record<string, unknown> = { message, content: encodeBase64(content), branch: o.branch };
      if (sha) body.sha = sha;
      if (o.author) { body.author = o.author; body.committer = o.author; }
      const r = await call(path, { method: 'PUT', body: JSON.stringify(body) });
      return r.content.sha;
    },
    async remove(path: string, message: string, sha: string): Promise<void> {
      const body: Record<string, unknown> = { message, sha, branch: o.branch };
      if (o.author) { body.author = o.author; body.committer = o.author; }
      await call(path, { method: 'DELETE', body: JSON.stringify(body) });
    },
  };
}
