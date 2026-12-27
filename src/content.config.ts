import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    summary: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    coverCaption: z.string().optional(),
    readingTimeMinutes: z.number().int().positive().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    lang: z.enum(['en', 'ko']).default('en'),
  }),
});

const archive = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/archive' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().optional(),
    date: z.coerce.date(),
    category: z.enum([
      'econometrics',
      'r-programming',
      'data-structures-algorithms',
      'ml-ds',
      'data-engineering',
      'data-society',
      'others',
    ]),
    legacySlug: z.string(),
    attachmentDir: z.string().optional(),
    sourceCourse: z.string().optional(),
    sources: z
      .array(
        z.object({
          course: z.string(),
          term: z.string().optional(),
          chapters: z.array(z.string()).default([]),
        }),
      )
      .default([]),
    lang: z.enum(['en', 'ko']).default('en'),
  }),
});

export const collections = { articles, archive };
