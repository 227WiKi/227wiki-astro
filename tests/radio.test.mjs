import { episodeStateQuery, matchesProgramEpisode, readEpisodeState, revealProgramEpisode } from "../src/lib/program-episodes.ts";
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import YAML from 'yaml';
import { radioProgramSchema, radioEpisodeSchema } from '../src/lib/radio-schema.ts';
import { assertRadioReferences, radioHostingLabel, radioProgramEpisodes, radioYears, radioEpisodeKey, radioEpisodeFilters } from '../src/lib/radio.ts';
import { radioMediaLinks, radioMediaProvider } from '../src/lib/radio-media.ts';
const program = (extra={}) => ({id:'show',data:radioProgramSchema.parse({titleJa:'番組',summary:'紹介',startDate:'2019-01-01',endDate:'2020-12-31',status:'ended',...extra})});
const episode = (id, extra={}) => ({id,data:radioEpisodeSchema.parse({program:'show',airDate:'2019-01-02',number:1,...extra})});
const members=[{id:'host',data:{nameJa:'司会者'}}];
const validate=(episodes=[],programs=[program()])=>assertRadioReferences({programs,episodes,members});
test('Radio validates explicit dates, optional artwork and historical hosting without creating Episode defaults',()=>{
 const p=program({hosts:[{people:[{type:'member',ref:'host'}],startDate:'2019-01-01',endDate:'2019-12-31'},{people:[{type:'person',name:'外部司会'}],startDate:'2020-01-01'}]});
 validate([episode('one')],[p]);assert.deepEqual(episode('one').data.cast.hosts,[]);assert.equal(p.data.image,undefined);
 for(const extra of [{airDate:'2019-02-30'},{number:undefined},{media:[{label:'x',url:'javascript:alert(1)',kind:'audio'}]},{media:[{label:'x',url:'https://user:pass@example.com/x',kind:'audio'}]}]) assert(!radioEpisodeSchema.safeParse({...episode('one').data,...extra}).success);
 assert(!radioProgramSchema.safeParse({...p.data,endDate:'2018-01-01'}).success);
 assert(!radioProgramSchema.safeParse({...p.data,hosts:[{people:[{type:'member',ref:'host'}],startDate:'2020-01-01',endDate:'2019-01-01'}]}).success);
 assert.equal(radioEpisodeSchema.parse({...episode('one').data,media:[{label:'x',url:'https://example.com/audio',kind:'audio'}]}).media[0].availability,'unknown');
 // Programs without fixed hosts are shared by different members and are labelled as the group.
 assert.equal(radioHostingLabel(program().data,members),'22/7');assert.equal(radioHostingLabel(program({hosts:[{people:[{type:'member',ref:'host'}]}]}).data,members),'司会者');
});
test('Radio reference and numbering integrity keeps documented resets and revivals distinct',()=>{
 for(const entries of [[episode('one',{program:'missing'})],[episode('one',{cast:{hosts:[{type:'member',ref:'missing'}]}})],[episode('one',{cast:{hosts:[{type:'member',ref:'host'}],guests:[{type:'member',ref:'host'}]}})],[episode('one'),episode('two')],[episode('one'),episode('one',{number:2})],[episode('one',{airDate:'2021-01-01'})]]) assert.throws(()=>validate(entries));
 assert.throws(()=>validate([],[program({relatedPrograms:['missing']})]));
 assert.throws(()=>validate([],[program({hosts:[{people:[{type:'member',ref:'host'}],startDate:'2018-01-01'}]})]));
 validate([episode('one'),episode('reset',{edition:'renewal'}),episode('revival',{number:undefined,numberLabel:'SP',kind:'special',airDate:'2021-01-01'})]);
});
test('Radio combines derived years, Unicode search, people and URL state; anchors override incompatible filters',()=>{
 const episodes=[episode('later',{number:2,airDate:'2020-01-02',titleJa:'新春ラジオ',titleZh:'新春广播',summary:'特别企划',cast:{hosts:[{type:'member',ref:'host'}]}}),episode('first')];
 const sorted=radioProgramEpisodes(episodes,'show');assert.deepEqual(sorted.map(e=>e.id),['first','later']);assert.deepEqual(radioYears(sorted),['2019','2020']);
 const keys=sorted.map(e=>radioEpisodeKey(e,members));
 const filters = radioEpisodeFilters(sorted, members);
 const read = (params = {}) => readEpisodeState(new URLSearchParams(params), filters);
 for (const q of ['２', '新春', 'ラジオ', '广播', '特别企划', '司会者', '2020-01-02']) {
   assert.deepEqual(keys.filter(key => matchesProgramEpisode(key, read({ year: '2020', q }))).map(({ id }) => id), ['later']);
 }
 assert(!matchesProgramEpisode(keys[1], read({ year: '2019', q: '新春' })));
 const state = read({ year: '2020', q: '新春 ラジオ' });
 assert.deepEqual(readEpisodeState(new URLSearchParams(episodeStateQuery(state, filters)), filters), state);
 assert.deepEqual(read({ year: 'unknown' }), read());
 const reveal = (hash) => revealProgramEpisode(read({ year: '2019', q: 'missing' }), hash, keys, filters, 'year');
 assert.deepEqual(reveal('#episode-later'), { target: 'later', state: read({ year: '2020' }) });
 assert.equal(reveal('#episode-%ZZ').target, undefined);
});
test('Radio media retain distinct part URLs, unknown availability and parsed platform identity',()=>{
 const media=[1,2].map(p=>({label:'音声',url:`https://www.bilibili.com/video/BV14U4y137qn/?p=${p}`,kind:'video',availability:'unknown'}));
 const links=radioMediaLinks([...media,{label:'removed',url:'https://example.com/removed',kind:'audio',availability:'unavailable'}],'SP');
 assert.deepEqual(links.map(l=>l.url),media.map(l=>l.url));assert(links.every(l=>l.accessibleName.includes('打开节目页面')));assert.notEqual(links[0].accessibleName,links[1].accessibleName);
 assert.equal(radioMediaProvider('https://bilibili.com.evil.test/x'),'external');assert.equal(radioMediaProvider('https://open.spotify.com/episode/one'),'spotify');assert.equal(radioMediaProvider('not a URL'),'external');
});
test('Radio samples preserve legacy dates, identities and exact part links without publishing fixtures',()=>{
 const read=(folder)=>fs.readdirSync(`src/content/radio/${folder}`).filter(f=>f.endsWith('.md')).map(f=>({id:f.replace(/\.md$/,''),data:YAML.parse(fs.readFileSync(`src/content/radio/${folder}/${f}`,'utf8').match(/^---\n([\s\S]*?)\n---/)[1])}));
 const programs=read('programs').map(p=>({...p,data:radioProgramSchema.parse(p.data)})),episodes=read('episodes').map(e=>({...e,data:radioEpisodeSchema.parse(e.data)}));
 assert.equal(programs.length,5);assert.equal(episodes.length,28);
 assert.deepEqual(episodes.find(e=>e.id==='warikirenai-001').data.cast.performers.map(p=>p.ref),['urara','mei','chiharu']);assert.equal(episodes.find(e=>e.id==='warikirenai-001').data.cast.hosts.length,0);
 assert.equal(episodes.find(e=>e.id==='the-catch-044').data.cast.substitutes[0].ref,'mizuha');assert.equal(episodes.find(e=>e.id==='the-catch-044').data.cast.hosts.length,0);
 assert.equal(episodes.find(e=>e.id==='warikirenai-040').data.airDate,'2018-01-07');
 assert.equal(episodes.find(e=>e.id==='warikirenai-040').data.media[0].url,'https://www.bilibili.com/video/BV1UJ411a7LJ/?p=40');
 assert.equal(episodes.find(e=>e.id==='kuraten-052').data.media.length,0);
 const special=episodes.find(e=>e.id==='kuraten-2021-special').data;assert.equal(special.airDate,'2021-07-09');assert.deepEqual(special.media.map(m=>m.url),['https://www.bilibili.com/video/BV14U4y137qn/?p=2','https://www.bilibili.com/video/BV14U4y137qn/?p=1']);
 assert(episodes.every(e=>e.data.media.every(m=>m.availability==='unknown')));assert(episodes.filter(e=>e.data.program==='kuraten').every(e=>e.data.cast.hosts.length===0));
});

