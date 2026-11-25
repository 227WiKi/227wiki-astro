/** Rebuild deterministic Web collections from the adjacent legacy Wiki. Default: audit only. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { markdownToMdast } from "satteri";
import { readMembers } from "./lib/radio-legacy.mjs";
import { assertWebReferences, webMediaPlatform } from "../src/lib/web.ts";
import { webArchiveSchema, webEpisodeSchema, webProgramSchema } from "../src/lib/web-schema.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const legacy = path.resolve(root, "../227WiKi/docs/personal-bangumi/KawaseUta");
const text = (node) => node.value ?? node.children?.map(text).join("") ?? "";
const linksIn = (node) => node.type === "link" ? [node] : node.children?.flatMap(linksIn) ?? [];
const versions = ["CC中字", "CC机翻", "中字", "机翻", "生肉"];
const sourceDate = (value) => {
  const date = /(\d{4})年(\d{1,2})月(\d{1,2})日/u.exec(value);
  if (!date) throw new Error(`Unrecognized date: ${value}`);
  return `${date[1]}-${date[2].padStart(2, "0")}-${date[3].padStart(2, "0")}`;
};

function media(url, sourceLabel) {
  const version = versions.find((value) => sourceLabel === value || sourceLabel.endsWith(` ${value}`));
  const label = version ? sourceLabel.slice(0, -version.length).trimEnd() : sourceLabel;
  return { platform: webMediaPlatform(url), url, ...(version && { version }), ...(label && { label }) };
}

export function migrateWeb(sourceRoot, members) {
  const names = new Map(members.flatMap(({ id, data }) => [data.nameJa, data.nameZh].filter(Boolean).map((name) => [name, id])));
  function person(name) {
    const ref = names.get(name);
    return { name, ...(ref && { ref }) };
  }
  const programs = {};
  const episodes = {};
  const archives = {};
  const audit = {};
  const add = (collection, id, data) => {
    if (Object.hasOwn(collection, id)) throw new Error(`Duplicate source identity ${id}`);
    collection[id] = data;
  };
  for (const id of ["sitakke-utakke", "utakata-radio"]) {
    const source = fs.readFileSync(path.join(sourceRoot, `${id}.md`), "utf8");
    const field = (label) => source.match(new RegExp(`<b>${label}:</b> ([^\\n]+)`))?.[1].trim();
    const { children } = markdownToMdast(source);
    const runs = [];
    let heading;
    let section = 0;
    let excluded = 0;
    for (const node of children) {
      if (node.type === "heading" && node.depth === 2) heading = text(node);
      if (node.type === "html") {
        excluded += [...node.value.matchAll(/<!--[\s\S]*?-->/g)].flatMap(([comment]) => [...comment.matchAll(/\]\(https?:\/\/[^)]+\)/g)]).length;
      }
      if (node.type !== "table") continue;
      const headers = node.children[0].children.map(text);
      const special = headers.join("|") === "放送日|出演|链接";
      if (!special && headers.join("|") !== "集数|放送日|嘉宾|链接") throw new Error(`Unexpected ${id} columns: ${headers}`);
      const run = id === "sitakke-utakke" ? ["sitakke", "special", "utakke"][section] : undefined;
      if (!heading || (id === "sitakke-utakke" && !run) || (id === "utakata-radio" && section !== 0) || (special !== (run === "special"))) {
        throw new Error(`Unexpected ${id} section: ${heading}`);
      }
      section++;
      const entries = [];
      for (const row of node.children.slice(1)) {
        const cells = row.children.map((cell) => text(cell).trim());
        const date = sourceDate(cells[special ? 0 : 1]);
        const number = special ? undefined : Number(cells[0]);
        const sourcePeople = cells[special ? 1 : 2];
        const people = sourcePeople ? sourcePeople.split("、").map((raw) => {
          const substitute = raw.endsWith("（代演）");
          return { ...person(substitute ? raw.slice(0, -4) : raw), role: special ? "participant" : substitute ? "substitute" : "guest" };
        }) : [];
        const key = [id, run, special ? date : String(number).padStart(2, "0")].filter(Boolean).join("-");
        const entry = { program: id, ...(run && { run }), ...(special ? { kind: "special", numberLabel: "SP" } : { number }), date, people, mediaLinks: linksIn(row).map((link) => media(link.url, text(link))) };
        add(episodes, key, entry);
        entries.push(entry);
      }
      if (run) {
        const dates = entries.map((entry) => entry.date).sort();
        runs.push({ id: run, title: heading,
          shortTitle: heading.replace(/^河瀬詩の[“「]|[”」]$/gu, ""),
          ...(special && { kind: "special" }),
          startDate: dates[0],
        });
      }
    }
    if (section !== (id === "sitakke-utakke" ? 3 : 1)) throw new Error(`Missing ${id} tables`);
    const startDate = sourceDate(field("放送期间"));
    const image = source.match(/!\[封面\]\(\/assets\/([^).]+)\.[a-z]+\)/)?.[1];
    programs[id] = {
      title: field("节目名称"), titleZh: field("节目译名"), kind: "program",
      member: person(field("出演")), startDate, platforms: field("播放平台").split(" / "),
      ...(field("放送时间") && { schedule: field("放送时间") }),
      ...(field("节目状态") && { statusLabel: field("节目状态") }),
      ...(image && { image: `programs/web/${image}.webp` }),
      runs,
    };
    const own = Object.values(episodes).filter((entry) => entry.program === id);
    audit[id] = { numbered: own.filter((entry) => entry.number !== undefined).length, specials: own.filter((entry) => entry.kind === "special").length, excluded };
  }

  const source = fs.readFileSync(path.join(sourceRoot, "uta-matsuri.md"), "utf8");
  const sections = [...source.matchAll(/^## (\d{4})年\s*$([\s\S]*?)(?=^## \d{4}年|$(?![\s\S]))/gm)];
  for (const [, year, section] of sections) {
    const [, title, description] = /^\s*### (.+)\s*\n+([^\n]+)\n/u.exec(section) ?? [];
    if (!title || !description) throw new Error(`Missing birthday archive information for ${year}`);
    const mediaLinks = [...section.matchAll(/^=== "(.+)"[\s\S]*?\]\((https?:\/\/[^)]+)\)/gm)].map(([, label, url]) => media(url, label));
    const date = sourceDate(description);
    const related = Object.entries(episodes).find(([, episode]) => episode.date === date && episode.program === "sitakke-utakke" && episode.mediaLinks.some(({ url }) => mediaLinks.some((link) => link.url === url.replace(/\/$/, ""))));
    add(archives, `uta-matsuri-${year}`, { program: "uta-matsuri", year: Number(year), title, date, description, ...(related && { episode: related[0] }), mediaLinks });
  }
  programs["uta-matsuri"] = {
    title: "河濑诗生日活动", lang: "zh", kind: "archive", member: person("河濑诗"),
    summary: source.match(/^本页面[^\n]+/m)?.[0].replace(/^本页面按照年份收录/, "按年份浏览"),
  };
  audit["uta-matsuri"] = { years: Object.keys(archives).length, media: Object.values(archives).reduce((total, entry) => total + entry.mediaLinks.length, 0) };
  const entries = (data, schema) => Object.entries(data).map(([id, value]) => ({ id, data: schema.parse(value) }));
  assertWebReferences(entries(programs, webProgramSchema), entries(episodes, webEpisodeSchema), entries(archives, webArchiveSchema), members);
  return { programs, episodes, archives, audit };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { programs, episodes, archives, audit } = migrateWeb(legacy, readMembers(path.join(root, "src/content/members")));
  if (process.argv.includes("--write")) {
    for (const [name, data] of Object.entries({ programs, episodes, archives })) {
      fs.writeFileSync(path.join(root, `src/content/web/${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
    }
  }
  console.log(JSON.stringify(audit, null, 2));
}
