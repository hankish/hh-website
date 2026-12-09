// Reads content/ and works out everything the old Contentful loader (hh-content.js) worked out:
// which pages exist, their colors and shapes, and which URL keys open which page.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Shape = 'circle' | 'triangle' | 'rectangle';
export type Color = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'indigo' | 'purple';

// The home page list of shapes. With fewer main pages than styles, the first styles are
// drawn as shapes with no page (the old site padded the list the same way).
const mainPageStyles: { color: Color; shape: Shape; height: number; width: number; offset: number }[] = [
  { color: 'red', shape: 'circle', height: 8.25, width: 8.25, offset: 0.45 },
  { color: 'orange', shape: 'triangle', height: 17.75, width: 17.75, offset: 0 },
  { color: 'yellow', shape: 'rectangle', height: 5.8, width: 5.8, offset: 2.3 },
  { color: 'green', shape: 'circle', height: 9.4, width: 9.4, offset: 1.2 },
  { color: 'blue', shape: 'triangle', height: 8, width: 8, offset: 5.4 },
  { color: 'indigo', shape: 'rectangle', height: 3.7, width: 6.4, offset: 2.3 },
];

// Hidden pages get a shape and color from the first two letters of their key.
const pageShapes: Shape[] = ['circle', 'triangle', 'rectangle'];
const pageColors: Color[] = ['blue', 'green', 'indigo', 'orange', 'purple', 'red', 'yellow'];

export type NavItem = {
  key?: string;
  title?: string;
  color: Color;
  shape: Shape;
  width: number;
  height: number;
  offset: number;
};

export type SiteSection = CollectionEntry<'sections'> & { key: string; itemEntries: CollectionEntry<'items'>[] };
export type SitePage = CollectionEntry<'pages'> & {
  key: string;
  color: Color;
  shape: Shape;
  main: boolean;
  sections: SiteSection[];
};

const sectionKey = (s: CollectionEntry<'sections'>) =>
  s.data.key ?? s.id.split('/').pop()!.replace(/^\d+-/, '');

let cache: Promise<Awaited<ReturnType<typeof load>>> | undefined;
export const getSite = () => (cache ??= load());

async function load() {
  const site = (await getEntry('site', 'main'))!.data;
  const allPages = await getCollection('pages');
  const allSections = (await getCollection('sections')).sort((a, b) => a.id.localeCompare(b.id));
  const allItems = new Map((await getCollection('items')).map((i) => [i.id, i]));

  const pageByKey = new Map(allPages.map((p) => [p.id, p]));
  const missing = [...site.mainPages, ...site.hiddenPages].filter((k) => !pageByKey.has(k));
  if (missing.length) throw new Error(`content/site.yaml names pages with no file in content/pages: ${missing.join(', ')}`);

  const sectionsFor = (pageKey: string): SiteSection[] =>
    allSections
      .filter((s) => s.id.split('/')[0] === pageKey)
      .map((s) => ({
        ...s,
        key: sectionKey(s),
        itemEntries: s.data.items.map((ref) => {
          const item = allItems.get(ref.id);
          if (!item) throw new Error(`Section ${s.id} lists item "${ref.id}", which has no file in content/items`);
          return item;
        }),
      }));

  const pad = Math.max(0, mainPageStyles.length - site.mainPages.length);
  const navItems: NavItem[] = [...Array(pad).fill(undefined), ...site.mainPages].map((key, i) => ({
    ...mainPageStyles[i % mainPageStyles.length],
    ...(key ? { key, title: pageByKey.get(key)!.data.title } : {}),
  }));

  const pages: SitePage[] = [];
  for (const nav of navItems) {
    if (!nav.key) continue;
    pages.push({ ...pageByKey.get(nav.key)!, key: nav.key, color: nav.color, shape: nav.shape, main: true, sections: sectionsFor(nav.key) });
  }
  for (const key of site.hiddenPages) {
    pages.push({
      ...pageByKey.get(key)!,
      key,
      shape: pageShapes[key.charCodeAt(0) % pageShapes.length],
      color: pageColors[(key.charCodeAt(1) + 1) % pageColors.length],
      main: false,
      sections: sectionsFor(key),
    });
  }

  // Every URL key: a page key opens its page; a section key opens its page scrolled to it.
  const paths = new Map<string, { page: SitePage; section?: SiteSection }>();
  for (const page of pages) {
    paths.set(page.key, { page });
    for (const section of page.sections) {
      if (paths.has(section.key)) throw new Error(`Two pages or sections share the URL key "${section.key}"`);
      paths.set(section.key, { page, section });
    }
  }

  return {
    site,
    navItems,
    mainPages: pages.filter((p) => p.main),
    pages,
    paths,
  };
}

export const documentTitle = (pageTitle?: string) =>
  pageTitle ? `${pageTitle} - Hank Holiday` : 'Website of Hank Holiday';
