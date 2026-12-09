#!/usr/bin/env node
// One-time export of the hank.holiday Contentful space into markdown files in this repo.
//
// It only READS from Contentful, with the public read-only delivery token the old site shipped
// in src/environment.js. Nothing in Contentful is changed.
//
// Output:
//   content/site.yaml                         home page lists, page order, external links
//   content/pages/<page-key>.md               one file per page (front matter + summary)
//   content/sections/<page-key>/NN-<key>.md   one file per section (front matter + summary)
//   content/items/<slug>.md                   one file per work item / card / text block
//   content/media/<file>                      every image, downloaded from Contentful
//   content/archive/contentful-export.json    raw backup of everything Contentful returned
//   scripts/export-report.md                  what was exported, and anything odd
//
// Usage: node scripts/export-contentful.mjs   (Node 18+, no dependencies)
//
// The site no longer reads these first-pass files. Run `npm run content:convert` straight after:
// it reshapes the archive into the Contentful data model under content/<type>/ and removes them.
// Content is now edited in those files, so this is only needed to pull from Contentful again.

/* eslint-disable no-new-wrappers -- a String object carries the context for rich text notes */

import { mkdir, writeFile, rm } from 'node:fs/promises';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SPACE = '9udzexokpg97';
const TOKEN = 'P2yqIzC2KC3UuwJgXXw_sybJgeWkmizOjam6NsAdxsM'; // public, read-only (see old src/environment.js)
const API = `https://cdn.contentful.com/spaces/${SPACE}/environments/master`;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'content');

const report = [];
const note = (line) => { report.push(line); console.log(line); };

// #=== FETCHING ===#

async function getJson(path, params = {}) {
  const url = new URL(`${API}/${path}`);
  url.searchParams.set('access_token', TOKEN);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status} ${await res.text()}`);
  return res.json();
}

async function getAll(path) {
  const items = [];
  let skip = 0;
  for (;;) {
    const page = await getJson(path, { limit: 1000, skip, include: 0 });
    items.push(...page.items);
    skip += page.items.length;
    if (!page.items.length || skip >= page.total) break;
  }
  return items;
}

// #=== HELPERS ===#

const slugify = (s) => String(s || '')
  .normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 80) || 'untitled';

function uniqueName(base, taken) {
  let name = base;
  let n = 2;
  while (taken.has(name)) name = `${base}-${n++}`;
  taken.add(name);
  return name;
}

const RESERVED = /^(yes|no|true|false|null|on|off|~)$/i;
function yamlString(s) {
  const str = String(s);
  if (str === '' || RESERVED.test(str) || /^[\s\-?:,[\]{}#&*!|>'"%@`]/.test(str)
    || /[:#]\s|:$|\s$|\n|^\d+(\.\d+)?$/.test(str)) {
    return JSON.stringify(str);
  }
  return str;
}

function yamlValue(value, indent) {
  const pad = '  '.repeat(indent);
  if (Array.isArray(value)) {
    if (!value.length) return ' []';
    return `\n${value.map((v) => {
      if (v && typeof v === 'object') {
        const body = yamlObject(v, indent + 1).replace(/^\s+/, '');
        return `${pad}- ${body}`;
      }
      return `${pad}- ${yamlString(v)}`;
    }).join('\n')}`;
  }
  if (value && typeof value === 'object') return `\n${yamlObject(value, indent + 1)}`;
  if (typeof value === 'number' || typeof value === 'boolean') return ` ${value}`;
  return ` ${yamlString(value)}`;
}

