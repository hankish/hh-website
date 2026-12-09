#!/usr/bin/env node
// Rebuilds the content/ folder from the raw Contentful backup, keeping Contentful's data model.
//
// Reads content/archive/contentful-export.json (written by export-contentful.mjs) and writes:
//   content/schemas/<type>.yaml   one schema per Contentful content type, field for field
//   content/<type>/<name>.md      one file per entry, in a folder named after its content type
//   content/asset/<name>.md       one file per image or document (title, description, file)
//
// Every field keeps its Contentful name. The rich text field of a type (body or summary) is the
// markdown below the front matter; every other field is in the front matter. A link to another
// entry is written as "<type>/<name>", for example "page/about" or "asset/knova-logo".
//
// Files in content/media are reused as they are. Nothing is fetched.
// Usage: node scripts/convert-contentful-export.mjs

import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

import {
  slugify, uniqueName, frontMatterFile, richTextConverter,
} from './lib/contentful-markdown.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'content');
const MEDIA = join(CONTENT, 'media');

const report = [];
const note = (line) => report.push(`- ${line}`);

const archive = JSON.parse(await readFile(join(CONTENT, 'archive', 'contentful-export.json'), 'utf8'));
const { contentTypes, entries, assets } = archive;

/*=== LOOKUPS ===*/

const typeOf = (e) => e.sys.contentType.sys.id;
const linkId = (l) => l && l.sys && l.sys.id;
const entryById = new Map(entries.map((e) => [e.sys.id, e]));
const typeById = new Map(contentTypes.map((t) => [t.sys.id, t]));
const richTextField = (type) => type.fields.find((f) => f.type === 'RichText')?.id;

/*=== NAMES ===*/

// Media files keep the names the export gave them: the asset title, slugified.
const mediaFiles = new Map(
  (await readdir(MEDIA)).map((f) => [f.replace(/\.[a-z0-9]{2,5}$/, ''), f]),
);

const assetName = new Map(); // asset id -> name in content/asset
const assetNames = new Set();
for (const a of assets) {
  const stem = slugify(a.fields.title || a.fields.file?.fileName);
  if (!mediaFiles.has(stem)) {
    note(`Asset "${a.fields.title}" has no file in content/media (it was never downloaded); skipped`);
    continue;
  }
  assetName.set(a.sys.id, uniqueName(stem, assetNames));
}

const entryName = new Map(); // entry id -> "<type>/<name>"
const namesByType = new Map();
const nameBase = (e) => {
  const f = e.fields;
  if (['site', 'page', 'pageSection'].includes(typeOf(e)) && f.key) return slugify(f.key);
  return slugify(f.internalTitle || f.title || f.siteName || e.sys.id);
};
for (const e of entries) {
  const type = typeOf(e);
  if (!namesByType.has(type)) namesByType.set(type, new Set());
  entryName.set(e.sys.id, `${type}/${uniqueName(nameBase(e), namesByType.get(type))}`);
}

// A section's address is its key, or its page's key when it has none (as on the old site).
const entryUrl = new Map();
for (const page of entries.filter((e) => typeOf(e) === 'page')) {
  entryUrl.set(page.sys.id, `/${page.fields.key}`);
  const sections = (page.fields.sections || []).map((l) => entryById.get(linkId(l)));
  for (const s of sections.filter(Boolean)) {
    entryUrl.set(s.sys.id, `/${s.fields.key || page.fields.key}`);
  }
}

/*=== CONVERTERS ===*/

const assetFile = (id) => {
  const a = assets.find((x) => x.sys.id === id);
  if (!a || !assetName.has(id)) return null;
  const file = mediaFiles.get(assetName.get(id));
  return { path: `../media/${file}`, title: a.fields.title || '', contentType: a.fields.file?.contentType || '' };
};

const toMarkdown = richTextConverter({
  entryUrl: (id) => entryUrl.get(id) || null,
  assetFile,
  note,
});

function linkValue(link, ctx) {
  const id = linkId(link);
  if (link.sys.linkType === 'Asset') {
    if (assetName.has(id)) return `asset/${assetName.get(id)}`;
    note(`${ctx}: link to missing asset ${id} dropped`);
    return undefined;
  }
  if (entryById.has(id)) return entryName.get(id);
  note(`${ctx}: link to missing or unpublished entry ${id} dropped`);
  return undefined;
}

