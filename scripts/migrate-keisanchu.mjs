/** Import the explicit legacy tables, never infer casts or official episode titles.
 * Default is read-only; --write merges into existing entries and writes an audit.
 * node --experimental-strip-types scripts/migrate-keisanchu.mjs --source ../227WiKi/docs/keisanchu --write
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import YAML from 'yaml';
import { markdownToMdast } from 'satteri';
import { tvEpisodeSchema, tvSeasonSchema, tvProgramSchema } from '../src/lib/tv-schema.ts';

const root = process.cwd();
const args = process.argv.slice(2);
const source = path.resolve(args.includes('--source') ? args[args.indexOf('--source') + 1] : '../227WiKi/docs/keisanchu');
const write = args.includes('--write');
const text = (node) => node.value ?? node.children?.map(text).join('') ?? '';
const nodesOf = (node, type) => [...(node.type === type ? [node] : []), ...(node.children?.flatMap((child) => nodesOf(child, type)) ?? [])];
const sha = (value) => crypto.createHash('sha256').update(value).digest('hex');
const readEntry = (relative) => {
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) return { doc: new YAML.Document({}), body: '' };
  const original = fs.readFileSync(file, 'utf8');
  const match = original.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) throw new Error(`Missing frontmatter: ${relative}`);
  return { doc: YAML.parseDocument(match[1]), body: original.slice(match[0].length) };
};
const auditPath = path.join(root, 'docs/migration/keisanchu-audit.json');
const previous = fs.existsSync(auditPath) ? JSON.parse(fs.readFileSync(auditPath, 'utf8')).records : [];
const previousById = new Map(previous.filter(({ type }) => type === 'episode').map((record) => [record.id, record]));
const results = new Map();
const stage = (relative, entry, schema) => {
  schema.parse(entry.doc.toJS());
  for (const key of ["airDate", "startDate", "endDate"]) {
    if (!entry.doc.has(key)) continue;
    const value = entry.doc.createNode(entry.doc.get(key));
    value.type = "QUOTE_DOUBLE";
    entry.doc.set(key, value);
  }
  results.set(relative, `---\n${entry.doc.toString({ lineWidth: 0 })}---\n${entry.body}`);
};
const addReference = (entry, reference) => {
  const refs = entry.doc.toJS().references ?? [];
  if (!refs.some(({ url }) => url === reference.url)) entry.doc.set('references', [...refs, reference]);
};
const sources = [];
const records = [];
const seasonStats = [];
const verifiedParts = JSON.parse(fs.readFileSync(new URL('../docs/migration/keisanchu-watch-checks.json', import.meta.url), 'utf8'));
const checks = new Map(verifiedParts.links.map((check) => [check.url, check]));
for (let season = 1; season <= 5; season++) {
  const filename = `season${season}.md`;
  const original = fs.readFileSync(path.join(source, filename), 'utf8');
  const tree = markdownToMdast(original);
  const sourceUrl = `https://227wiki.eu.org/keisanchu/season${season}/`;
  const archive = `https://www.bs11.jp/anime/227keisanchu${season === 1 ? '' : `-${season}`}/`;
  const range = original.match(/放送期间:<\/b>\s*(\d+)年(\d+)月(\d+)日~(\d+)年(\d+)月(\d+)日/);
  if (!range) throw new Error(`${filename}: missing broadcast range`);
  const iso = (year, month, day) => `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  const seasonId = `keisanchu-season-${season}`;
  const seasonFile = `src/content/tv/seasons/${seasonId}.md`;
  const seasonEntry = readEntry(seasonFile);
  const startDate = iso(...range.slice(1, 4));
  const endDate = iso(...range.slice(4, 7));
  for (const [key, value] of Object.entries({ program: 'keisanchu', title: `シーズン${season}`, number: season, startDate, endDate })) {
    if (seasonEntry.doc.has(key) && seasonEntry.doc.get(key) !== value) throw new Error(`${seasonFile}: conflicting ${key}`);
    seasonEntry.doc.set(key, value);
  }
  addReference(seasonEntry, { label: 'BS11 季度档案', url: archive });
  addReference(seasonEntry, { label: '22/7 WiKi 节目资料', url: sourceUrl });
  let section = '';
  const extras = [];
  let count = 0;
  let specials = 0;
  for (const node of tree.children) {
    if (node.type === 'heading') section = text(node).trim();
    if (node.type !== 'table') continue;
    for (const row of node.children.slice(1)) {
      const cells = row.children.map((cell) => text(cell).trim());
      const linkNodes = nodesOf(row, 'link');
      if (linkNodes.length !== 1 || !/^https:\/\/www\.bilibili\.com\/video\/BV[a-zA-Z0-9]+\/?(?:\?p=\d+)?$/.test(linkNodes[0].url)) throw new Error(`${filename}:${row.position.start.line}: unexpected video link`);
      const link = linkNodes[0];
      const sourceRecord = { source: filename, line: row.position.start.line, section, cells, url: link.url, linkLabel: text(link), raw: original.slice(row.position.start.offset, row.position.end.offset) };
      if (cells.length === 2) {
        const id = `keisanchu-s${season}-extra-${String(extras.length + 1).padStart(3, '0')}`;
        const anchor = `season-${seasonId}-content-${id}`;
        extras.push({ id, title: cells[0], url: link.url, label: text(link), section });
        records.push({ ...sourceRecord, target: seasonFile, anchor, type: 'extra', titleZh: cells[0] });
        continue;
      }
      if (cells.length !== 4 || !/^\d{4}\.\d{1,2}\.\d{1,2}$/.test(cells[1])) throw new Error(`${filename}:${row.position.start.line}: unexpected Episode row`);
      const [legacyNumber, date, titleZh] = cells;
      if (!/^(?:\d+|sp)$/.test(legacyNumber)) throw new Error(`Unknown number ${legacyNumber}`);
      const isPromo = season === 2 && legacyNumber === 'sp';
      const isNewYear = season === 2 && legacyNumber === '40';
      const special = isPromo || isNewYear;
      const id = isPromo ? 'keisanchu-s2-promo-sp' : `keisanchu-s${season}-${legacyNumber.padStart(3, '0')}`;
      const relative = `src/content/tv/episodes/${id}.md`;
      const entry = readEntry(relative);
      const preserved = previousById.get(id)?.preserved ?? entry.doc.has('program');
      const data = { program: 'keisanchu', season: seasonId, kind: special ? 'special' : 'regular', ...(!special ? { seasonNumber: Number(legacyNumber) } : {}), numberLabel: isPromo ? '番宣SP' : isNewYear ? 'お正月SP!!' : `第${Number(legacyNumber)}回`, titleZh, airDate: iso(...date.split('.')) };
      for (const [key, value] of Object.entries(data)) {
        if (entry.doc.has(key) && entry.doc.get(key) !== value) throw new Error(`${relative}: conflicting ${key}; preserve and resolve manually`);
        entry.doc.set(key, value);
      }
      const media = entry.doc.toJS().media ?? [];
      const known = checks.get(link.url);
      const existingMedia = media.find(({ url }) => url === link.url);
      if (!existingMedia) media.push({ label: text(link) === '生肉' ? 'Bilibili 原声版' : 'Bilibili 字幕版', url: link.url, kind: 'watch', availability: known?.availability ?? 'unknown' });
      else if (existingMedia.availability === 'unknown' && known) existingMedia.availability = known.availability;
      entry.doc.set('media', media);
      addReference(entry, { label: '22/7 WiKi 分集资料', url: sourceUrl });
      addReference(entry, { label: 'BS11 季度档案', url: archive });
      if (isNewYear) {
        entry.doc.set('titleJa', '22/7 計算中 お正月スペシャル!!');
        addReference(entry, { label: 'WEBザテレビジョン 正月特番', url: 'https://thetv.jp/program/0000980187/40/' });
      }
      stage(relative, entry, tvEpisodeSchema);
      count++; if (special) specials++;
      records.push({ ...sourceRecord, type: 'episode', id, target: relative, legacyNumber, titleZh, airDate: data.airDate, kind: data.kind, preserved });
    }
  }
  if (extras.length) {
    const existing = seasonEntry.doc.toJS().extras ?? [];
    for (const { id, title, url, label } of extras) {
      const found = existing.find((entry) => entry.id === id);
      if (found && (found.title !== title || !found.media.some((media) => media.url === url))) throw new Error(`${seasonFile}: conflicting extra ${id}`);
      if (!found) existing.push({ id, title, media: [{ label: `Bilibili ${label === '中字' ? '字幕版' : '原声版'}`, url, kind: 'watch', availability: 'unknown' }] });
    }
    seasonEntry.doc.set('extras', existing);
  }
  stage(seasonFile, seasonEntry, tvSeasonSchema);
  sources.push({ file: filename, sha256: sha(original), startDate, endDate, sourceUrl });
  seasonStats.push({ season, episodes: count, regular: count - specials, specials, extras: extras.length });
}
const intro = fs.readFileSync(path.join(source, 'index.md'), 'utf8');
sources.unshift({ file: 'index.md', sha256: sha(intro), sourceUrl: 'https://227wiki.eu.org/keisanchu/', poster: 'https://nananiji.zzzhxxx.top/assets/keisanchu/keisanchu_poster.jpg!preview' });
const programFile = 'src/content/tv/programs/keisanchu.md';
const program = readEntry(programFile);
addReference(program, { label: '22/7 WiKi 节目资料', url: 'https://227wiki.eu.org/keisanchu/' });
if (!program.body.includes('## 制作人员')) program.body = `${program.body.trim()}\n\n## 播出安排\n\n每周六日本时间 23:00 至 23:30，在 TOKYO MX 与 BS11 播出。\n\n## 制作人员\n\n| 职务 | 人员 |\n| --- | --- |\n| 监督 | 秋元伸介 |\n| 解说 | 山盛由果 |\n| 构成 | 町田裕章、水野将良、清山智之 |\n| 制片人 | 工藤浩之、长尾真、坂本加恵、三浦绍、足立和纪 |\n| 制作 | バズウェーブ合同会社 |\n`.trimStart();
stage(programFile, program, tvProgramSchema);
const ids = records.filter(({ type }) => type === 'episode').map(({ id }) => id);
if (ids.length !== new Set(ids).size) throw new Error('Duplicate target Episode ID');
const stats = { seasons: seasonStats, episodes: ids.length, regular: seasonStats.reduce((sum, s) => sum + s.regular, 0), specials: seasonStats.reduce((sum, s) => sum + s.specials, 0), extras: records.length - ids.length, links: records.length, preservedEpisodes: records.filter(({ preserved }) => preserved).length };
if (write) {
  for (const [relative, result] of results) { fs.mkdirSync(path.dirname(path.join(root, relative)), { recursive: true }); fs.writeFileSync(path.join(root, relative), result); }
  fs.mkdirSync(path.join(root, 'docs/migration'), { recursive: true });
  fs.writeFileSync(path.join(root, 'docs/migration/keisanchu-audit.json'), JSON.stringify({ sources, stats, records }, null, 2) + '\n');
}
console.log(JSON.stringify({ mode: write ? 'write' : 'audit', ...stats }, null, 2));
