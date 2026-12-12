// Reads both collections once (drafts left out) and turns them into list entries. Astro-only: not unit-tested;
// the logic it calls (toEntries, countTags) is, and the pages using it are checked by tests/regression.
import { getCollection } from 'astro:content';
import { toEntries, type Entry } from './entries';

export async function allEntries(only?: 'blog' | 'research'): Promise<Entry[]> {
  const posts = only === 'research' ? [] : await getCollection('blog', ({ data }) => !data.draft);
  const research = only === 'blog' ? [] : await getCollection('research', ({ data }) => !data.draft);
  return toEntries(posts, research);
}
