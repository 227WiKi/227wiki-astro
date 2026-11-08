import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { BUCKETS } from './api.mjs';

/** Strict RFC 4180 parser used to reopen exported files, not to generate them. */
export function parseCsv(text) {
  const rows = [];
  let row = [], value = '', quoted = false, closed = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { value += '"'; i++; }
      else if (char === '"') { quoted = false; closed = true; }
      else value += char;
    } else if (char === '"') {
      if (value || closed) throw new Error('Invalid CSV quote');
      quoted = true;
    } else if (char === ',' || char === '\r' || char === '\n') {
      row.push(value); value = ''; closed = false;
      if (char !== ',') {
        rows.push(row); row = [];
        if (char === '\r' && text[i + 1] === '\n') i++;
      }
    } else {
      if (closed) throw new Error('CSV content after closing quote');
      value += char;
    }
  }
  if (quoted) throw new Error('Unclosed CSV quote');
  if (value || row.length || closed) rows.push([...row, value]);
  const headers = rows.shift();
  if (!headers || new Set(headers).size !== headers.length) throw new Error('Missing/duplicate CSV headers');
  return rows.map(row => {
    if (row.length !== headers.length) throw new Error('CSV column mismatch');
    return Object.fromEntries(headers.map((h, i) => [h, row[i]]));
  });
}

export async function validateArtifacts(directory, outputNames, statistics) {
  const csvFiles = {}, parsed = {};
  for (const name of outputNames) {
    const text = await readFile(path.join(directory, name), 'utf8');
    if (text.includes('\ufffd')) throw new Error('Replacement character in report; encoding review required');
    if (name.endsWith('.csv')) {
      parsed[name] = parseCsv(text); csvFiles[name] = parsed[name].length;
    } else if (name.endsWith('.json')) JSON.parse(text);
  }
  let archiveKeep = 0;
  if (statistics) {
    const inventory = BUCKETS.flatMap(bucket => parsed[`inventory/${bucket}.csv`]);
    const mapping = parsed['mapping/object-key-mapping.csv'];
    const ids = new Set();
    if (inventory.length !== statistics.total_objects || mapping.length !== inventory.length) throw new Error('Inventory/mapping count mismatch');
    if (inventory.reduce((n, o) => n + Number(o.size), 0) !== statistics.total_bytes) throw new Error('Inventory byte total mismatch');
    const inventoryIds = new Set(inventory.map(o => JSON.stringify([o.bucket, o.key])));
    for (const m of mapping) {
      const id = JSON.stringify([m.bucket, m.old_key]);
      if (!inventoryIds.has(id) || ids.has(id)) throw new Error('Mapping does not match inventory one-to-one');
      ids.add(id);
      const locations = JSON.parse(m.reference_locations);
      if (locations.length !== Number(m.reference_count)) throw new Error('Reference location/count mismatch');
      if (m.old_key.startsWith('archive/')) {
        if (m.status !== 'KEEP' || m.proposed_new_key !== m.old_key || m.category !== 'Archive') throw new Error('Archive policy violated');
        archiveKeep++;
      }
      if (m.status === 'MOVE') throw new Error('Unapproved move proposal');
    }
    if (archiveKeep !== statistics.categories.Archive) throw new Error('Archive count mismatch');
    for (const bucket of BUCKETS) if (parsed[`inventory/${bucket}.csv`].length !== statistics.buckets[bucket].count) throw new Error('Bucket count mismatch');
    for (const d of parsed['reports/duplicates.csv']) if (d.verification_status !== 'UNVERIFIED') throw new Error('Duplicate overclaim');
  }
  return {
    status: 'PASS', checked_at: new Date().toISOString(), readable_files: outputNames.length,
    csv_row_counts: csvFiles, inventory_mapping_bijection: statistics ? true : 'BLOCKED',
    archive_keep_verified: statistics ? archiveKeep : 'BLOCKED',
    remote_mutations_by_tool: 0, note: 'Local report parsing and invariants; not a global Cloudflare audit.',
  };
}