function yamlObject(obj, indent = 0) {
  const pad = '  '.repeat(indent);
  return Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${pad}${k}:${yamlValue(v, indent)}`)
    .join('\n');
}

const frontMatterFile = (data, body) => `---\n${yamlObject(data)}\n---\n${body ? `\n${body.trim()}\n` : ''}`;

// #=== MAIN ===#

const [contentTypes, entries, assets] = await Promise.all([
  getAll('content_types'),
  getAll('entries'),
  getAll('assets'),
]);
note(`Fetched ${contentTypes.length} content types, ${entries.length} entries, ${assets.length} assets.`);

await rm(join(CONTENT, 'pages'), { recursive: true, force: true });
await rm(join(CONTENT, 'sections'), { recursive: true, force: true });
await rm(join(CONTENT, 'items'), { recursive: true, force: true });
await rm(join(CONTENT, 'media'), { recursive: true, force: true });
for (const d of ['pages', 'sections', 'items', 'media', 'archive']) await mkdir(join(CONTENT, d), { recursive: true });

await writeFile(join(CONTENT, 'archive', 'contentful-export.json'),
  `${JSON.stringify({ exportedAt: new Date().toISOString(), space: SPACE, contentTypes, entries, assets }, null, 2)}\n`);

const entryById = new Map(entries.map((e) => [e.sys.id, e]));
const assetById = new Map(assets.map((a) => [a.sys.id, a]));
const typeOf = (e) => e.sys.contentType.sys.id;
const linkId = (l) => l && l.sys && l.sys.id;
const resolveEntry = (l) => entryById.get(linkId(l));

// --- media ---------------------------------------------------------------

const mediaNames = new Set();
const mediaPath = new Map(); // asset id -> file name in content/media
let mediaBytes = 0;

async function downloadAsset(id) {
  if (mediaPath.has(id)) return mediaPath.get(id);
  const asset = assetById.get(id);
  if (!asset || !asset.fields.file) {
    note(`- Missing or unpublished asset ${id}`);
    mediaPath.set(id, null);
    return null;
  }
  const { file, title } = asset.fields;
  const byType = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/gif': '.gif', 'image/webp': '.webp', 'image/svg+xml': '.svg', 'application/pdf': '.pdf' };
  let ext = (extname(file.fileName || '') || '').toLowerCase();
  if (!/^\.[a-z0-9]{2,5}$/.test(ext)) ext = byType[file.contentType] || '';
  const name = `${uniqueName(slugify(title || file.fileName), mediaNames)}${ext}`;
  const res = await fetch(`https:${file.url}`);
  if (!res.ok) throw new Error(`Download failed for asset ${id}: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  mediaBytes += buf.length;
  await writeFile(join(CONTENT, 'media', name), buf);
  mediaPath.set(id, name);
  return name;
}

const assetMeta = (id) => {
  const a = assetById.get(id);
  return a ? { title: a.fields.title || '', description: a.fields.description || '', contentType: a.fields.file?.contentType || '' } : {};
};

// --- rich text -> markdown ----------------------------------------------

// Paths for pages and sections, filled in before any rich text is converted.
const keyForEntry = new Map(); // entry id -> url key (page or section)

