import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    author: z.string(),
    affiliation: z.string(),
    orcid: z.string(),
    date: z.coerce.date(),
    version: z.string(),
    kind: z.string(),
    series: z.string(),
    doi: z.string(),
    conceptDoi: z.string(),
    licence: z.string(),
    subject: z.string(),
    finding: z.string(),
    pdfUrl: z.string().url(),
    reproUrl: z.string().url(),
    sourceUrl: z.string().url(),
    bibtex: z.string(),
  }),
});

// Future editorial models (§5.3, §10.3). Inactive: no entries ship in V2.
// Draft entries are excluded from production builds, sitemap and RSS by the
// loaders in the insights/guides pages (they render only status === 'published').
const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(), description: z.string(), author: z.string(),
    date: z.coerce.date(), updated: z.coerce.date().optional(),
    topic: z.string(), tags: z.array(z.string()).default([]),
    status: z.enum(['draft', 'published']).default('draft'),
    editorialStatus: z.enum(['idea', 'in-review', 'ready']).default('idea'),
  }),
});
const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: insights.schema,
});

export const collections = { notes, insights, guides };
