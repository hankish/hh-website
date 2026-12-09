# Hank Holiday Personal Website #

This repo contains my personal website, [hank.holiday](https://hank.holiday).

Here's a few details about the implementation:
- It's built with [Eleventy](https://www.11ty.dev/) into plain HTML files, one per page.
- The interface is [Lit](https://lit.dev/) web components. They are rendered on the server (into declarative shadow DOM) by [@lit-labs/eleventy-plugin-lit](https://www.npmjs.com/package/@lit-labs/eleventy-plugin-lit), then hydrated in the browser so they become interactive.
- The site's text lives in light DOM, so every page reads fine with no JavaScript, and search engines and link previews see all of it. The components draw the layout, the shapes, the doodles and the navigation around it.
- The content is markdown files in [content/](content/). They keep the data model the site had in [Contentful](https://www.contentful.com/): the same content types, the same fields, and the same split between the data and how it's shown.
- It's hosted on [Netlify](https://www.netlify.com/).

## Scripts

- `npm run dev` builds the site and serves it at http://localhost:8080, rebuilding on changes
- `npm run build` builds the site into the `_site` directory
- `npm run lint` runs the linter

## Editing content

Every content type has its own folder under `content/`, named by its Contentful id, and every entry is one markdown file in it. The schema for each type is in [content/schemas/](content/schemas/), and the build checks every file against it, so a typo in a field name or a broken link stops the build with a message that says where.

- **Fields** go in the front matter.
- **Rich text** (a page's summary, a section's summary, an item's body) is the markdown below the front matter.
- **Links to other entries** are written as `<type>/<file name>`, like `page/about` or `asset/knova-logo`.
- **Images** go in `content/media/`, with an `asset` entry that points at them (`file: ../media/knova-logo.png`). The build makes small, medium and large copies. Markdown can show one directly with `![alt text](../media/knova-logo.png)`.

| Folder | What it is |
| --- | --- |
| `site/` | The home page: which pages are in the main nav, the hidden pages, the internal links and the external links |
| `page/` | A page: its title, summary, item format (`text`, `card-icon`, `card-hero`, `image`), section format (`scroll-nav` or `none`) and sections |
| `pageSection/` | A section of a page, with its items. Its `key` is also its address: `/startups` opens its page and scrolls to it |
| `itemText/`, `itemCardIcon/`, `itemCardHero/`, `itemImage/` | The four kinds of item a section can hold |
| `internalLinks/`, `externalLinks/` | The links on the home page and in the sidebar |
| `asset/` | An image, with its title and description |

To add a page: write `content/page/<key>.md`, write its sections in `content/pageSection/`, and list it under `mainPages` or `hiddenPages` in `content/site/main.md`.

## Project structure

- `src/components/` holds the Lit components, one folder each, with their styles beside them
- `src/styles/` holds the shared colors, backgrounds and the document styles for the light DOM text
- `src/_data/siteContent.js` reads and checks `content/`, resizes the images and builds the nav (the old `hh-content` component's job)
- `src/*.njk` are the page templates: home, one page per content page, the 404 page, the sitemap, robots.txt and the `_redirects` file for section addresses
- `src/hh-main.js` is the browser bundle that hydrates the components

## Contentful

The content was exported from Contentful once, in December 2026. The raw export is kept in `content/archive/contentful-export.json`. To pull it again, run `node scripts/export-contentful.mjs` and then `npm run content:convert`, which overwrites the files in `content/`.
