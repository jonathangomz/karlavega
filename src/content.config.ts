import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * The site is bilingual: English is the default and every entry is written in
 * English. Add an optional `es:` block to translate an entry — any field left
 * out of it falls back to the English one.
 *
 * Files whose name starts with `_` are ignored, so `_example.md` in each
 * content folder is a template to copy rather than a live entry.
 */
const worksTranslation = z
  .object({
    title: z.string().optional(),
    medium: z.string().optional(),
    size: z.string().optional(),
    summary: z.string().optional(),
  })
  .optional();

export const CV_CATEGORY_ORDER = [
  'solo',
  'group',
  'recognition',
  'residencies',
  'education',
  'experience',
] as const;

export type CvCategory = (typeof CV_CATEGORY_ORDER)[number];

/**
 * Works: one markdown file per artwork in `src/content/works/`.
 * The markdown body is optional and unused — all display data lives in the
 * frontmatter so a new work is just a new file.
 */
const works = defineCollection({
  loader: glob({ pattern: ['**/*.md', '!**/_*.md'], base: './src/content/works' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      medium: z.string(),
      year: z.number(),
      /** Physical dimensions, e.g. "120 x 90 cm". */
      size: z.string(),
      /** Optional longer text shown on the work detail page. */
      summary: z.string().optional(),
      /**
       * Image for the work. Leave it out and a placehold.co placeholder is
       * generated automatically (see src/lib/works.ts).
       * To use a real image: drop the file in `src/assets/works/` and set
       * `image: ../../assets/works/my-file.jpg`.
       */
      image: image().optional(),
      /** Aspect used by the auto-generated placeholder when `image` is omitted. */
      imageWidth: z.number().default(1200),
      imageHeight: z.number().default(1500),
      /** Sort key — newest first across the site. */
      date: z.coerce.date(),
      /** Hide a work without deleting the file. */
      draft: z.boolean().default(false),
      /** Spanish overrides. */
      es: worksTranslation,
    }),
});

const cvTranslation = z
  .object({
    title: z.string().optional(),
    venue: z.string().optional(),
    location: z.string().optional(),
    description: z.string().optional(),
  })
  .optional();

/**
 * CV: one markdown file per timeline entry in `src/content/cv/`.
 */
const cv = defineCollection({
  loader: glob({ pattern: ['**/*.md', '!**/_*.md'], base: './src/content/cv' }),
  schema: z.object({
    title: z.string(),
    year: z.string(),
    venue: z.string().optional(),
    location: z.string().optional(),
    /**
     * Groups the timeline in explicit curatorial order defined by
     * `CV_CATEGORY_ORDER` and translated in `src/i18n/ui.ts`.
     */
    category: z.enum(CV_CATEGORY_ORDER).default('solo'),
    description: z.string().optional(),
    date: z.coerce.date(),
    /** Hide a CV entry without deleting the file. */
    draft: z.boolean().default(false),
    /** Spanish overrides. */
    es: cvTranslation,
  }),
});

export const collections = { works, cv };
