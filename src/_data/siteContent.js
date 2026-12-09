// Everything the templates know about the site, read from content/. This is the new version of the
// old hh-content.js: it builds the main nav items, decorates hidden pages and works out the paths.

import { join } from 'node:path';
import Image from '@11ty/eleventy-img';
import markdownIt from 'markdown-it';

import {
  readSchemas, readEntries, checkEntries, resolveEntry,
} from '../lib/content-store.js';

const CONTENT_DIR = 'content';
const SITE_KEY = 'main';
const SITE_URL = 'https://hank.holiday';

// This constant is used to build the mainNavItems list. Each of these items will appear in the
// list regardless of the content. The main pages will be associated with the last values of it.
const mainPageStyles = [
  { color: 'red', shape: 'circle', height: 8.25, width: 8.25, offset: 0.45 },
  { color: 'orange', shape: 'triangle', height: 17.75, width: 17.75, offset: 0 },
  { color: 'yellow', shape: 'rectangle', height: 5.8, width: 5.8, offset: 2.3 },
  { color: 'green', shape: 'circle', height: 9.4, width: 9.4, offset: 1.2 },
  { color: 'blue', shape: 'triangle', height: 8, width: 8, offset: 5.4 },
  { color: 'indigo', shape: 'rectangle', height: 3.7, width: 6.4, offset: 2.3 },
];

// These are used to add colors / styles to hidden pages
const pageShapes = ['circle', 'triangle', 'rectangle'];
const pageColors = ['blue', 'green', 'indigo', 'orange', 'purple', 'red', 'yellow'];

/*=== MARKDOWN ===*/

const md = markdownIt({ html: true, linkify: false, typographer: false });

// Links that leave the site open in a new tab, as they did on the old site.
const defaultLinkOpen = md.renderer.rules.link_open
  || ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options));
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = tokens[idx].attrGet('href') || '';
  if (!href.startsWith('/') && !href.startsWith('#')) {
    tokens[idx].attrSet('target', '_blank');
    tokens[idx].attrSet('rel', 'noopener');
  }
  return defaultLinkOpen(tokens, idx, options, env, self);
};

/*=== IMAGES ===*/

// Sizes match the ones the old site asked Contentful for (?w=300 and ?w=700), plus a large one.
const IMAGE_WIDTHS = { small: 300, medium: 700, large: 1600 };

