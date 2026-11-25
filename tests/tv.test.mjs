import { episodeStateQuery, matchesProgramEpisode, readEpisodeState, revealProgramEpisode } from "../src/lib/program-episodes.ts";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import YAML from "yaml";
import { tvMediaProvider, episodeMediaLinks } from "../src/lib/tv-media.ts";
import { tvProgramSchema, tvSeasonSchema, tvEpisodeSchema, tvAppearance } from "../src/lib/tv-schema.ts";
import { assertTVReferences, appearanceView, episodeTitle, episodeHref, episodeKey, tvEpisodeFilters, seasonHref, programSeasons, programEpisodes, programEpisodeListing } from "../src/lib/tv.ts";

const program = (id, extra = {}) => ({ id, data: tvProgramSchema.parse({ titleJa: id, summary: "节目简介", startDate: "2020-01-01", format: "character-led", status: "ended", ...extra }) });
const season = (id, parent, number, extra = {}) => ({ id, data: tvSeasonSchema.parse({ program: parent, title: id, number, startDate: "2020-01-01", ...extra }) });
const episode = (id, parent, extra = {}) => ({ id, data: tvEpisodeSchema.parse({ program: parent, airDate: "2020-01-02", ...extra }) });
const appearances = [
  { subject: { type: "member", ref: "m" }, presentation: "live-action" },
  { subject: { type: "character", ref: "c", name: "同名" }, presentation: "virtual" },
  { subject: { type: "person", ref: "p" }, role: "host", presentation: "animation" },
  { subject: { type: "person", name: "嘉宾甲" }, role: "guest", presentation: "live-action" },
  { subject: { type: "person", name: "嘉宾乙" }, role: "special" },
];
const base = () => ({
  programs: [program("virtual", { relatedPrograms: ["real"] }), program("real", { format: "member-led", status: "airing", relatedPrograms: ["virtual"] }), program("hybrid", { format: "mixed" })],
  seasons: [season("s1", "virtual", 1), season("s2", "virtual", 2)],
  episodes: [episode("first", "virtual", { season: "s1", number: 1, seasonNumber: 1 }), episode("second", "virtual", { season: "s2", number: 2, seasonNumber: 1 }), episode("unseasoned", "real", { appearances, appearanceCoverage: "partial" })],
  people: [{ id: "p", data: { name: "主持人" } }], members: [{ id: "m", data: { nameJa: "同名" } }], songs: [{ id: "song" }], liveEvents: [{ id: "2020/live" }],
});

test("TV entities keep optional covers, links, Seasons, titles and broadcasts explicit", () => {
  const data = base();
  assert.doesNotThrow(() => assertTVReferences(data));
  assert.equal(data.programs[0].data.image, undefined);
  assert.equal(data.programs[0].data.officialUrl, undefined);
  assert.equal(data.episodes[2].data.season, undefined);
  assert.equal(data.episodes[2].data.media.length, 0);
  assert.equal(episode("removed", "real", { media: [{ label: "官方视频", kind: "official-video", url: "https://example.com/removed", availability: "unavailable" }] }).data.media[0].availability, "unavailable");
  assert.equal(episodeTitle(data.episodes[0].data), "第 1 集");
  assert.equal(episodeTitle(episode("sp", "real", { kind: "special", numberLabel: "新春SP" }).data), "新春SP");
  assert.equal(episodeTitle(episode("titled", "real", { titleJa: "正式标题", number: 9 }).data), "正式标题");
  assert.deepEqual(episode("unknown", "real").data.appearances, []);
  assert.equal(episode("unknown", "real").data.appearanceCoverage, "unknown");
  assert(!tvEpisodeSchema.safeParse({ program: "real", airDate: "2020-02-30" }).success);
  assert(!tvEpisodeSchema.safeParse({ program: "real", airDate: "2020-01-01", seasonNumber: 1 }).success);
  assert(!tvProgramSchema.safeParse({ ...data.programs[0].data, endDate: "2019-01-01" }).success);
});

