// Content model for hank.holiday. Everything the site shows lives in the content/ folder:
//
//   content/site.yaml                        page order, home page link list, external links
//   content/pages/<page-key>.md              a page: front matter + the summary under the title
//   content/sections/<page-key>/NN-<key>.md  a section of that page, in file-name order
//   content/items/<slug>.md                  a work item, card or block of text (reusable)
//   content/media/                           images
//
// A page's URL is /<page-key>; a section's URL is /<section-key>, which opens its page there.
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse as yamlParse } from 'yaml';

const ITEM_FORMATS = ['text', 'card-icon', 'card-hero', 'image'] as const;

const pages = defineCollection({
  loader: glob({ base: './content/pages', pattern: '*.md' }),
  schema: z.object({
    title: z.string(),
    // Shown in the browser tab as "<documentTitle> - Hank Holiday"
    documentTitle: z.string().optional(),
    // How the items on this page are drawn
    itemFormat: z.enum(ITEM_FORMATS).default('text'),
    // scroll-nav: sections in one long page with a "Sections" menu. none: one plain list of items.
    sectionFormat: z.enum(['scroll-nav', 'dropdown', 'none']).default('scroll-nav'),
    // Pages exported from Contentful that the old site never linked to. Not built.
    archived: z.boolean().default(false),
    contentfulId: z.string().optional(),
  }),
});

const sections = defineCollection({
  loader: glob({ base: './content/sections', pattern: '*/*.md' }),
  schema: z.object({
    title: z.string(),
    // The section's URL key. Defaults to the file name without its number.
    key: z.string().optional(),
    items: z.array(reference('items')).default([]),
    contentfulId: z.string().optional(),
  }),
});

const items = defineCollection({
  loader: glob({ base: './content/items', pattern: '*.md' }),
  schema: ({ image }) => z.object({
    // What kind of item this was in Contentful. The page's itemFormat decides how it is drawn.
    type: z.enum(ITEM_FORMATS).default('text'),
    title: z.string().optional(),
    overline: z.string().optional(),
    subtitle: z.string().optional(),
    link: z.string().optional(),
    icon: image().optional(),
    image: image().optional(),
    images: z.array(z.object({
      src: image(),
      alt: z.string().optional(),
      description: z.string().optional(),
    })).default([]),
    contentfulId: z.string().optional(),
  }),
});

const site = defineCollection({
  loader: file('./content/site.yaml', {
    parser: (text) => [{ id: 'main', ...(yamlParse(text) as object) }],
  }),
  schema: z.object({
    siteName: z.string().optional(),
    mainPages: z.array(z.string()),
    hiddenPages: z.array(z.string()).default([]),
    homeLinks: z.array(z.object({ title: z.string(), to: z.string() })).default([]),
    externalLinks: z.array(z.object({
      title: z.string(),
      shortTitle: z.string().optional(),
      url: z.string(),
      icon: z.string().optional(),
    })).default([]),
  }),
});

export const collections = { pages, sections, items, site };