async function processImage(file) {
  const src = join(CONTENT_DIR, 'media', file.replace(/^\.\.\/media\//, ''));
  const isSvg = src.endsWith('.svg');

  const metadata = await Image(src, {
    widths: Object.values(IMAGE_WIDTHS),
    formats: [isSvg ? 'svg' : 'webp'],
    svgShortCircuit: true,
    outputDir: '_site/img/',
    urlPath: '/img/',
    sharpOptions: { animated: true },
  });

  const versions = metadata[isSvg ? 'svg' : 'webp'];
  const pick = width => (versions.find(v => v.width >= width) || versions[versions.length - 1]);
  const largest = versions[versions.length - 1];

  return {
    small: pick(IMAGE_WIDTHS.small).url,
    medium: pick(IMAGE_WIDTHS.medium).url,
    large: largest.url,
    width: largest.width,
    height: largest.height,
  };
}

/*=== HELPERS ===*/

// This builds the mainNavItems list by padding the list of main pages and decorating it with
// the mainPageStyles.
function buildMainNavItems(mainPages) {
  return [
    ...Array(Math.max(0, mainPageStyles.length - mainPages.length)).fill({}),
    ...mainPages,
  ].map((page, index) => ({
    ...page,
    ...mainPageStyles[index % mainPageStyles.length],
  }));
}

// The shape and color of the hidden pages is based on the first two characters of the key
function decorateHiddenPages(hiddenPages) {
  return hiddenPages.map(p => ({
    ...p,
    shape: pageShapes[p.key.charCodeAt(0) % pageShapes.length],
    color: pageColors[(p.key.charCodeAt(1) + 1) % pageColors.length],
  }));
}

const plainText = htmlString => htmlString
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&#39;|&apos;/g, '\'')
  .replace(/&quot;/g, '"')
  .replace(/\s+/g, ' ')
  .trim();

function summarize(htmlString, length = 160) {
  const text = plainText(htmlString);
  if (text.length <= length) return text;
  return `${text.slice(0, length - 1).replace(/\s+\S*$/, '')}…`;
}

/*=== BUILD ===*/

export default async function() {
  const schemas = readSchemas(CONTENT_DIR);
  const entries = readEntries(CONTENT_DIR, schemas);
  checkEntries(entries, schemas);

  const site = resolveEntry(`site/${SITE_KEY}`, entries, schemas);

  // Images: every asset gets resized copies, and markdown that points at content/media is
  // pointed at the large copy.
  const imagesByFile = new Map();
  for (const entry of entries.values()) {
    if (entry.type !== 'asset') continue;
    imagesByFile.set(entry.fields.file, await processImage(entry.fields.file));
  }

  const renderMarkdown = (text) => {
    if (!text) return '';
    const withImages = text.replace(/\.\.\/media\/[^)\s"]+/g, (file) => {
      const image = imagesByFile.get(file);
      return image ? image.large : file;
    });
    return md.render(withImages).trim();
  };

  // Walk the resolved tree once, adding rendered html and image urls in place.
  const decorated = new Set();
  const decorate = (node) => {
    if (!node || typeof node !== 'object' || decorated.has(node)) return node;
    decorated.add(node);

    if (node._type === 'asset') {
      Object.assign(node, imagesByFile.get(node.file));
      return node;
    }

    for (const field of schemas[node._type].fields) {
      const value = node[field.id];
      if (field.markdownBody) node[`${field.id}Html`] = renderMarkdown(value);
      if (Array.isArray(value)) value.forEach(decorate);
      else if (value && typeof value === 'object') decorate(value);
    }
    return node;
  };
  decorate(site);

  // Sections without a key are reached through their page, as before.
  const decoratePage = (page) => {
    const sections = (page.sections || [])
      .map(section => ({ ...section, key: section.key || page.key }));

    return {
      ...page,
      sections,
      // The page view draws its section nav from this, so it gets the keys and titles only
      sectionsJson: JSON.stringify(sections.map(({ key, title }) => ({ key, title }))),
      description: summarize(page.summaryHtml || ''),
    };
  };

  const mainNavItems = buildMainNavItems((site.mainPages || []).map(decoratePage));
  const mainPages = mainNavItems.filter(p => !!p.key);
  const hiddenPages = decorateHiddenPages((site.hiddenPages || []).map(decoratePage));
  const allPages = [...mainPages, ...hiddenPages];

  /*
    SITE CONTENT PATHS

    A page path maps to itself, a section path maps to the parent page:
      { 'example-page-key': 'example-page-key', 'example-section-key': 'parent-page-key' }
  */
  const paths = {};
  for (const page of allPages) {
    for (const section of page.sections) {
      if (section.key !== page.key) {
        if (paths[section.key]) throw new Error(`Two sections share the key "${section.key}"`);
        paths[section.key] = page.key;
      }
    }
  }
  for (const page of allPages) {
    if (paths[page.key] && paths[page.key] !== page.key) {
      throw new Error(`The page key "${page.key}" is also a section key`);
    }
    paths[page.key] = page.key;
  }

  const internalLinks = (site.internalLinks || []).map(link => ({
    title: link.title,
    href: `/${link.link.key}`,
  }));

  const externalLinks = (site.externalLinks || []).map(link => ({
    title: link.title,
    narrowTitle: link.narrowTitle,
    url: link.url,
    icon: link.icon,
  }));

  // A small copy of the nav for components that draw it: they get it as an attribute.
  const navJson = JSON.stringify({
    mainPages: mainPages.map(({ key, title, color, shape, offset }) => ({
      key, title, color, shape, offset,
    })),
    mainNavItems: mainNavItems.map(({ key, title, color, shape, width, height, offset }) => ({
      key, title, color, shape, width, height, offset,
    })),
    externalLinks,
  });

  return {
    url: SITE_URL,
    siteName: site.siteName,
    mainNavItems,
    mainPages,
    hiddenPages,
    allPages,
    paths,
    internalLinks,
    externalLinks,
    navJson,
  };
}