test("Program artwork, broadcast schedules and grouped staff remain optional and validated", () => {
  const old = program("legacy").data;
  assert.equal(old.logo, undefined);
  assert.deepEqual(old.broadcastSchedules, []);
  assert.deepEqual(old.staff, []);
  const rich = program("rich", {
    logo: "photo/tv/rich/logo.svg", image: "photo/tv/rich/poster.webp",
    hosts: appearances.slice(0, 1), regulars: appearances.slice(1, 2),
    broadcastSchedules: [{ broadcasters: ["BS11"], weekday: 6, startTime: "23:00", endTime: "23:30" }],
    staff: [{ role: "制作", names: ["制作甲", "制作乙"] }],
  }).data;
  assert.equal(rich.broadcastSchedules[0].timeZone, "Asia/Tokyo");
  assert.deepEqual(rich.staff[0].names, ["制作甲", "制作乙"]);
  for (const path of ["https://example.com/logo.svg", "../logo.svg", "/logo.svg"]) assert(!tvProgramSchema.safeParse({ ...old, logo: path }).success);
  assert(!tvProgramSchema.safeParse({ ...rich, broadcastSchedules: [{ ...rich.broadcastSchedules[0], weekday: 8 }] }).success);
  assert(!tvProgramSchema.safeParse({ ...rich, broadcastSchedules: [{ ...rich.broadcastSchedules[0], startTime: "23:60" }] }).success);
  assert(!tvProgramSchema.safeParse({ ...rich, broadcastSchedules: [{ ...rich.broadcastSchedules[0], startDate: "2020-02-01", endDate: "2020-01-01" }] }).success);
  assert(!tvProgramSchema.safeParse({ ...rich, staff: [{ role: "制作", names: [] }] }).success);
});

test("identity is independent of presentation; only real Member references create Member links", () => {
  const data = base();
  const views = appearances.map((appearance) => appearanceView(tvAppearance.parse(appearance), data.members, data.people));
  assert.equal(views[0].href, "/member/m/");
  assert.equal(views[1].name, views[0].name, "same name never merges identities");
  assert.equal(views[1].type, "22/7 角色");
  assert.equal(views[1].href, undefined);
  assert.equal(views[2].presentation, "动画形态");
  assert.equal(views[2].name, "主持人");
  assert.equal(views[2].href, undefined);
  assert.equal(appearanceView({ ...appearances[2], presentation: "live-action" }, data.members, data.people).presentation, "真人出镜");
  assert.equal(views.filter(({ role }) => role === "嘉宾" || role === "特别出演").length, 2);
  assert(!tvEpisodeSchema.safeParse({ program: "real", airDate: "2020-01-01", appearances }).success, "known appearances need explicit coverage");
});

test("Season order takes priority, with chronological episodes and numeric same-day ties", () => {
  const data = base();
  const special = episode("special", "virtual", { kind: "special", numberLabel: "特番", airDate: "2020-01-03" });
  const early = episode("early", "virtual", { airTime: "22:00", number: 3 });
  const late = episode("late", "virtual", { airTime: "23:00", number: 4 });
  const tenth = episode("tenth", "virtual", { season: "s1", seasonNumber: 10, airDate: "2020-02-03" });
  const secondInFirst = episode("second-in-first", "virtual", { season: "s1", seasonNumber: 2, airDate: "2020-02-03" });
  const episodes = [...data.episodes, tenth, special, late, secondInFirst, early];
  assert.deepEqual(programEpisodes(episodes, "virtual", data.seasons).map(({ id }) => id), ["first", "second-in-first", "tenth", "second", "early", "late", "special"]);
  assert.deepEqual(programEpisodes([...episodes].reverse(), "virtual", data.seasons), programEpisodes(episodes, "virtual", data.seasons));
  const empty = season("empty", "virtual", 3);
  assert.equal(programSeasons([...data.seasons, empty], "virtual").length, 3);
  assert.equal(episodes.filter(({ data }) => data.season === empty.id).length, 0);
  assert.equal(programSeasons(data.seasons, "real").length, 0);
});

test("reference checks reject missing or cross-program targets without guessing from names", () => {
  for (const mutate of [
    (d) => d.programs[0].data.relatedPrograms.push("missing"),
    (d) => d.seasons[0].data.program = "missing",
    (d) => d.seasons[1].data.number = 1,
    (d) => d.episodes[0].data.program = "missing",
    (d) => d.episodes[2].data.season = "s1",
    (d) => d.episodes[2].data.appearances[0].subject.ref = "missing",
    (d) => d.episodes[2].data.appearances[2].subject.ref = "missing",
    (d) => d.episodes[0].data.relatedEntities = [{ type: "song", ref: "missing" }],
    (d) => d.episodes[0].data.relatedEntities = [{ type: "live-event", ref: "missing" }],
    (d) => d.episodes[1].data.number = 1,
    (d) => d.episodes[0].data.airDate = "2019-01-01",
  ]) {
    const data = base(); mutate(data); assert.throws(() => assertTVReferences(data));
  }
  const data = base();
  data.episodes[0].data.relatedEntities = [{ type: "song", ref: "song" }, { type: "live-event", ref: "2020/live" }];
  assert.doesNotThrow(() => assertTVReferences(data));
});

