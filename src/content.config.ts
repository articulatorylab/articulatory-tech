// Content kept as Markdown files.
//   src/content/blog/*.md       posts.      Front matter: title, date, lang (en | ko), summary, draft
//   src/content/research/*.md   papers, talks, demos, posters. Front matter: title, date, kind, venue, summary,
//                               url (a page of its own on this site or elsewhere; without it the Markdown body
//                               becomes the page at /research/<file name>/), paper, pdf, draft
// Both take `tags` (a list, e.g. [vowels, apps]; see src/lib/tags.ts) and `image`: the thumbnail in the lists (a path under public/, e.g. /images/thumbs/<slug>.jpg, about 480 px wide).
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    lang: z.enum(['en', 'ko']).default('en'),
    summary: z.string().optional(),
    image: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const research = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    kind: z.enum(['paper', 'talk', 'demo', 'poster', 'project']).default('paper'),
    venue: z.string().optional(),
    summary: z.string().optional(),
    url: z.string().optional(),
    paper: z.string().url().optional(),
    pdf: z.string().url().optional(),
    image: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, research };
