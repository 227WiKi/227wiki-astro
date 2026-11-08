import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { BUCKETS, createReader, listBucket } from '../scripts/r2-inventory/api.mjs';
import { categoryOf, normalizeObject, mimeCheck, duplicateCandidates, classification } from '../scripts/r2-inventory/objects.mjs';
import { csv } from '../scripts/r2-inventory/csv.mjs';
import { scanReferences, referenceIndex } from '../scripts/r2-inventory/references.mjs';
import { buildReports } from '../scripts/r2-inventory/reports.mjs';
import { parseCsv } from '../scripts/r2-inventory/validate.mjs';

const raw = (key, size = 10, etag = 'raw-etag', type = 'image/jpeg') => ({ key, size, etag, last_modified: '2026-01-01T00:00:00Z', http_metadata: { contentType: type } });
const page = (result, info = { is_truncated: false }) => ({ success: true, errors: [], result, ...(info === null ? {} : { result_info: info }) });
const quiet = { log: () => {} };

test('cursor completeness uses explicit truncation, including short pages, not page length', async () => {
  const queries = [];
  const pages = [page([raw('a')], { is_truncated: true, cursor: 'opaque-1' }), page([raw('b')], { is_truncated: true, cursor: 'opaque-2' }), page([raw('c')])];
  const result = await listBucket('227wiki', async (bucket, query) => { queries.push(query); return pages.shift(); }, quiet);
  assert.deepEqual(result.objects.map(o => o.key), ['a', 'b', 'c']);
  assert.deepEqual(queries, [{ per_page: 1000 }, { per_page: 1000, cursor: 'opaque-1' }, { per_page: 1000, cursor: 'opaque-2' }]);
  assert.equal(result.termination, 'EXPLICIT_FALSE');
});

test('empty bucket requires a valid terminal indication or a second empty boundary response', async () => {
  assert.equal((await listBucket('227wiki-res', async () => page([]), quiet)).objects.length, 0);
  let calls = 0;
  const result = await listBucket('227wiki-res', async () => { calls++; return page([], null); }, quiet);
  assert.equal(calls, 2);
  assert.equal(result.termination, 'MISSING_INFO_EMPTY_BOUNDARY_PROBE');
});

test('live omitted terminal info is accepted only with an independent empty start_after boundary', async () => {
  const queries = [];
  const result = await listBucket('227wiki', async (b, q) => { queries.push(q); return queries.length === 1 ? page([raw('日本語/写真.jpg')], null) : page([], null); }, quiet);
  assert.equal(result.objects.length, 1);
  assert.deepEqual(queries[1], { per_page: 1000, start_after: '日本語/写真.jpg' });
  await assert.rejects(listBucket('227wiki', async () => page([raw('a')], null), quiet), /boundary/);
});

test('pagination anomalies, API errors and repeated keys cannot produce complete inventory', async () => {
  for (const bad of [
    page([raw('a')], { is_truncated: true }),
    page([], { is_truncated: true, cursor: 'x' }),
    page([raw('a')], { cursor: 'x' }),
    { success: false, errors: [{ code: 1000 }], result: [] },
  ]) await assert.rejects(listBucket('227wiki', async () => bad, quiet));
  let number = 0;
  await assert.rejects(listBucket('227wiki', async () => page([raw(String(++number))], { is_truncated: true, cursor: 'same' }), quiet), /repeated cursor/);
  await assert.rejects(listBucket('227wiki', async () => page([raw('same')], { is_truncated: true, cursor: 'next' }), quiet), /repeated object key/);
});

test('transport retries network/429/5xx; never follows redirects or permits other buckets', async () => {
  let count = 0;
  const waits = [], logs = [];
  const read = createReader({ accountId: 'a'.repeat(32), token: 'private-token', sleep: async ms => waits.push(ms), log: s => logs.push(s), fetchImpl: async (url, options) => {
    assert.equal(options.method, 'GET'); assert.equal(options.redirect, 'error');
    assert.equal(url.origin, 'https://api.cloudflare.com');
    count++;
    if (count === 1) throw new Error('private-token');
    if (count === 2) return new Response('', { status: 429, headers: { 'retry-after': '1' } });
    if (count === 3) return new Response('', { status: 503 });
    return Response.json(page([]));
  } });
  await read('227wiki', { per_page: 1000 });
  assert.equal(count, 4); assert.equal(waits.length, 3); assert.equal(waits[1], 1000);
  assert.ok(!logs.join('').includes('private-token'));
  await assert.rejects(read('outside-allowlist'), /allowlist/);
  await assert.rejects(read('227wiki', { prefix: 'not-supported' }), /Unsupported/);
  for (const status of [401, 403]) {
    let calls = 0;
    const denied = createReader({ accountId: 'a'.repeat(32), token: 'secret', fetchImpl: async () => { calls++; return new Response('secret', { status }); } });
    await assert.rejects(denied('227wiki'), new RegExp(`HTTP ${status}`)); assert.equal(calls, 1);
  }
});