test("browser search combines season, Unicode query and type without losing any episode", () => {
  const entries = [
    episode("first", "virtual", { season: "s1", number: 1, numberLabel: "#1", titleJa: "声優の挑戦", titleZh: "成员挑战", summary: "MC 特别企划", segments: [{ title: "アイドル講座" }] }),
    episode("second", "virtual", { season: "s2", seasonNumber: 1, kind: "special", numberLabel: "新春SP" }),
    episode("unseasoned", "virtual", { kind: "special" }),
  ];
  const keys = entries.map(episodeKey);
  const filters = tvEpisodeFilters([season("s1", "virtual", 1), season("s2", "virtual", 2)], entries);
  const read = (params = {}) => readEpisodeState(new URLSearchParams(params), filters);
  const find = (params) => keys.filter((key) => matchesProgramEpisode(key, read(params))).map(({ id }) => id);
  assert.deepEqual(find({ q: "1" }), ["first", "second"]);
  for (const q of ["＃１", "声優", "成员", "mc", "アイドル講座", "ＭＣ　特别", entries[0].data.airDate + " MC"]) assert.deepEqual(find({ q }), ["first"]);
  assert.deepEqual(find({ season: "s1", q: "MC", type: "regular" }), ["first"]);
  assert.deepEqual(find({ season: "s2", q: "MC", type: "regular" }), []);
  assert.deepEqual(find({ season: "s2", type: "special" }), ["second"]);
  assert.deepEqual(find({ q: "SP", type: "special" }), ["second", "unseasoned"]);
  assert.deepEqual(find({ season: "unseasoned", type: "special" }), ["unseasoned"]);
  const state = read({ season: "s2", q: "MC 日本語", type: "special" });
  assert.deepEqual(readEpisodeState(new URLSearchParams(episodeStateQuery(state, filters)), filters), state);
  assert.deepEqual(read({ season: "missing", type: "bad" }), read());
  const many = Array.from({ length: 227 }, (_, i) => episodeKey(episode(`ep-${i}`, "real", { number: i + 1 })));
  assert.equal(many.filter((key) => matchesProgramEpisode(key, read())).length, 227);
  assert.equal(new Set(many.map(({ id }) => id)).size, 227);
});

test("stable deep links reveal exact identities across seasons and clear only conflicting filters", () => {
  const data = base();
  const keys = data.episodes.map(episodeKey);
  const filters = tvEpisodeFilters(data.seasons, data.episodes);
  const read = (params) => readEpisodeState(new URLSearchParams(params), filters);
  const state = read({ season: "s1", type: "special", q: "no match" });
  const reveal = (state, hash) => revealProgramEpisode(state, hash, keys, filters, "season");
  const result = reveal(state, "#episode-second");
  assert.deepEqual(result, { target: "second", state: read({ season: "s2" }) });
  assert(matchesProgramEpisode(keys[1], result.state));
  const compatible = reveal(read({ season: "s1", type: "regular", q: "2" }), "#episode-second");
  assert.deepEqual(compatible.state, read({ season: "s2", type: "regular", q: "2" }));
  assert.equal(reveal(state, "#episode-missing").target, undefined);
  assert.equal(reveal(state, "#%malformed").target, undefined);
  assert.equal(reveal(state, "#episode-unseasoned").state.filters.season, "unseasoned");
  assert.equal(episodeHref(data.episodes[1]), "/tv/virtual/episodes/#episode-second");
  assert.equal(seasonHref(data.seasons[1]), "/tv/virtual/episodes/?season=s2");
  assert.deepEqual(state, read({ season: "s1", type: "special", q: "no match" }));
});

