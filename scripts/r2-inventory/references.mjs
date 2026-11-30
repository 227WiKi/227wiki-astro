import { execFileSync } from 'node:child_process';
import { readFile, lstat } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const extensions = new Set(['.astro', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.yaml', '.yml', '.md', '.mdx', '.css', '.scss', '.html']);
const roots = '(?:photo|assets|audio|video|signature|archive|members)';
const isRuntime = file => /^(?:src|public)\//.test(file) || /^[^/]+\.config\./.test(file);

export async function scanReferences(root, { originBuckets = { 'res.227wiki.eu.org': '227wiki' } } = {}) {
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: root, maxBuffer: 20_000_000 }).toString().split('\0');
  const references = [], external = [], coverage = [], memberIds = new Set(), unique = new Set();
  const add = (collection, row) => {
    const id = JSON.stringify([row.source_file, row.line_number, row.column_number, row.reference_type, row.reference_value, row.old_key]);
    if (!unique.has(id)) { unique.add(id); collection.push(row); }
  };
  for (const file of [...new Set(files)].sort()) {
    if (!extensions.has(path.extname(file)) || /^(?:migration\/|scripts\/r2-inventory(?:\/|\.)|tests\/r2-inventory)/.test(file) ||
        /(?:^|\/)(?:node_modules|dist|\.git|\.astro|\.heroui-docs|\.agents|\.codex)(?:\/|$)/.test(file) ||
        /(?:^|\/)(?:\.env[^/]*|\.dev\.vars[^/]*|.*(?:credentials|secrets).*|.*lock.*)$/.test(file)) continue;
    let content;
    try {
      if (!(await lstat(path.join(root, file))).isFile()) continue;
      content = await readFile(path.join(root, file), 'utf8');
    } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    if (/^src\/content\/members\/[^/]+\.md$/.test(file)) memberIds.add(path.basename(file, '.md'));
    const scope = isRuntime(file) ? 'RUNTIME_SOURCE' : 'SUPPORTING_ONLY';
    coverage.push({ source_file: file, extension: path.extname(file), scope, sha256: createHash('sha256').update(content).digest('hex') });
    const lines = content.split(/\r?\n/);
    lines.forEach((line, index) => {
      const base = { source_file: file, line_number: index + 1, scope };
      const urls = [];
      for (const m of line.matchAll(/(?:https?:)?\/\/[^\s"'`<>]+/g)) {
        const value = m[0].replace(/[),;]+$/, '');
        urls.push([m.index, m.index + m[0].length]);
        let url;
        try { url = new URL(value.startsWith('//') ? `https:${value}` : value); } catch { continue; }
        const bucket = originBuckets[url.hostname];
        const row = { ...base, column_number: m.index + 1, reference_value: value, bucket: bucket ?? '', old_key: '', reference_type: 'EXTERNAL_URL', reference_status: 'REVIEW', dynamic_prefix: '' };
        if (!bucket) { add(external, { ...row, hostname: url.hostname }); continue; }
        let key;
        try { key = decodeURIComponent(url.pathname.slice(1)); } catch { key = ''; }
        const dynamic = /\$\{|[{}]/.test(value);
        add(references, { ...row, old_key: dynamic ? '' : key, reference_type: dynamic ? 'DYNAMIC_URL' : key ? 'STATIC_URL' : 'RESOURCE_ORIGIN', reference_status: !dynamic && key && scope === 'RUNTIME_SOURCE' ? 'CONFIRMED' : 'REVIEW', dynamic_prefix: dynamic ? key.split('${')[0] : '' });
      }
      // Quoted values preserve spaces/non-ASCII filenames; do not normalize object keys.
      const quoted = new RegExp('(["\x27`])((?:/?' + roots + '/)[^"\x27`]*?)\\1', 'g');
      const unquoted = new RegExp('(?:^|[\\s(=:])(/?' + roots + '/[^\\s"\x27`<>),;]+)', 'g');
      const matches = [...line.matchAll(quoted)].map(m => ({ value: m[2], start: m.index + 1, end: m.index + m[0].length }));
      for (const m of line.matchAll(unquoted)) {
        const start = m.index + m[0].indexOf(m[1]);
        if (!matches.some(x => start >= x.start && start < x.end)) matches.push({ value: m[1], start, end: start + m[1].length });
      }
      for (const m of matches) {
        if (urls.some(([a, b]) => m.start >= a && m.start < b)) continue;
        const value = m.value;
        const dynamic = /\$\{|\*|[{}]/.test(value) || value.endsWith('/');
        const key = value.replace(/^\//, '');
        // Absolute /assets paths are served by public/, not automatically by R2.
        const localAbsolute = value.startsWith('/');
        const comment = /^\s*(?:\/\/|\*|<!--|# )/.test(line);
        add(references, {
          ...base, column_number: m.start + 1, old_key: dynamic || localAbsolute ? '' : key,
          bucket: localAbsolute ? '' : '227wiki', reference_value: value,
          reference_type: localAbsolute ? 'LOCAL_PATH_REVIEW' : dynamic ? 'DYNAMIC_PATH' : /^src\/content\//.test(file) || /\.(json|ya?ml)$/.test(file) ? 'DATA_REFERENCE' : 'STATIC_PATH',
          reference_status: !dynamic && !localAbsolute && !comment && scope === 'RUNTIME_SOURCE' ? 'CONFIRMED' : 'REVIEW',
          dynamic_prefix: dynamic && !localAbsolute ? key.split(/\$\{|\*|[{}]/)[0] : '',
        });
      }
      // Keep consumers and data flow visible without pretending expressions are concrete keys.
      if (/\b(?:resourceUrl|memberAvatarPath|resolveVoiceSampleSrc)\s*\(/.test(line) && !/^\s*(?:import|\/\/|\*)/.test(line)) {
        add(references, { ...base, column_number: 1, bucket: '227wiki', old_key: '', reference_type: 'DYNAMIC_CONSUMER', reference_value: line.trim(), reference_status: 'REVIEW', dynamic_prefix: '' });
      }
    });
  }
  return { references, external, coverage, memberIds };
}

export function referenceIndex(references) {
  const confirmed = new Map(), dynamic = [];
  for (const ref of references) {
    if (ref.reference_status === 'CONFIRMED' && ref.old_key) {
      const id = JSON.stringify([ref.bucket, ref.old_key]);
      if (!confirmed.has(id)) confirmed.set(id, []);
      confirmed.get(id).push(ref);
    } else if (ref.dynamic_prefix && ref.scope === 'RUNTIME_SOURCE') dynamic.push(ref);
  }
  return { confirmed, dynamic };
}
