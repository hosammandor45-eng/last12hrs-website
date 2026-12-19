import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    category: z.enum(['politics', 'egypt', 'middle-east', 'world', 'economy', 'sports', 'tech', 'entertainment']),
    location: z.string(),
    image: z.string(),
    imageAlt: z.string().optional().default(''),
    imageCaption: z.string().optional().default(''),
    author: z.string().optional().default(''),
    tags: z.array(z.string()).optional().default([]),
    slug: z.string().optional().default(''),
    sourceName: z.string(),
    sourceUrl: z.string().url(),
    score: z.string().optional().default(''),
    featured: z.boolean().optional().default(false),
    breaking: z.boolean().optional().default(false),
    draft: z.boolean().optional().default(false),
    demo: z.boolean().optional().default(false),
    sportsScope: z.enum(['egypt', 'global', 'europe', '']).optional().default(''),
    league: z.string().optional().default(''),
    publishedAt: z.coerce.date(),
  }),
});

export const collections = { news };
