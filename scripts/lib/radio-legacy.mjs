import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import YAML from 'yaml';
import { markdownToMdast } from 'satteri';
const text = (node) => node.value ?? node.children?.map(text).join('') ?? '';
const descendants = (node, type) => [...(node.type === type ? [node] : []), ...(node.children?.flatMap((child) => descendants(child, type)) ?? [])];
const normalizeName = (name) => name.normalize('NFKC').trim();
// Explicit reviewed aliases only. No transliteration, partial/fuzzy match or Member edits.
export const legacyAliases = {
  '天城莎莉': 'sally', '天城サリー': 'sally', '天城紗莉': 'sally',
  '西条和': 'nagomi', '西條和': 'nagomi', '白泽加奈惠': 'kanae', '白澤加奈惠': 'kanae', '白沢かなえ': 'kanae',
  '仓冈水巴': 'mizuha', '倉岡水巴': 'mizuha', '海乃琉璃': 'ruri', '海乃るり': 'ruri',
  '凉花萌': 'moe', '涼花萌': 'moe', '高辻丽': 'urara', '高辻麗': 'urara',
  '帆风千春': 'chiharu', '帆風千春': 'chiharu', '花川芽衣': 'mei', '宫濑玲奈': 'reina', '宮瀬玲奈': 'reina',
  '武田爱奈': 'aina', '武田愛奈': 'aina', '河濑诗': 'uta', '河瀬詩': 'uta',
  '麻丘真央': 'mao', '相川奈央': 'nao', '月城咲舞': 'emma', '椎名樱月': 'satsuki', '椎名桜月': 'satsuki',
  '四条月': 'luna', '望月莉乃': 'rino', '望月りの': 'rino', '清井美那': 'mina',
  '雨夜音': 'oto', '橘茉奈': 'mana', '黑崎爱丽丝': 'alice', '黒崎ありす': 'alice',
  '吉泽珠璃': 'julie', '吉沢珠璃': 'julie', '桧山依子': 'iko', '北原实咲': 'misaki', '北原実咲': 'misaki',
  '折本美玲': 'mirei', '南伊织': 'minami', '南伊織': 'minami', '三云遥加': 'haruka', '三雲遥加': 'haruka',
};
export function memberNameMap(members) {
  const map = new Map();
  const ids = new Set(members.map(({ id }) => id));
  for (const [alias, id] of Object.entries(legacyAliases)) {
    if (!ids.has(id)) throw new Error(`Alias ${alias}: unknown Member ${id}`);
    map.set(normalizeName(alias), id);
  }
  for (const { id, data } of members) for (const name of [data.nameJa, data.nameZh].filter(Boolean)) {
    const normalized = normalizeName(name);
    if (map.has(normalized) && map.get(normalized) !== id) throw new Error(`Ambiguous member name ${name}`);
    map.set(normalized, id);
  }
  return map;
}
export function resolveLegacyPeople(value, map) {
  if (!value || /^(?:-|—|缺失)$/.test(value.trim())) return { people: [], issues: [] };
  if (value.trim() === '全体成员') return { people: [], collective: value.trim(), issues: [] };
  const issues = [];
  const people = value.split(/[、&＆,，]/u).map((s) => s.trim()).filter(Boolean).map((name) => {
    if (/\d{4}[.年/-]/.test(name)) {
      issues.push({ type: 'date-in-person', raw: name });
      return { type: 'unresolved', name };
    }
    const ref = map.get(normalizeName(name));
    if (ref) return { type: 'member', ref };
    // The named external guests in this source have unambiguous identities.
    if (['YURiKA', '鹫崎健', '鷲崎健'].includes(name)) return { type: 'person', name: name === '鹫崎健' ? '鷲崎健' : name };
    issues.push({ type: 'unresolved-name', raw: name });
    return { type: 'unresolved', name };
  });
  return { people, issues };
}
const ROLES = ['hosts', 'substitutes', 'guests', 'performers'];
export function auditRadioLegacy(sourceRoot, members) {
  const map = memberNameMap(members);
  const records = [], files = [], globalIssues = [];
  for (const fileId of ['warikirenai', 'kuraten', 'fcradio', 'the-catch']) {
    const relative = `${fileId}/index.md`, original = fs.readFileSync(path.join(sourceRoot, relative), 'utf8');
    files.push({ file: relative, sha256: crypto.createHash('sha256').update(original).digest('hex') });
    const tree = markdownToMdast(original);
    let section = '';
    for (const node of tree.children) {
      if (node.type === 'heading') section = text(node);
      if (node.type !== 'table') continue; // HTML comments are never parsed as archived episodes.
      const headers = node.children[0].children.map(text);
      for (const row of node.children.slice(1)) {
        const cells = row.children.map((cell) => text(cell).trim());
        const special = headers[0] === '放送日';
        const program = fileId === 'warikirenai' && section.includes('Plus') ? 'warikirenai-plus' : fileId;
        const source = { file: relative, line: row.position.start.line, section, headers, cells, raw: original.slice(row.position.start.offset, row.position.end.offset) };
        const issues = [];
        const rawDate = cells[special ? 0 : 1];
        const parts = /^(\d{4})\.(\d{1,2})\.(\d{1,2})$/.exec(rawDate.trim());
        const airDate = parts ? `${parts[1]}-${parts[2].padStart(2, '0')}-${parts[3].padStart(2, '0')}` : undefined;
        if (!airDate || !Number.isFinite(new Date(airDate).getTime()) || new Date(airDate).toISOString().slice(0, 10) !== airDate) issues.push({ type: 'invalid-date', raw: rawDate });
        const number = special ? undefined : /^\d+$/.test(cells[0]) ? Number(cells[0]) : undefined;
        if (!special && !number) issues.push({ type: 'invalid-number', raw: cells[0] });
        const id = special ? `${program}-${airDate?.slice(0, 4)}-special` : `${program}-${String(number).padStart(3, '0')}`;
        const data = { program, ...(number ? { number, numberLabel: `第${number}回` } : { kind: 'special', numberLabel: 'SP' }), airDate };
        const addPeople = (role, value) => {
          const resolved = resolveLegacyPeople(value, map);
          if (resolved.people.length) (data.cast ??= {})[role] = resolved.people;
          if (resolved.collective) (data.cast ??= {}).note = resolved.collective;
          issues.push(...resolved.issues.map((issue) => ({ ...issue, role })));
        };
        if (special) {
          // A source content description is a note, never an invented official title.
          data.note = cells[1];
          if (fileId === 'the-catch') addPeople('performers', cells[2]);
        } else if (program === 'warikirenai' || program === 'fcradio') addPeople('performers', cells[2]);
        else if (program === 'warikirenai-plus') {
          if (headers.length === 5) { addPeople('hosts', cells[2]); addPeople('guests', cells[3]); }
          else if (headers.length === 4 && headers[2] === '主持') addPeople('hosts', cells[2]);
          else issues.push({ type: 'unknown-structure', raw: headers });
        } else if (program === 'kuraten') addPeople('guests', cells[2]);
        else if (program === 'the-catch') {
          const value = cells[2];
          if (value !== '-') {
            if (value.includes('代班')) addPeople('substitutes', value.replace('代班', '').trim());
            else if (number === 21) { data.note = value.split('；')[0]; addPeople('guests', value.split('；')[1]); }
            else if (['缺失', '最终回', '圣诞特别公开录制', '年末特别公开录制'].includes(value)) data.note = value;
            else addPeople('guests', value);
          }
        }
        const links = descendants(row, 'link');
        data.media = links.map((link) => ({ label: text(link) === '生肉' ? 'Bilibili 原声版' : text(link) === '中字' ? 'Bilibili 字幕版' : `Bilibili ${text(link)}`, url: link.url, kind: 'video', availability: 'unknown' }));
        data.references = [{ label: '22/7 WiKi 节目资料', url: `https://227wiki.eu.org/radio/${fileId}/` }];
        for (const link of links) { try { if (!['https:', 'http:'].includes(new URL(link.url).protocol)) throw new Error(); } catch { issues.push({ type: 'invalid-url', raw: link.url }); } }
        records.push({ id, source, data, issues, explicitTitle: false });
      }
    }
    if (fileId === 'fcradio' && original.includes('第221回')) globalIssues.push({ file: relative, type: 'intro-count-stale', detail: '简介写至221回，表格实际至225回；不使用简介作为表格边界。' });
  }
  const seenIds = new Set(), seenNumbers = new Set();
  for (const record of records) {
    if (seenIds.has(record.id)) record.issues.push({ type: 'duplicate-id', raw: record.id });
    seenIds.add(record.id);
    if (record.data.number) { const key = `${record.data.program}:${record.data.number}`; if (seenNumbers.has(key)) record.issues.push({ type: 'duplicate-number', raw: key }); seenNumbers.add(key); }
  }
  const stats = [...new Set(records.map((r) => r.data.program))].map((program) => {
    const rows = records.filter((r) => r.data.program === program);
    const dates = rows.map((r) => r.data.airDate).filter(Boolean).sort();
    const coverage = Object.fromEntries(ROLES.map((role) => [role, rows.filter((r) => r.data.cast?.[role]?.length).length]));
    return { program, episodes: rows.length, regular: rows.filter((r) => r.data.kind !== 'special').length, special: rows.filter((r) => r.data.kind === 'special').length,
      start: dates[0], end: dates.at(-1), coverage, anyPeople: rows.filter((r) => ROLES.some((role) => r.data.cast?.[role]?.length)).length,
      collective: rows.filter((r) => r.data.cast?.note).length, explicitTitles: 0, withMedia: rows.filter((r) => r.data.media.length).length, media: rows.reduce((n,r) => n + r.data.media.length, 0),
      multiMedia: rows.filter((r) => r.data.media.length > 1).map((r) => r.id), anomalies: rows.filter((r) => r.issues.length).length,
      matchedMemberReferences: rows.reduce((n,r) => n + ROLES.flatMap(role=>r.data.cast?.[role]??[]).filter(p=>p.type==='member').length,0),
      unresolvedNames: rows.flatMap(r=>ROLES.flatMap(role=>r.data.cast?.[role]??[]).filter(p=>p.type==='unresolved').map(p=>({id:r.id,name:p.name}))),
      missingPeople: rows.filter(r=>!ROLES.some(role=>r.data.cast?.[role]?.length)&&!r.data.cast?.note).map(r=>r.id),
      missingMedia: rows.filter(r=>!r.data.media.length).map(r=>r.id) };
  });
  return { version: 1, files, stats, records, globalIssues, totals: { episodes: records.length, media: records.reduce((n,r) => n + r.data.media.length, 0) } };
}
export function readMembers(root) {
  return fs.readdirSync(root).filter((f) => f.endsWith('.md')).map((file) => ({ id: path.basename(file, '.md'), data: YAML.parse(fs.readFileSync(path.join(root,file),'utf8').match(/^---\n([\s\S]*?)\n---/)[1]) }));
}
