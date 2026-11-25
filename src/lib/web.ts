import { episodeAnchor, episodeSearchText, type ProgramEpisodeKey } from "./program-episodes.ts";
import type { WebArchive, WebEpisode, WebMedia, WebPerson, WebProgram } from "./web-schema.ts";

type Entry<T> = { id: string; data: T };
export type WebMember = Entry<{ nameJa: string; nameZh?: string }>;
export type WebProgramEntry = Entry<WebProgram>;
export type WebEpisodeEntry = Entry<WebEpisode>;
export type WebArchiveEntry = Entry<WebArchive>;

export const webHref = (id: string) => `/web/${id}/`;
export const webEpisodeIndexHref = (id: string) => `${webHref(id)}episodes/`;
export const webEpisodeHref = ({ id, data }: WebEpisodeEntry) => `${webEpisodeIndexHref(data.program)}#${episodeAnchor(id)}`;
export const webEpisodeNumber = ({ kind, number, numberLabel, title }: WebEpisode) =>
  numberLabel ?? (number !== undefined ? `第${number}回` : kind === "special" ? "SP" : title ?? "");
export const webRunLabel = (run: WebProgram["runs"][number]) => run.title ?? run.shortTitle ?? (run.kind === "special" ? "特别篇" : run.id);
export const webPeopleRoles = { guest: "嘉宾", substitute: "代演", participant: "出演" } as const;

const platformHosts = {
  bilibili: ["bilibili.com", "www.bilibili.com", "m.bilibili.com", "b23.tv"],
  youtube: ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"],
  openrec: ["openrec.tv", "www.openrec.tv"],
  niconico: ["nicovideo.jp", "www.nicovideo.jp", "live.nicovideo.jp", "ch.nicovideo.jp", "nicochannel.jp"],
};
const platformNames: Record<WebMedia["platform"], string> = { bilibili: "Bilibili", youtube: "YouTube", openrec: "OPENREC", niconico: "Niconico", external: "视频平台" };

export function webMediaPlatform(url: string): WebMedia["platform"] {
  const { hostname } = new URL(url);
  for (const [platform, hosts] of Object.entries(platformHosts)) {
    if (hosts.includes(hostname)) return platform as keyof typeof platformHosts;
  }
  return "external";
}

export function webMediaLinks(media: readonly WebMedia[], title: string) {
  const comparableTitle = (label: string) => label.replace(/[。.]$/u, "");
  const counts = new Map<WebMedia["platform"], number>();
  const seen = new Map<WebMedia["platform"], number>();
  for (const { platform } of media) counts.set(platform, (counts.get(platform) ?? 0) + 1);
  return media.map((link) => {
    const index = (seen.get(link.platform) ?? 0) + 1;
    seen.set(link.platform, index);
    const details = [link.label, link.version].filter(Boolean).join(" ");
    const repeated = (counts.get(link.platform) ?? 0) > 1;
    return {
      ...link, provider: link.platform,
      visibleLabel: repeated ? [link.label && comparableTitle(link.label) !== comparableTitle(title) ? link.label : undefined, link.version].filter(Boolean).join(" ") || `链接 ${index}` : undefined,
      accessibleName: [`在 ${platformNames[link.platform]} 打开${title}`, details, repeated && `链接 ${index}`].filter(Boolean).join("，"),
    };
  });
}

export function webPerson({ name, ref }: WebPerson, members: readonly WebMember[]) {
  const member = ref && members.find(({ id }) => id === ref);
  return { name, href: member ? `/member/${member.id}/` : undefined, aliases: member ? [member.data.nameJa, member.data.nameZh] : [] };
}

export function webEpisodeKey({ id, data }: WebEpisodeEntry, members: readonly WebMember[]): ProgramEpisodeKey {
  return {
    id,
    filters: { run: data.run ?? "all", year: data.date?.slice(0, 4) ?? "" },
    date: data.date,
    search: episodeSearchText([
      data.number, webEpisodeNumber(data), data.title,
      ...data.people.flatMap((person) => [person.name, ...webPerson(person, members).aliases, webPeopleRoles[person.role]]),
    ]),
  };
}

export function assertWebReferences(programs: WebProgramEntry[], episodes: WebEpisodeEntry[], archives: WebArchiveEntry[], members: readonly WebMember[]) {
  const byProgram = new Map(programs.map((entry) => [entry.id, entry.data]));
  const byEpisode = new Map(episodes.map((entry) => [entry.id, entry.data]));
  const memberIds = new Set(members.map(({ id }) => id));
  const checkPerson = (person: WebPerson, context: string) => {
    if (person.ref && !memberIds.has(person.ref)) throw new Error(`${context}: unknown Member ${person.ref}`);
  };
  const checkMedia = (media: WebMedia[], context: string) => {
    const seen = new Set<string>();
    for (const { platform, url } of media) {
      if (seen.has(url)) throw new Error(`${context}: duplicate media URL ${url}`);
      if (platform !== webMediaPlatform(url)) throw new Error(`${context}: media platform does not match URL ${url}`);
      seen.add(url);
    }
  };
  for (const { id, data } of programs) {
    if (data.member) checkPerson(data.member, id);
    if (data.kind === "archive" && data.runs.length) throw new Error(`${id}: archive cannot have runs`);
    const runIds = new Set<string>();
    for (const run of data.runs) {
      if (runIds.has(run.id)) throw new Error(`${id}: duplicate run ${run.id}`);
      runIds.add(run.id);
      if (run.host) checkPerson(run.host, id);
      const count = episodes.filter(({ data }) => data.program === id && data.run === run.id).length;
      if (run.episodeCount !== undefined && count !== run.episodeCount) throw new Error(`${id}: invalid count for ${run.id}`);
    }
  }
  const numbers = new Set<string>();
  for (const { id, data } of episodes) {
    const program = byProgram.get(data.program);
    if (program?.kind !== "program") throw new Error(`${id}: unknown regular program ${data.program}`);
    const run = program.runs.find(({ id }) => id === data.run);
    if ((program.runs.length || data.run) && !run) throw new Error(`${id}: unknown run ${data.run}`);
    if (run && run.kind !== data.kind) throw new Error(`${id}: run and episode types differ`);
    if (data.number !== undefined) {
      const key = `${data.program}/${data.run ?? ""}/${data.number}`;
      if (numbers.has(key)) throw new Error(`${id}: duplicate episode number ${key}`);
      numbers.add(key);
    }
    data.people.forEach((person) => checkPerson(person, id));
    checkMedia(data.mediaLinks, id);
  }
  const years = new Set<string>();
  for (const { id, data } of archives) {
    if (byProgram.get(data.program)?.kind !== "archive") throw new Error(`${id}: unknown archive program ${data.program}`);
    const year = `${data.program}/${data.year}`;
    if (years.has(year) || data.date && Number(data.date.slice(0, 4)) !== data.year) throw new Error(`${id}: invalid archive year`);
    years.add(year);
    if (data.episode && !byEpisode.has(data.episode)) throw new Error(`${id}: unknown episode ${data.episode}`);
    checkMedia(data.mediaLinks, id);
  }
}
