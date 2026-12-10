import {defineCollection} from 'astro:content';
import {z} from 'astro/zod';
import {glob} from 'astro/loaders';

const editorialSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  image: z.string(),
  imageAlt: z.string().default(''),
  date: z.coerce.date().optional(),
  year: z.number().int().optional(),
  order: z.number().default(0),
  category: z.string(),
  author: z.string().optional(),
  sourceUrl: z.url().optional(),
  pdfUrl: z.string().optional(),
  pages: z.number().int().positive().optional(),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  legacyPage: z.number().int().optional(),
});

export const collections = {
  articulos: defineCollection({loader: glob({pattern:'**/*.md', base:'./src/content/articulos'}), schema: editorialSchema}),
  publicaciones: defineCollection({loader: glob({pattern:'**/*.md', base:'./src/content/publicaciones'}), schema: editorialSchema}),
  resenas: defineCollection({loader: glob({pattern:'**/*.md', base:'./src/content/resenas'}), schema: editorialSchema}),
  peliculas: defineCollection({loader: glob({pattern:'**/*.md', base:'./src/content/peliculas'}), schema: editorialSchema}),
};
