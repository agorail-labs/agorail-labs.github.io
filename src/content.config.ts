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
    conceptDoi: z.string().optional(),
    licence: z.string(),
    subject: z.string(),
    finding: z.string(),
    pdfUrl: z.string().url(),
    reproUrl: z.string().url(),
    sourceUrl: z.string().url(),
    bibtex: z.string(),
  }),
});

export const collections = { notes };