test('CSV preserves commas, quotes, CR/LF, Japanese and original keys', () => {
  const data = csv([{ key: '写真,"a"\r\nb.jpg', size: 0 }], ['key', 'size']);
  assert.equal(data, 'key,size\r\n"写真,""a""\r\nb.jpg",0\r\n');
  assert.deepEqual(parseCsv(data), [{ key: '写真,"a"\r\nb.jpg', size: '0' }]);
});

test('categories require member evidence and apply special prefixes before member names', () => {
  for (const [key, category] of Object.entries({ 'archive/x/a.jpg': 'Archive', 'photo/avatar/16th/a.jpg': 'Avatar', 'photo/songs/a.jpg': 'Music', 'photo/live/a.jpg': 'Event', 'photo/tv/a.svg': 'Program', 'video/freetalk/a.ts': 'Program', 'audio/voicesample/a.mp3': 'Audio', 'assets/a-sig.svg': 'Branding', 'signature/a.svg': 'Branding', 'assets/home/a.svg': 'Site', 'assets/favicon.png': 'Site', 'photo/unidentified/13th.jpg': 'Unknown' })) assert.equal(categoryOf(key), category);
  assert.equal(normalizeObject('227wiki', raw('photo/sally/13th.jpg'), new Set(['sally'])).category, 'Member');
  assert.equal(normalizeObject('227wiki', raw('photo/unknown/13th.jpg'), new Set(['sally'])).category, 'Unknown');
});

test('Archive KEEP is unconditional, including unreferenced duplicate folder markers', () => {
  for (const bucket of BUCKETS) {
    const archive = normalizeObject(bucket, raw('archive/', 0));
    const decision = classification(archive, [], []);
    assert.equal(decision.status, 'KEEP'); assert.equal(decision.proposed_new_key, 'archive/');
  }
  const member = normalizeObject('227wiki', raw('photo/sally/13th.jpg'), new Set(['sally']));
  assert.equal(classification(member, [], []).status, 'UNUSED');
  assert.equal(classification(member, [{}], []).status, 'REVIEW');
  assert.equal(classification(member, [], [{}]).status, 'REVIEW');
  assert.equal(classification(normalizeObject('227wiki', raw('box4.jpg')), [], []).status, 'REVIEW');
});

test('MIME aliases, parameters, missing and generic types remain distinct; actual metadata is never inferred', () => {
  assert.equal(mimeCheck('a.JPG', 'IMAGE/PJPEG; foo=bar').mime_match, 'MATCH');
  assert.equal(mimeCheck('a.png', 'image/x-png').mime_match, 'MATCH');
  assert.equal(mimeCheck('a.m4a', 'audio/x-m4a').mime_match, 'MATCH');
  assert.equal(mimeCheck('a.mp4', 'audio/mp4').mime_match, 'MATCH');
  assert.equal(mimeCheck('a.ts', 'video/mp2t').mime_match, 'MATCH');
  assert.equal(mimeCheck('README.md', 'text/markdown; charset=utf-8').mime_match, 'MATCH');
  assert.equal(mimeCheck('media.log', 'text/x-log').mime_match, 'MATCH');
  assert.equal(mimeCheck('a.jpg', 'image/png').mime_match, 'MISMATCH');
  assert.equal(mimeCheck('a.jpg', '').mime_match, 'MISSING_CONTENT_TYPE');
  assert.equal(mimeCheck('a.jpg', 'application/octet-stream').mime_match, 'GENERIC_CONTENT_TYPE');
  assert.equal(mimeCheck('a.unknown', 'image/png').mime_match, 'UNKNOWN_EXTENSION');
  assert.equal(normalizeObject('227wiki', { ...raw('a.jpg'), http_metadata: {} }).content_type, '');
});

