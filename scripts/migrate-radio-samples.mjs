/** Review-only by default; --write creates selected new files, never overwrites existing records. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { auditRadioLegacy, readMembers } from './lib/radio-legacy.mjs';
import { radioEpisodeSchema } from '../src/lib/radio-schema.ts';
const root = fileURLToPath(new URL('../', import.meta.url));
const audit = auditRadioLegacy(path.resolve(root,'../227WiKi/docs/radio'),readMembers(path.join(root,'src/content/members')));
export const sampleIds = [
  'warikirenai-065',
  'warikirenai-plus-001','warikirenai-plus-074','warikirenai-plus-075','warikirenai-plus-148',
  'kuraten-016','kuraten-041',
  'fcradio-001','fcradio-015','fcradio-070','fcradio-145','fcradio-225',
  'the-catch-014','the-catch-019','the-catch-021','the-catch-033','the-catch-039','the-catch-044','the-catch-052','the-catch-2019-special','the-catch-2021-special',
];
const result={created:[],preserved:[],blocked:[]};
for(const id of sampleIds){
  const record=audit.records.find(r=>r.id===id);
  if(!record||record.issues.length){result.blocked.push(id);continue;}
  const file=path.join(root,`src/content/radio/episodes/${id}.md`);
  if(fs.existsSync(file)){result.preserved.push(id);continue;}
  radioEpisodeSchema.parse(record.data);
  if(process.argv.includes('--write')) {
    const doc=new YAML.Document(record.data);
    const date=doc.createNode(record.data.airDate); date.type='QUOTE_DOUBLE'; doc.set('airDate',date);
    fs.writeFileSync(file,`---\n${doc.toString({lineWidth:0})}---\n`);
  }
  result.created.push(id);
}
console.log(JSON.stringify(result,null,2));
if(result.blocked.length)process.exitCode=1;
