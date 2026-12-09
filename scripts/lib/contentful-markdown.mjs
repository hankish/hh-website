// Turns Contentful rich text into markdown, and plain objects into YAML front matter.
// Used by convert-contentful-export.mjs. No dependencies.

/*=== NAMES ===*/

export const slugify = (s) => String(s || '')
  .normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 80) || 'untitled';

export function uniqueName(base, taken) {
  let name = base;
  let n = 2;
  while (taken.has(name)) name = `${base}-${n++}`;
  taken.add(name);
  return name;
}

/*=== YAML ===*/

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
  const pad = '  '.repeat(indent + 1);
  if (Array.isArray(value)) {
    if (!value.length) return ' []';
    return `\n${value.map((v) => `${pad}- ${yamlString(v)}`).join('\n')}`;
  }
  if (typeof value === 'number' || typeof value === 'boolean') return ` ${value}`;
  return ` ${yamlString(value)}`;
}

export function yamlObject(obj) {
  return Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}:${yamlValue(v, 0)}`)
    .join('\n');
}

export const frontMatterFile = (data, body) => (
  `---\n${yamlObject(data)}\n---\n${body ? `\n${body.trim()}\n` : ''}`
);

/*=== RICH TEXT ===*/

const linkId = (l) => l && l.sys && l.sys.id;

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

const indentLines = (s, pad) => s.split('\n').map((l) => (l ? pad + l : l)).join('\n');

/**
 * Makes a converter. `resolve` tells it how links point outward:
 *   entryUrl(entryId) -> site path for a page or section, or null
 *   assetFile(assetId) -> { path, title, contentType } relative to the content file, or null
 *   note(message) -> records anything that could not be carried over
 */
export function richTextConverter({ entryUrl, assetFile, note }) {
  const inline = (nodes = [], ctx) => nodes.map((n) => inlineNode(n, ctx)).join('');

  function inlineNode(n, ctx) {
    switch (n.nodeType) {
      case 'text':
        return n.value.split('\n').map((p) => wrapMarks(escapeText(p), n.marks)).join('\\\n');
      case 'hyperlink':
        return `[${inline(n.content, ctx)}](${n.data.uri})`;
      case 'entry-hyperlink': {
        const url = entryUrl(linkId(n.data.target));
        if (!url) note(`${ctx}: link to entry ${linkId(n.data.target)} that has no page; kept as plain text`);
        return url ? `[${inline(n.content, ctx)}](${url})` : inline(n.content, ctx);
      }
      case 'asset-hyperlink': {
        const file = assetFile(linkId(n.data.target));
        return file ? `[${inline(n.content, ctx)}](${file.path})` : inline(n.content, ctx);
      }
      case 'embedded-entry-inline':
        note(`${ctx}: inline embedded entry ${linkId(n.data.target)} dropped`);
        return '';
      default:
        note(`${ctx}: unknown inline node ${n.nodeType}`);
        return inline(n.content, ctx);
    }
  }

  const blocks = (nodes = [], ctx) => nodes
    .map((n) => block(n, ctx))
    .filter((md) => md && md.trim())
    .join('\n\n');

  function listItems(n, ctx, ordered) {
    let i = 1;
    return n.content.map((li) => {
      const marker = ordered ? `${i++}. ` : '- ';
      const pad = ' '.repeat(marker.length);
      const parts = li.content
        .map((child) => ({ md: block(child, ctx), list: /list$/.test(child.nodeType) }))
        .filter((p) => p.md && p.md.trim());
      if (!parts.length) parts.push({ md: '', list: false });
      let text = `${marker}${indentLines(parts[0].md, pad).slice(pad.length)}`;
      for (const p of parts.slice(1)) text += `${p.list ? '\n' : '\n\n'}${indentLines(p.md, pad)}`;
      return text;
    }).join('\n');
  }

  function block(n, ctx) {
    switch (n.nodeType) {
      case 'document': return blocks(n.content, ctx);
      case 'paragraph':
        return inline(n.content, ctx)
          .replace(/^\s+|\s+$/g, '')
          .replace(/^([#>+-])(\s)/, '\\$1$2')
          .replace(/^(\d+)\.(\s)/, '$1\\.$2');
      case 'heading-1': case 'heading-2': case 'heading-3':
      case 'heading-4': case 'heading-5': case 'heading-6':
        return `${'#'.repeat(Number(n.nodeType.slice(-1)))} ${inline(n.content, ctx).trim()}`;
      case 'unordered-list': return listItems(n, ctx, false);
      case 'ordered-list': return listItems(n, ctx, true);
      case 'blockquote':
        return blocks(n.content, ctx).split('\n').map((l) => (l ? `> ${l}` : '>')).join('\n');
      case 'hr': return '---';
      case 'embedded-asset-block': {
        const file = assetFile(linkId(n.data.target));
        if (!file) return '';
        return file.contentType.startsWith('image/')
          ? `![${escapeText(file.title || '')}](${file.path})`
          : `[${escapeText(file.title || file.path)}](${file.path})`;
      }
      case 'embedded-entry-block':
        note(`${ctx}: embedded entry ${linkId(n.data.target)} dropped`);
        return '';
      case 'table': {
        const rows = n.content.map((row) => `| ${row.content
          .map((cell) => blocks(cell.content, ctx).replace(/\n+/g, ' ').replace(/\|/g, '\\|'))
          .join(' | ')} |`);
        if (rows.length) rows.splice(1, 0, `|${rows[0].split(' | ').map(() => ' --- ').join('|')}|`);
        return rows.join('\n');
      }
      default:
        note(`${ctx}: unknown block node ${n.nodeType}`);
        return blocks(n.content || [], ctx);
    }
  }

  return (doc, ctx) => (doc ? block(doc, ctx).trim() : '');
}