function fieldValue(field, value, ctx) {
  if (value === undefined || value === null) return undefined;
  if (field.type === 'Link') return linkValue(value, ctx);
  if (field.type === 'Array' && field.items?.type === 'Link') {
    return value.map((l) => linkValue(l, ctx)).filter(Boolean);
  }
  return value;
}

/*=== SCHEMAS ===*/

function schemaFor(type) {
  const fields = type.fields.map((f) => {
    const field = { id: f.id, name: f.name, type: f.type };
    if (f.type === 'Link') field.linkType = f.linkType;
    if (f.type === 'Array') {
      field.items = f.items.type;
      if (f.items.linkType) field.linkType = f.items.linkType;
    }
    if (f.required) field.required = true;
    const validations = [...(f.validations || []), ...(f.items?.validations || [])];
    const linkTypes = validations.find((v) => v.linkContentType)?.linkContentType;
    if (linkTypes) field.linkContentType = linkTypes;
    const mime = validations.find((v) => v.linkMimetypeGroup)?.linkMimetypeGroup;
    if (mime) field.linkMimetypeGroup = mime;
    const dims = validations.find((v) => v.assetImageDimensions)?.assetImageDimensions;
    if (dims) field.assetImageDimensions = dims;
    if (f.type === 'RichText') field.markdownBody = true;
    return field;
  });
  return {
    id: type.sys.id,
    name: type.name,
    description: type.description || undefined,
    displayField: type.displayField,
    fields,
  };
}

const assetSchema = {
  id: 'asset',
  name: 'Asset',
  description: 'An image or document. The file itself is in content/media.',
  displayField: 'title',
  fields: [
    { id: 'title', name: 'Title', type: 'Symbol' },
    { id: 'description', name: 'Description', type: 'Text' },
    { id: 'file', name: 'File', type: 'File', required: true },
  ],
};

/*=== WRITE ===*/

const folders = [...contentTypes.map((t) => t.sys.id), 'asset', 'schemas'];
for (const dir of folders) {
  await rm(join(CONTENT, dir), { recursive: true, force: true });
  await mkdir(join(CONTENT, dir), { recursive: true });
}
for (const old of ['pages', 'sections', 'items', 'site.yaml']) {
  if (existsSync(join(CONTENT, old))) {
    await rm(join(CONTENT, old), { recursive: true, force: true });
  }
}

for (const type of [...contentTypes.map(schemaFor), assetSchema]) {
  const header = `# Schema for "${type.name}" entries in content/${type.id}/, kept from Contentful.\n`;
  await writeFile(join(CONTENT, 'schemas', `${type.id}.yaml`), header + YAML.stringify(type));
}

for (const e of entries) {
  const type = typeById.get(typeOf(e));
  const name = entryName.get(e.sys.id);
  const bodyField = richTextField(type);
  const data = {};
  for (const field of type.fields) {
    if (field.id === bodyField) continue;
    const value = fieldValue(field, e.fields[field.id], name);
    if (value !== undefined && !(Array.isArray(value) && !value.length)) data[field.id] = value;
  }
  const body = bodyField ? toMarkdown(e.fields[bodyField], name) : '';
  await writeFile(join(CONTENT, `${name}.md`), frontMatterFile(data, body));
}

for (const a of assets) {
  if (!assetName.has(a.sys.id)) continue;
  const data = {
    title: a.fields.title,
    description: a.fields.description,
    file: assetFile(a.sys.id).path,
  };
  await writeFile(join(CONTENT, 'asset', `${assetName.get(a.sys.id)}.md`), frontMatterFile(data, ''));
}

const counts = folders.filter((d) => d !== 'schemas')
  .map((d) => `${d}: ${[...entryName.values()].filter((n) => n.startsWith(`${d}/`)).length || (d === 'asset' ? assetName.size : 0)}`);

await writeFile(join(ROOT, 'scripts', 'convert-report.md'), [
  '# Contentful conversion report',
  '',
  `From the backup of ${archive.exportedAt}: ${contentTypes.length} content types, ${entries.length} entries, ${assets.length} assets.`,
  '',
  '## Files written',
  ...counts.map((c) => `- ${c}`),
  '',
  '## Notes',
  ...(report.length ? report : ['- Nothing was dropped.']),
  '',
].join('\n'));

console.log(`Converted ${entries.length} entries and ${assetName.size} assets.`);
console.log(report.join('\n'));
