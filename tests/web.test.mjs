import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { readMembers } from "../scripts/lib/radio-legacy.mjs";
import { migrateWeb } from "../scripts/migrate-web.mjs";
import { webEpisodeSchema, webMediaSchema, webProgramSchema } from "../src/lib/web-schema.ts";
import { assertWebReferences, webEpisodeKey, webMediaLinks, webPerson } from "../src/lib/web.ts";
import { episodeStateQuery, matchesProgramEpisode, readEpisodeState, revealProgramEpisode } from "../src/lib/program-episodes.ts";

const fixtures = new URL("./fixtures/web-legacy/", import.meta.url);
const members = readMembers(new URL("../src/content/members/", import.meta.url).pathname);
const migrated = migrateWeb(fixtures.pathname, members);
const entries = (data, schema) => Object.entries(data).map(([id, value]) => ({ id, data: schema.parse(value) }));

test("published Web collections match all active legacy rows and preserve original media URLs", () => {
  for (const name of ["programs", "episodes", "archives"]) {
    const data = JSON.parse(fs.readFileSync(new URL(`../src/content/web/${name}.json`, import.meta.url), "utf8"));
    assert.deepEqual(data, migrated[name]);
  }
  for (const program of ["sitakke-utakke", "utakata-radio"]) {
    const source = fs.readFileSync(new URL(`${program}.md`, fixtures), "utf8");
    const numbers = (value) => [...value.matchAll(/^\| (\d+) \|/gm)].length;
    const urls = (value) => [...value.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map((match) => match[1]);
    const active = source.replace(/<!--[\s\S]*?-->/g, "");
    const rows = Object.values(migrated.episodes).filter((entry) => entry.program === program);
    assert.equal(rows.filter((entry) => entry.number).length, numbers(active));
    assert.equal(migrated.audit[program].excluded, urls(source).length - urls(active).length);
    assert.deepEqual(rows.flatMap((entry) => entry.mediaLinks.map(({ url }) => url)), urls(active));
  }
  const archiveSource = fs.readFileSync(new URL("uta-matsuri.md", fixtures), "utf8");
  const archives = Object.values(migrated.archives);
  assert.deepEqual(archives.map(({ year }) => year), [...archiveSource.matchAll(/^## (\d{4})年/gm)].map((match) => Number(match[1])));
  assert.deepEqual(archives.flatMap(({ mediaLinks }) => mediaLinks.map(({ url }) => url)), [...archiveSource.matchAll(/\]\((https:\/\/www\.bilibili\.com\/video\/[^)]+)\)/g)].map((match) => match[1]));
  assert.equal(migrated.episodes["utakata-radio-16"].people[0].role, "substitute");
  assert.equal(migrated.episodes["utakata-radio-26"].people[0].ref, undefined);
  assert.equal(migrated.episodes["sitakke-utakke-special-2024-02-08"].kind, "special");
  assert.equal(migrated.episodes["sitakke-utakke-utakke-31"].people[0].name, "3期生全员（桧山依子缺席）");
  assert.equal(webPerson({ name: "其他嘉宾", ref: "missing" }, members).href, undefined);
});

test("Web validates run-scoped numbering, people references and multi-platform media", () => {
  const programs = entries(migrated.programs, webProgramSchema);
  const episodes = entries(migrated.episodes, webEpisodeSchema);
  const first = episodes.find(({ id }) => id === "sitakke-utakke-sitakke-01");
  assert.throws(() => assertWebReferences(programs, [...episodes, { ...first, id: "duplicate" }], [], members), /duplicate episode number/);
  assert.throws(() => assertWebReferences(programs, [{ ...first, data: { ...first.data, run: "missing" } }], [], members), /unknown run/);
  assert.throws(() => assertWebReferences(programs, [{ ...first, data: { ...first.data, people: [{ name: "外部", ref: "missing", role: "guest" }] } }], [], members), /unknown Member/);
  assert.equal(webMediaSchema.safeParse({ platform: "external", url: "javascript:alert(1)" }).success, false);
  const media = [
    { platform: "bilibili", url: "https://www.bilibili.com/video/BV1tW421P7Re/?p=2", version: "生肉" },
    { platform: "youtube", url: "https://www.youtube.com/watch?v=example" },
    { platform: "niconico", url: "https://www.nicovideo.jp/watch/sm123" },
    { platform: "openrec", url: "https://www.openrec.tv/live/example" },
  ].map((value) => webMediaSchema.parse(value));
  assertWebReferences(programs, [{ ...first, data: { ...first.data, mediaLinks: media } }], [], members);
  const links = webMediaLinks(media, "第1回");
  assert.deepEqual(links.map(({ url, provider }) => [url, provider]), media.map(({ url, platform }) => [url, platform]));
  assert(!links[1].accessibleName.includes("生肉"));
  assert.deepEqual(webMediaLinks(migrated.archives["uta-matsuri-2023"].mediaLinks, "河瀬詩のウタまつり♡").map(({ visibleLabel }) => visibleLabel), ["CC中字", "本当はね、"]);
});

test("shared browser searches within a Web run and restores deep links across conflicting filters", () => {
  const filters = [
    { name: "run", label: "时期", defaultValue: "sitakke", options: ["sitakke", "special", "utakke"].map((value) => ({ value, label: value })) },
    { name: "year", label: "年份", options: ["all", "2023", "2024", "2026"].map((value) => ({ value, label: value })) },
  ];
  const state = readEpisodeState(new URLSearchParams("year=2023&q=相川奈央"), filters);
  const keys = entries(migrated.episodes, webEpisodeSchema).map((entry) => webEpisodeKey(entry, members));
  assert.deepEqual(keys.filter((key) => matchesProgramEpisode(key, state)).map(({ id }) => id), ["sitakke-utakke-sitakke-09"]);
  const target = revealProgramEpisode(state, "#episode-sitakke-utakke-utakke-01", keys, filters, "run");
  assert.equal(target.target, "sitakke-utakke-utakke-01");
  assert.deepEqual(target.state, { query: "", filters: { run: "utakke", year: "all" } });
  assert.deepEqual(readEpisodeState(new URLSearchParams(episodeStateQuery(target.state, filters)), filters), target.state);
  const entry = webEpisodeSchema.parse({ program: "show", title: "春の放送", date: "2026-04-01", number: 9 });
  assert(matchesProgramEpisode(webEpisodeKey({ id: "show-09", data: entry }, members), { query: "９ 春の放送 2026-04", filters: {} }));
});
