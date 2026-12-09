// Reads the content/ folder: one markdown file per entry, in a folder per content type, with the
// schemas in content/schemas. It checks every file against its schema and resolves links, so the
// rest of the site works with whole objects, as it did with the Contentful client.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import YAML from 'yaml';

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

/*=== READING ===*/

function readEntryFile(path) {
  const match = readFileSync(path, 'utf8').match(FRONT_MATTER);
  if (!match) throw new Error(`${path} has no front matter`);

  return {
    data: YAML.parse(match[1]) || {},
    body: match[2].trim(),
  };
}

export function readSchemas(contentDir) {
  const dir = join(contentDir, 'schemas');

  return Object.fromEntries(readdirSync(dir)
    .filter(file => file.endsWith('.yaml'))
    .map((file) => {
      const schema = YAML.parse(readFileSync(join(dir, file), 'utf8'));
      return [schema.id, schema];
    }));
}

/**
 * Returns a Map of "<type>/<name>" -> { id, type, name, fields, body }. The markdown body is kept
 * under the name of the schema's rich text field (body or summary).
 */
export function readEntries(contentDir, schemas) {
  const entries = new Map();

  for (const type of Object.keys(schemas)) {
    const dir = join(contentDir, type);
    if (!existsSync(dir)) continue;

    for (const file of readdirSync(dir).filter(f => f.endsWith('.md'))) {
      const name = basename(file, '.md');
      const { data, body } = readEntryFile(join(dir, file));
      const bodyField = schemas[type].fields.find(f => f.markdownBody);
      const fields = { ...data };

      if (bodyField && body) fields[bodyField.id] = body;
      entries.set(`${type}/${name}`, { id: `${type}/${name}`, type, name, fields });
    }
  }

  return entries;
}

/*=== CHECKING ===*/

const isLinkTo = (field) => field.type === 'Link' || field.items === 'Link';

function checkLink(entry, field, ref, entries, problems) {
  const where = `content/${entry.id}.md, field "${field.id}"`;

  if (typeof ref !== 'string' || !ref.includes('/')) {
    problems.push(`${where}: "${ref}" should look like "<type>/<name>"`);
    return;
  }

  const [refType] = ref.split('/');
  if (field.linkType === 'Asset' && refType !== 'asset') {
    problems.push(`${where}: "${ref}" should be an asset ("asset/<name>")`);
  }
  if (field.linkContentType && !field.linkContentType.includes(refType)) {
    problems.push(`${where}: "${ref}" should be one of ${field.linkContentType.join(', ')}`);
  }
  if (!entries.has(ref)) {
    problems.push(`${where}: "${ref}" has no file at content/${ref}.md`);
  }
}

/**
 * Checks every entry against its schema: required fields, value types and link targets.
 * Throws one error that lists every problem, so a typo stops the build with a clear message.
 */
export function checkEntries(entries, schemas) {
  const problems = [];

  for (const entry of entries.values()) {
    const schema = schemas[entry.type];
    const known = new Set(schema.fields.map(f => f.id));

    for (const key of Object.keys(entry.fields)) {
      if (!known.has(key)) {
        problems.push(`content/${entry.id}.md: "${key}" is not a field of ${schema.name}`);
      }
    }

    for (const field of schema.fields) {
      const value = entry.fields[field.id];
      const missing = value === undefined || value === null || value === ''
        || (Array.isArray(value) && !value.length);

      if (missing) {
        if (field.required) problems.push(`content/${entry.id}.md: "${field.id}" is required`);
        continue;
      }

      if (field.type === 'Array') {
        if (!Array.isArray(value)) {
          problems.push(`content/${entry.id}.md: "${field.id}" should be a list`);
        } else if (isLinkTo(field)) {
          value.forEach(ref => checkLink(entry, field, ref, entries, problems));
        }
      } else if (field.type === 'Link') {
        checkLink(entry, field, value, entries, problems);
      } else if (['Symbol', 'Text'].includes(field.type) && typeof value !== 'string') {
        problems.push(`content/${entry.id}.md: "${field.id}" should be text`);
      }
    }
  }

  if (problems.length) {
    throw new Error(`The content folder has ${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
  }
}

/*=== RESOLVING ===*/

/**
 * Replaces every link with the entry it points to, the way the Contentful client's `include`
 * did, and keeps each entry's fields at the top level. Cycles are not followed twice.
 */
export function resolveEntry(id, entries, schemas, seen = new Map()) {
  if (seen.has(id)) return seen.get(id);

  const entry = entries.get(id);
  const resolved = { _id: id, _type: entry.type, _name: entry.name };
  seen.set(id, resolved);

  for (const field of schemas[entry.type].fields) {
    const value = entry.fields[field.id];
    if (value === undefined) continue;

    if (field.type === 'Link') {
      resolved[field.id] = resolveEntry(value, entries, schemas, seen);
    } else if (isLinkTo(field)) {
      resolved[field.id] = value.map(ref => resolveEntry(ref, entries, schemas, seen));
    } else {
      resolved[field.id] = value;
    }
  }

  return resolved;
}