test('complete reports keep bucket identity and Archive policy while exposing duplicate candidates independently', () => {
  const objects = [normalizeObject('227wiki', raw('archive/a.jpg')), normalizeObject('227wiki-res', raw('archive/a.jpg')), normalizeObject('227wiki', raw('photo/sally/a.jpg'), new Set(['sally'])), normalizeObject('227wiki-res', raw('photo/sally/a.jpg'), new Set(['sally']))];
  const scan = { references: [{ bucket: '227wiki', old_key: 'photo/sally/a.jpg', source_file: 'src/content/members/sally.md', line_number: 1, column_number: 1, reference_status: 'CONFIRMED', reference_type: 'DATA_REFERENCE', scope: 'RUNTIME_SOURCE' }], coverage: [], external: [] };
  const report = buildReports(objects, scan, { generated_at: '2026-01-01T00:00:00Z', transport: 'mock', buckets: [] });
  const mappings = parseCsv(report.outputs.get('mapping/object-key-mapping.csv'));
  assert.equal(mappings.length, 4);
  for (const m of mappings.filter(m => m.old_key.startsWith('archive/'))) { assert.equal(m.status, 'KEEP'); assert.equal(m.proposed_new_key, m.old_key); }
  assert.equal(mappings.find(m => m.bucket === '227wiki' && m.category === 'Member').reference_count, '1');
  assert.equal(mappings.find(m => m.bucket === '227wiki-res' && m.category === 'Member').status, 'UNUSED');
  for (const d of parseCsv(report.outputs.get('reports/duplicates.csv'))) assert.equal(d.verification_status, 'UNVERIFIED');
});

test('local-only run clearly blocks inventory and never overwrites existing manual files', async () => {
  const parent = await mkdtemp(path.join(tmpdir(), 'r2-output-'));
  try {
    const output = path.join(parent, 'run');
    const first = spawnSync(process.execPath, ['scripts/r2-inventory.mjs', '--local-only', '--output', output], { encoding: 'utf8' });
    assert.equal(first.status, 2, first.stderr);
    assert.match(await readFile(path.join(output, 'reports/migration-summary.md'), 'utf8'), /BLOCKED/);
    assert.ok(!(await readdir(path.join(output, 'inventory'))).some(f => f.endsWith('.csv')));
    const sentinel = path.join(output, 'manual.csv');
    await writeFile(sentinel, 'manual,unchanged\n');
    const second = spawnSync(process.execPath, ['scripts/r2-inventory.mjs', '--local-only', '--output', output], { encoding: 'utf8' });
    assert.equal(second.status, 1);
    assert.equal(await readFile(sentinel, 'utf8'), 'manual,unchanged\n');
  } finally { await rm(parent, { recursive: true, force: true }); }
});

test('duplicate candidates use raw ETag AND size across buckets, never missing ETags', () => {
  const objects = [raw('a'), raw('b'), raw('c', 20), raw('d', 10, ''), raw('e', 10, '')].map((o, i) => normalizeObject(i === 1 ? '227wiki-res' : '227wiki', o));
  const groups = duplicateCandidates(objects);
  assert.equal(groups.length, 1); assert.deepEqual(groups[0].items.map(o => o.key), ['a', 'b']);
  assert.equal(objects[0].etag, 'raw-etag');
});

test('reference scan preserves every occurrence, separates external/local/supporting paths and dynamic expressions', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'r2-refs-'));
  try {
    execFileSync('git', ['init', '-q', root]);
    for (const d of ['src/content/members', 'src/lib', 'docs']) await mkdir(path.join(root, d), { recursive: true });
    await writeFile(path.join(root, 'src/content/members/sally.md'), 'avatar: photo/avatar/16th/sally.jpg\npath: "photo/sally/日本語, x.jpg"\n![photo](https://res.227wiki.eu.org/photo/sally/a.jpg)\n![photo](https://other.example/photo/sally/a.jpg)\n');
    await writeFile(path.join(root, 'src/lib/paths.ts'), 'const a = `photo/avatar/${folder}/${id}.jpg`;\nconst b = resourceUrl(data.image);\nconst c = "photo/sally/a.jpg"; const d = "photo/sally/a.jpg";\nconst local = "/assets/favicon.png";\n');
    await writeFile(path.join(root, 'docs/example.md'), 'path: photo/sally/docs.jpg\n');
    const scan = await scanReferences(root);
    const idx = referenceIndex(scan.references);
    assert.ok(scan.memberIds.has('sally'));
    assert.equal(idx.confirmed.get(JSON.stringify(['227wiki', 'photo/sally/a.jpg'])).length, 3);
    assert.ok(idx.confirmed.has(JSON.stringify(['227wiki', 'photo/sally/日本語, x.jpg'])));
    assert.equal(scan.external.length, 1);
    assert.ok(scan.references.some(r => r.reference_type === 'LOCAL_PATH_REVIEW' && !r.old_key));
    assert.ok(scan.references.some(r => r.dynamic_prefix === 'photo/avatar/' && !r.old_key));
    assert.ok(!idx.confirmed.has(JSON.stringify(['227wiki', 'photo/sally/docs.jpg'])));
    assert.equal(scan.coverage.length, 3);
  } finally { await rm(root, { recursive: true, force: true }); }
});
