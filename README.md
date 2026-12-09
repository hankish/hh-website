# Hank Holiday's website

The site at [hank.holiday](https://hank.holiday), built with [Astro](https://astro.build) as a
static site. All content lives in this repo as plain files, so editing a page is editing a file.

## Editing content

Everything the site shows is in `content/`:

| What | Where | Notes |
| --- | --- | --- |
| Page order, home page roles, external links | `content/site.yaml` | `mainPages` are the colored tabs; `hiddenPages` have URLs but no tab |
| A page | `content/pages/<key>.md` | The URL is `/<key>`. Front matter sets the title and layout; the text below is the intro |
| A section of a page | `content/sections/<page-key>/NN-<key>.md` | Shown in file-name order. `/<key>` opens the page at that section. `items` lists what it shows |
| A work item, card or text block | `content/items/<slug>.md` | Front matter holds title, link, icon and images; the text below is the body |
| Images | `content/media/` | Refer to them with relative paths such as `../media/photo.jpg` |

Page layouts (`itemFormat` in a page's front matter): `text`, `card-icon`, `card-hero`
(cards with a logo and a hero image) and `image` (photo tiles that open a viewer).
`sectionFormat` is `scroll-nav` (sections with a menu that follows your scrolling) or `none`.

Text is Markdown. Anything that doesn't match the content model fails the build with a message
saying which file is wrong, so a broken edit never reaches the live site.

## Commands

- `npm install` once, then `npm run dev` for a local preview at http://localhost:4321 that
  reloads as you edit
- `npm run build` builds the site into `dist/`, and `npm run preview` serves that build

## How it's put together

- `src/content.config.ts` defines the content model
- `src/lib/site.ts` works out page colors, shapes and which URL opens which page
- `src/components/` holds the page shell, content items, doodles and the image viewer
- `src/styles/` holds the styles, carried over from the original Lit version of the site

Netlify builds the site from `netlify.toml` on every push.

## History

The first version (2020) was a Lit single-page app that read its content from Contentful.
`scripts/export-contentful.mjs` copied that content into `content/` in December 2026; a raw copy
of the Contentful data is kept in `content/archive/contentful-export.json`.