function escapeText(s) {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/([*`[\]])/g, '\\$1')
    .replace(/(^|\W)_|_(?=\W|$)/g, (m) => m.replace('_', '\\_'))
    .replace(/</g, '&lt;');
}

function wrapMarks(text, marks) {
  if (!text.trim()) return text;
  const lead = text.match(/^\s*/)[0];
  const trail = text.match(/\s*$/)[0];
  let core = text.trim();
  const types = (marks || []).map((m) => m.type);
  if (types.includes('code')) core = `\`${core.replace(/\\(.)/g, '$1')}\``;
  if (types.includes('italic')) core = `_${core}_`;
  if (types.includes('bold')) core = `**${core}**`;
  if (types.includes('underline')) core = `<u>${core}</u>`;
  if (types.includes('superscript')) core = `<sup>${core}</sup>`;
  if (types.includes('subscript')) core = `<sub>${core}</sub>`;
  return `${lead}${core}${trail}`;
}

async function inline(nodes = [], ctx) {
  let out = '';
  for (const n of nodes) out += await inlineNode(n, ctx);
  return out;
}

async function inlineNode(n, ctx) {
  switch (n.nodeType) {
    case 'text': {
      const parts = n.value.split('\n').map((p) => wrapMarks(escapeText(p), n.marks));
      return parts.join('\\\n');
    }
    case 'hyperlink':
      return `[${await inline(n.content, ctx)}](${n.data.uri})`;
    case 'entry-hyperlink': {
      const key = keyForEntry.get(linkId(n.data.target));
      if (!key) note(`- ${ctx}: link to entry ${linkId(n.data.target)} that has no page; kept as plain text`);
      return key ? `[${await inline(n.content, ctx)}](/${key})` : inline(n.content, ctx);
    }
    case 'asset-hyperlink': {
      const file = await downloadAsset(linkId(n.data.target));
      return file ? `[${await inline(n.content, ctx)}](${ctx.mediaPrefix}${file})` : inline(n.content, ctx);
    }
    case 'embedded-entry-inline':
      note(`- ${ctx}: inline embedded entry ${linkId(n.data.target)} dropped`);
      return '';
    default:
      note(`- ${ctx}: unknown inline node ${n.nodeType}`);
      return inline(n.content, ctx);
  }
}

const indentLines = (s, pad) => s.split('\n').map((l) => (l ? pad + l : l)).join('\n');

async function blocks(nodes = [], ctx) {
  const out = [];
  for (const n of nodes) {
    const md = await block(n, ctx);
    if (md && md.trim()) out.push(md);
  }
  return out.join('\n\n');
}

async function listItems(n, ctx, ordered) {
  const lines = [];
  let i = 1;
  for (const li of n.content) {
    const marker = ordered ? `${i++}. ` : '- ';
    const pad = ' '.repeat(marker.length);
    const parts = [];
    for (const child of li.content) {
      const md = await block(child, ctx);
      if (md && md.trim()) parts.push({ md, list: /list$/.test(child.nodeType) });
    }
    if (!parts.length) parts.push({ md: '', list: false });
    let text = `${marker}${indentLines(parts[0].md, pad).slice(pad.length)}`;
    for (const p of parts.slice(1)) text += `${p.list ? '\n' : '\n\n'}${indentLines(p.md, pad)}`;
    lines.push(text);
  }
  return lines.join('\n');
}

async function block(n, ctx) {
  switch (n.nodeType) {
    case 'document': return blocks(n.content, ctx);
    case 'paragraph': return (await inline(n.content, ctx)).replace(/^\s+|\s+$/g, '').replace(/^([#>+-])(\s)/, '\\$1$2').replace(/^(\d+)\.(\s)/, '$1\\.$2');
    case 'heading-1': case 'heading-2': case 'heading-3':
    case 'heading-4': case 'heading-5': case 'heading-6': {
      const level = Number(n.nodeType.slice(-1));
      return `${'#'.repeat(level)} ${(await inline(n.content, ctx)).trim()}`;
    }
    case 'unordered-list': return listItems(n, ctx, false);
    case 'ordered-list': return listItems(n, ctx, true);
    case 'blockquote': return (await blocks(n.content, ctx)).split('\n').map((l) => (l ? `> ${l}` : '>')).join('\n');
    case 'hr': return '---';
    case 'embedded-asset-block': {
      const id = linkId(n.data.target);
      const file = await downloadAsset(id);
      if (!file) return '';
      const meta = assetMeta(id);
      return meta.contentType.startsWith('image/')
        ? `![${escapeText(meta.title || '')}](${ctx.mediaPrefix}${file})`
        : `[${escapeText(meta.title || file)}](${ctx.mediaPrefix}${file})`;
    }
    case 'embedded-entry-block':
      note(`- ${ctx}: embedded entry ${linkId(n.data.target)} dropped`);
      return '';
    case 'table': {
      const rows = [];
      for (const row of n.content) {
        const cells = [];
        for (const cell of row.content) cells.push((await blocks(cell.content, ctx)).replace(/\n+/g, ' ').replace(/\|/g, '\\|'));
        rows.push(`| ${cells.join(' | ')} |`);
      }
      if (rows.length) rows.splice(1, 0, `|${rows[0].split(' | ').map(() => ' --- ').join('|')}|`);
      return rows.join('\n');
    }
    default:
      note(`- ${ctx}: unknown block node ${n.nodeType}`);
      return blocks(n.content || [], ctx);
  }
}

const richText = async (doc, ctx) => (doc ? (await block(doc, ctx)).trim() : '');

// --- site structure ------------------------------------------------------

const site = entries.find((e) => typeOf(e) === 'site' && e.fields.key === 'main');
if (!site) throw new Error('No site entry with key "main"');

const mainPages = (site.fields.mainPages || []).map(resolveEntry).filter(Boolean);
const hiddenPages = (site.fields.hiddenPages || []).map(resolveEntry).filter(Boolean);
const sitePages = [...mainPages, ...hiddenPages];
const orphanPages = entries.filter((e) => typeOf(e) === 'page' && !sitePages.includes(e));

for (const page of [...sitePages, ...orphanPages]) {
  keyForEntry.set(page.sys.id, page.fields.key);
  for (const s of (page.fields.sections || []).map(resolveEntry).filter(Boolean)) {
    keyForEntry.set(s.sys.id, s.fields.key || `${page.fields.key}-${slugify(s.fields.title)}`);
  }
}

// --- items ---------------------------------------------------------------

const ITEM_TYPES = { itemText: 'text', itemCardIcon: 'card-icon', itemCardHero: 'card-hero', itemImage: 'image' };
const itemNames = new Set();
const itemSlug = new Map(); // entry id -> slug
const itemUses = new Map(); // entry id -> number of sections using it

async function exportItem(entry) {
  if (itemSlug.has(entry.sys.id)) return itemSlug.get(entry.sys.id);
  const f = entry.fields;
  const slug = uniqueName(slugify(f.internalTitle || f.title || entry.sys.id), itemNames);
  itemSlug.set(entry.sys.id, slug);
  const ctx = Object.assign(new String(`item ${slug}`), { mediaPrefix: '../media/' });

  const data = {
    type: ITEM_TYPES[typeOf(entry)],
    title: f.title,
    overline: f.overline,
    subtitle: f.subtitle,
    link: f.link,
  };
  if (f.icon) { const file = await downloadAsset(linkId(f.icon)); if (file) data.icon = `../media/${file}`; }
  if (f.image) { const file = await downloadAsset(linkId(f.image)); if (file) data.image = `../media/${file}`; }
  if (f.images && f.images.length) {
    data.images = [];
    for (const l of f.images) {
      const file = await downloadAsset(linkId(l));
      if (!file) continue;
      const meta = assetMeta(linkId(l));
      data.images.push({ src: `../media/${file}`, alt: meta.title || undefined, description: meta.description || undefined });
    }
  }
  data.contentfulId = entry.sys.id;
  const body = await richText(f.body, ctx);
  await writeFile(join(CONTENT, 'items', `${slug}.md`), frontMatterFile(data, body));
  return slug;
}

// --- pages & sections ----------------------------------------------------

const sectionPages = new Map(); // section id -> page key (to spot sections shared by pages)

async function exportPage(page, archived) {
  const f = page.fields;
  const pageCtx = Object.assign(new String(`page ${f.key}`), { mediaPrefix: '../media/' });
  const dataPage = {
    title: f.title,
    documentTitle: f.documentTitle,
    itemFormat: f.itemFormat,
    sectionFormat: f.sectionFormat,
    archived: archived || undefined,
    contentfulId: page.sys.id,
  };
  await writeFile(join(CONTENT, 'pages', `${f.key}.md`), frontMatterFile(dataPage, await richText(f.summary, pageCtx)));

  const sections = (f.sections || []).map(resolveEntry).filter(Boolean);
  await mkdir(join(CONTENT, 'sections', f.key), { recursive: true });
  let n = 1;
  for (const s of sections) {
    if (sectionPages.has(s.sys.id)) note(`- Section "${s.fields.title}" is used by both ${sectionPages.get(s.sys.id)} and ${f.key}; exported twice`);
    sectionPages.set(s.sys.id, f.key);
    const key = keyForEntry.get(s.sys.id);
    const items = [];
    for (const l of s.fields.items || []) {
      const item = resolveEntry(l);
      if (!item) { note(`- Section ${key}: item ${linkId(l)} missing or unpublished`); continue; }
      itemUses.set(item.sys.id, (itemUses.get(item.sys.id) || 0) + 1);
      items.push(await exportItem(item));
    }
    const ctx = Object.assign(new String(`section ${key}`), { mediaPrefix: '../../media/' });
    const data = { title: s.fields.title, key, items, contentfulId: s.sys.id };
    const file = `${String(n++).padStart(2, '0')}-${key}.md`;
    await writeFile(join(CONTENT, 'sections', f.key, file), frontMatterFile(data, await richText(s.fields.summary, ctx)));
  }
  note(`- Page ${f.key}: ${sections.length} sections${archived ? ' (not linked from the site; archived)' : ''}`);
}

note('\n## Pages');
for (const page of sitePages) await exportPage(page, false);
for (const page of orphanPages) await exportPage(page, true);

// Items not used by any section are still kept, so nothing is lost.
const unusedItems = entries.filter((e) => ITEM_TYPES[typeOf(e)] && !itemSlug.has(e.sys.id));
if (unusedItems.length) {
  note(`\n## Items not used by any section (${unusedItems.length}), kept in content/items`);
  for (const e of unusedItems) note(`- ${await exportItem(e)}`);
}

// --- site.yaml -----------------------------------------------------------

const siteData = {
  siteName: site.fields.siteName,
  mainPages: mainPages.map((p) => p.fields.key),
  hiddenPages: hiddenPages.map((p) => p.fields.key),
  homeLinks: (site.fields.internalLinks || []).map(resolveEntry).filter(Boolean).map((l) => ({
    title: l.fields.title,
    to: keyForEntry.get(linkId(l.fields.link)) || resolveEntry(l.fields.link)?.fields.key,
  })),
  externalLinks: (site.fields.externalLinks || []).map(resolveEntry).filter(Boolean).map((l) => ({
    title: l.fields.title,
    shortTitle: l.fields.narrowTitle,
    url: l.fields.url,
    icon: l.fields.icon,
  })),
};
await writeFile(join(CONTENT, 'site.yaml'),
  `# Site-wide content for hank.holiday. Pages live in content/pages, sections in content/sections,\n# work items and cards in content/items, images in content/media.\n${yamlObject(siteData)}\n`);

const otherTypes = entries.filter((e) => !['site', 'page', 'pageSection', 'internalLinks', 'externalLinks'].includes(typeOf(e)) && !ITEM_TYPES[typeOf(e)]);
if (otherTypes.length) note(`\n- ${otherTypes.length} entries of other types are only in the archive JSON`);
const otherSites = entries.filter((e) => typeOf(e) === 'site' && e !== site);
if (otherSites.length) note(`- ${otherSites.length} other site entries are only in the archive JSON`);

note(`\n## Totals\n- ${sitePages.length} site pages, ${orphanPages.length} archived pages, ${itemSlug.size} items, ${mediaPath.size} media files (${(mediaBytes / 1e6).toFixed(1)} MB)`);

await writeFile(join(ROOT, 'scripts', 'export-report.md'),
  `# Contentful export report\n\nExported ${new Date().toISOString()} from space ${SPACE}.\n\n${report.join('\n')}\n`);