test("real sample collections keep three independent Programs and verified identity forms", () => {
  const read = (dir) => fs.readdirSync(dir).filter((file) => /\.(md|yaml)$/.test(file)).map((file) => {
    const text = fs.readFileSync(`${dir}/${file}`, "utf8");
    return { id: file.replace(/\.(md|yaml)$/, ""), data: YAML.parse(file.endsWith(".md") ? text.match(/^---\n([\s\S]*?)\n---/)[1] : text) };
  });
  const programs = read("src/content/tv/programs").map((e) => ({ ...e, data: tvProgramSchema.parse(e.data) }));
  const seasons = read("src/content/tv/seasons").map((e) => ({ ...e, data: tvSeasonSchema.parse(e.data) }));
  const episodes = read("src/content/tv/episodes").map((e) => ({ ...e, data: tvEpisodeSchema.parse(e.data) }));
  const people = read("src/content/tv/people");
  assertTVReferences({ programs, seasons, episodes, people, members: read("src/content/members") });
  assert.equal(programs.length, 3);
  for (const program of programs) assert(episodes.some(({ data }) => data.program === program.id));
  assert(programs.some(({ data }) => data.status === "airing"));
  assert(programs.some(({ data }) => data.status === "ended"));
  assert.equal(programSeasons(seasons, "kenzanchu").length, 0);
  assert(programSeasons(seasons, "keisanchu").length >= 2);
  assert(episodes.find(({ id }) => id === "keisanchu-s2-001").data.appearances.some(({ subject }) => subject.type === "character"));
  assert(episodes.find(({ id }) => id === "kenzanchu-001").data.appearances.some(({ subject, presentation }) => subject.type === "person" && presentation === "animation"));
  assert(episodes.find(({ id }) => id === "keisangai-s1-001").data.appearances.some(({ subject, presentation }) => subject.type === "member" && presentation === "live-action"));
});

test("Keisanchu migration preserves every legacy row, exact part URL and existing cast data", () => {
  const audit = JSON.parse(fs.readFileSync('docs/migration/keisanchu-audit.json', 'utf8'));
  const episodes = audit.records.filter(({ type }) => type === 'episode');
  const extras = audit.records.filter(({ type }) => type === 'extra');
  assert.deepEqual(audit.stats.seasons.map(({ episodes }) => episodes), [78, 41, 52, 51, 53]);
  assert.equal(episodes.length, 275);
  assert.equal(extras.length, 9);
  const ids = fs.readdirSync('src/content/tv/episodes').filter((file) => file.startsWith('keisanchu-')).map((file) => file.replace(/\.md$/, '')).sort();
  assert.deepEqual(ids, episodes.map(({ id }) => id).sort());
  const bodies = new Map();
  for (const record of audit.records) {
    const file = fs.readFileSync(record.target, 'utf8');
    if (record.type === 'extra') {
      const data = tvSeasonSchema.parse(YAML.parse(file.match(/^---\n([\s\S]*?)\n---/)[1]));
      const id = record.anchor.split('-content-')[1];
      const extra = data.extras.find((entry) => entry.id === id);
      assert.equal(extra?.title, record.titleZh);
      assert(extra.media.some(({ url }) => url === record.url), `${record.source}:${record.line}: bonus video lost`);
      continue;
    }
    const data = tvEpisodeSchema.parse(YAML.parse(file.match(/^---\n([\s\S]*?)\n---/)[1]));
    bodies.set(record.id, data);
    assert.equal(data.titleZh, record.titleZh);
    assert.equal(data.airDate, record.airDate);
    assert.equal(data.kind, record.kind);
    assert(data.media.some(({ url, kind }) => url === record.url && kind === 'watch'), `${record.id}: exact video or p= parameter lost`);
    assert.equal(data.season, `keisanchu-season-${record.source.match(/\d/)[0]}`);
    if (!record.preserved) assert.deepEqual(data.appearances, [], 'no cast inference from names or program defaults');
  }
  assert.equal(episodes.filter(({ kind }) => kind === 'special').length, 2);
  assert.equal(bodies.get('keisanchu-s2-040').seasonNumber, undefined, 'New Year special is not an invented official episode 40');
  assert.equal(bodies.get('keisanchu-s2-promo-sp').airDate, '2020-03-27');
  assert(bodies.get('keisanchu-s2-001').appearances.some(({ subject }) => subject.type === 'character'));
  assert(bodies.get('keisanchu-s3-001').segments.length > 0);
  assert(episodes.some(({ id }) => bodies.get(id).media.some(({ availability }) => availability === 'unknown')));
});