test('legacy audit covers every original table row with role-aware conversion and reviewable anomalies', async()=>{
 const {auditRadioLegacy,readMembers,memberNameMap,resolveLegacyPeople}=await import('../scripts/lib/radio-legacy.mjs');
 const {createHash}=await import('node:crypto');
 const snapshot='tests/fixtures/radio-legacy';
 const allMembers=readMembers('src/content/members');
 const audit=auditRadioLegacy(snapshot,allMembers);
 assert.deepEqual(audit.totals,{episodes:545,media:545});
 assert.deepEqual(audit.stats.map(s=>s.episodes),[65,148,53,225,54]);
 const stored=JSON.parse(fs.readFileSync('docs/migration/radio-legacy-audit.json','utf8'));
 assert.deepEqual(audit,stored);
 for(const file of audit.files)assert.equal(createHash('sha256').update(fs.readFileSync(`${snapshot}/${file.file}`)).digest('hex'),file.sha256);
 const find=id=>audit.records.find(r=>r.id===id);
 for(const r of audit.records)radioEpisodeSchema.parse(r.data);
 assert.deepEqual(find('warikirenai-001').data.cast.performers.map(p=>p.ref),['urara','mei','chiharu']);assert.equal(find('warikirenai-001').data.cast.hosts,undefined);
 assert.deepEqual(find('warikirenai-065').data.cast,{note:'全体成员'});
 assert.equal(find('warikirenai-plus-074').data.cast.guests[0].ref,'nagomi');assert.equal(find('warikirenai-plus-075').data.cast.guests,undefined);assert.equal(find('warikirenai-plus-148').data.cast.hosts.length,6);
 assert.equal(audit.records.filter(r=>r.data.program==='kuraten'&&r.data.cast?.guests?.length).length,12);
 assert(audit.records.filter(r=>r.data.program==='kuraten').every(r=>!r.data.cast?.hosts));
 assert.equal(find('the-catch-014').data.media.length,0);assert.deepEqual(find('the-catch-044').data.cast,{substitutes:[{type:'member',ref:'mizuha'}]});assert.equal(find('the-catch-044').data.note,undefined);
 assert.deepEqual(find('the-catch-021').data.cast.guests.map(p=>p.ref),['chiharu','moe']);assert(!find('the-catch-039').data.cast);
 assert.equal(find('fcradio-067').issues[0].type,'date-in-person');assert.deepEqual(find('fcradio-067').data.cast.performers[1],{type:'unresolved',name:'椎名桜月2022.6.17'});
 assert.equal(audit.globalIssues[0].type,'intro-count-stale');assert.equal(find('fcradio-225').data.airDate,'2026-09-07');
 const map=memberNameMap(allMembers);for(const alias of ['西条和','西條和'])assert.equal(resolveLegacyPeople(alias,map).people[0].ref,'nagomi');
 assert.equal(resolveLegacyPeople('不明な人物',map).people[0].type,'unresolved');assert.equal(resolveLegacyPeople('高辻',map).people[0].type,'unresolved');
 // Repeated conversion is deterministic and every record retains exact original media URLs.
 assert.deepEqual(auditRadioLegacy(snapshot,allMembers),audit);
 for(const r of audit.records){assert.equal(r.explicitTitle,false);assert.deepEqual(r.data.media.map(m=>m.url),[...r.source.raw.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map(m=>m[1]));}
});

test('people filters respect Episode roles, exclude inferred hosts and survive URL/anchor conflicts',()=>{
 const entries=[episode('one',{cast:{performers:[{type:'member',ref:'host'},{type:'unresolved',name:'原始未知姓名'}]}}),episode('two',{number:2,airDate:'2020-01-02',cast:{guests:[{type:'member',ref:'host'}]}}),episode('three',{number:3})];
 const keys=entries.map(e=>radioEpisodeKey(e,members));
 const filters = radioEpisodeFilters(entries, members);
 const read = (params) => readEpisodeState(new URLSearchParams(params), filters);
 const state = read({ year: '2019', q: '１', person: 'performers:host' });
 assert.deepEqual(keys.filter(key => matchesProgramEpisode(key, state)).map(({ id }) => id), ['one']);
 assert(!matchesProgramEpisode(keys[1], read({ person: 'performers:host' })));
 assert(!matchesProgramEpisode(keys[2], read({ person: 'guests:host' })));
 assert.deepEqual(readEpisodeState(new URLSearchParams(episodeStateQuery(state, filters)), filters), state);
 assert.equal(read({ person: 'hosts:missing' }).filters.person, 'all');
 const reveal = (state, hash) => revealProgramEpisode(state, hash, keys, filters, 'year');
 assert.deepEqual(reveal(state, '#episode-two'), { target: 'two', state: read({ year: '2020' }) });
 assert.equal(reveal({ ...state, query: '' }, '#episode-one').state.filters.person, 'performers:host');
 validate(entries);
 assert.throws(()=>validate([episode('unknown',{cast:{performers:[{type:'member',ref:'missing'}]}})]),/unknown Member/);
});

test('same-platform media have distinct visible labels while exact URLs and availability remain unchanged',()=>{
 const media=['正片','歌曲片段'].map((label,index)=>({label:`Bilibili ${label}`,url:`https://www.bilibili.com/video/BV14U4y137qn/?p=${2-index}`,kind:'video',availability:'unknown'}));
 const links=radioMediaLinks(media,'SP');assert.deepEqual(links.map(l=>l.visibleLabel),['正片','歌曲片段']);assert.deepEqual(links.map(l=>l.url),media.map(l=>l.url));assert(links.every(l=>l.availability==='unknown'));
 assert.equal(radioMediaLinks([media[0]],'SP')[0].visibleLabel,undefined);
});