test("undated bonus videos share filters and stable anchors without becoming dated broadcasts", () => {
  const seasons = [season("s1", "virtual", 1, { extras: [{ id: "bonus", title: "幕后花絮", media: [{ label: "字幕版", url: "https://www.bilibili.com/video/BV13V411Z7Pj", kind: "watch", availability: "unknown" }] }] })];
  const broadcasts = [episode("first", "virtual", { season: "s1" })];
  const entries = programEpisodeListing(broadcasts, "virtual", seasons);
  assert.deepEqual(entries.map(({ id }) => id), ["first", "bonus"]);
  assert.equal(entries[1].data.airDate, undefined);
  assert.equal(entries[1].data.kind, "extra");
  const keys = entries.map(episodeKey);
  const filters = tvEpisodeFilters(seasons, entries);
  const read = (params) => readEpisodeState(new URLSearchParams(params), filters);
  const state = read({ season: "s1", type: "extra", q: "幕后" });
  assert.deepEqual(keys.filter((key) => matchesProgramEpisode(key, state)).map(({ id }) => id), ["bonus"]);
  assert.deepEqual(readEpisodeState(new URLSearchParams(episodeStateQuery(state, filters)), filters), state);
  const reveal = (state, hash) => revealProgramEpisode(state, hash, keys, filters, "season");
  assert.equal(reveal(read({ type: "regular", q: "missing" }), "#season-s1-content-bonus").target, "bonus");
  assert.equal(reveal(state, "#episode-bonus").target, "bonus");
  const collision = structuredClone(seasons);
  collision[0].data.extras[0].id = "first";
  assert.throws(() => assertTVReferences({ programs: [program("virtual")], episodes: broadcasts, seasons: collision, people: [], members: [] }), /Duplicate TV entity ID/);
});


test("video platform identity uses exact parsed hosts, never labels or URL substrings", () => {
  for (const host of ["bilibili.com", "www.bilibili.com", "m.bilibili.com", "b23.tv"]) assert.equal(tvMediaProvider(`https://${host}/video/test`), "bilibili");
  for (const host of ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtube-nocookie.com"]) assert.equal(tvMediaProvider(`https://${host}/watch?v=test`), "youtube");
  for (const url of ["https://youtube.com.evil.test/watch", "https://youtube.com@evil.test/watch", "https://evil.test/youtube.com", "https://evil.test/?host=bilibili.com", "https://user:pass@www.youtube.com/watch", "https://www.youtube.com:8443/watch", "javascript:youtube.com", "not a URL"]) assert.equal(tvMediaProvider(url), "external");
});

test("video actions preserve exact multi-platform URLs and distinguish states and same-platform entries", () => {
  const media = (url, availability = "available", label = "字幕版") => ({ url, availability, label, kind: "watch" });
  const inputs = [media("https://www.bilibili.com/video/BV1Rz4y1w7sq/?p=8"), media("https://www.youtube.com/watch?v=first", "available", "Bilibili 字幕版"), media("https://www.bilibili.com/video/BV1Rz4y1w7sq/?p=9", "unknown"), media("https://example.com/episode", "unknown"), media("https://youtu.be/removed", "unavailable")];
  const before = structuredClone(inputs);
  const links = episodeMediaLinks(inputs, "第1回");
  assert.deepEqual(links.map(({ url }) => url), inputs.slice(0, 4).map(({ url }) => url));
  assert.deepEqual(links.map(({ provider }) => provider), ["bilibili", "youtube", "bilibili", "external"]);
  assert.match(links[0].accessibleName, /观看第1回/);
  assert.match(links[1].accessibleName, /YouTube/);
  assert(!links[2].accessibleName.includes("观看"));
  assert.match(links[2].accessibleName, /视频页面/);
  assert.match(links[0].accessibleName, /链接 1/);
  assert.match(links[2].accessibleName, /链接 2/);
  assert.equal(new Set(links.map(({ accessibleName }) => accessibleName)).size, links.length);
  assert.deepEqual(episodeMediaLinks([], "第1回"), []);
  assert.deepEqual(episodeMediaLinks([inputs.at(-1)], "第1回"), []);
  assert.deepEqual(inputs, before);
});
