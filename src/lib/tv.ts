import { episodeAnchor, episodeSearchText, type EpisodeFilter, type ProgramEpisodeKey } from "./program-episodes.ts";
import type { TVProgram, TVSeason, TVEpisode, TVPerson, TVAppearance } from "./tv-schema";

export type ProgramEntry = { id: string; data: TVProgram };
export type SeasonEntry = { id: string; data: TVSeason };
export type EpisodeEntry = { id: string; data: TVEpisode };
export type EpisodeListingData = Pick<TVEpisode, "program" | "season" | "number" | "seasonNumber" | "numberLabel" | "titleJa" | "titleZh" | "summary" | "media"> & {
  kind: TVEpisode["kind"] | "extra";
  airDate?: string;
  segments?: TVEpisode["segments"];
};
export type EpisodeListingEntry = { id: string; data: EpisodeListingData };
export type PersonEntry = { id: string; data: TVPerson };
export type MemberEntry = { id: string; data: { nameJa: string } };

export const programHref = (id: string) => `/tv/${id}/`;
export const episodeIndexHref = (id: string) => `/tv/${id}/episodes/`;
export const seasonHref = (season: SeasonEntry) => `${episodeIndexHref(season.data.program)}?season=${season.id}`;
export { episodeAnchor };
export const extraLegacyAnchor = (season: string, id: string) => `season-${season}-content-${id}`;
export const episodeHref = (episode: EpisodeEntry) => `${episodeIndexHref(episode.data.program)}#${episodeAnchor(episode.id)}`;
export const formatLabels = { "character-led": "虚拟角色综艺", "member-led": "真人成员综艺", mixed: "混合形式综艺" };
export const statusLabels = { airing: "播出中", ended: "已完结", hiatus: "暂停播出", announced: "待播出", unknown: "播出状态未定" };
export const presentationLabels = { virtual: "虚拟出镜", "live-action": "真人出镜", animation: "动画形态", voice: "声音出演", "still-image": "静态形象", mixed: "混合出镜" };
export const roleLabels = { host: "主持人", regular: "常驻出演", guest: "嘉宾", special: "特别出演", participant: "参与者" };
export const subjectLabels = { member: "22/7 成员", character: "22/7 角色", person: "人物" };

export function seasonLabel(season: SeasonEntry): string {
  const number = season.data.number;
  const numerals = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  return number === undefined ? season.data.title : `第${numerals[number] ?? number}季`;
}
export function episodeNumber(data: EpisodeListingData): string {
  return data.numberLabel ?? (data.number !== undefined ? `第 ${data.number} 集` : data.seasonNumber !== undefined ? `本季第 ${data.seasonNumber} 集` : data.kind === "special" ? "SP" : data.kind === "extra" ? "番外" : data.airDate ?? "剧集");
}
export function episodeTitle(data: EpisodeListingData): string {
  return data.titleJa ?? data.titleZh ?? episodeNumber(data);
}
/** Earliest broadcast, then explicit time, then numbering and stable ID; never input order. */
export function sortEpisodes(episodes: readonly EpisodeEntry[]): EpisodeEntry[] {
  return [...episodes].sort((a, b) => a.data.airDate.localeCompare(b.data.airDate)
    || (a.data.airTime ?? "").localeCompare(b.data.airTime ?? "")
    || (a.data.seasonNumber ?? a.data.number ?? Infinity) - (b.data.seasonNumber ?? b.data.number ?? Infinity)
    || a.id.localeCompare(b.id));
}
/** Keep each Season together, then follow its broadcast chronology and numeric ties. */
export function programEpisodes(episodes: readonly EpisodeEntry[], program: string, seasons: readonly SeasonEntry[] = []) {
  const ownSeasons = programSeasons(seasons, program);
  const order = new Map(ownSeasons.map(({ id }, index) => [id, index]));
  return sortEpisodes(episodes.filter(({ data }) => data.program === program)).sort((a, b) =>
    (order.get(a.data.season ?? "") ?? ownSeasons.length) - (order.get(b.data.season ?? "") ?? ownSeasons.length));
}
export function programSeasons(seasons: readonly SeasonEntry[], program: string) {
  return seasons.filter(({ data }) => data.program === program).sort((a, b) => a.data.startDate.localeCompare(b.data.startDate) || (a.data.number ?? Infinity) - (b.data.number ?? Infinity) || a.id.localeCompare(b.id));
}
/** Undated bonus videos join their own season without inventing broadcast dates. */
export function programEpisodeListing(episodes: readonly EpisodeEntry[], program: string, seasons: readonly SeasonEntry[]): EpisodeListingEntry[] {
  const dated = programEpisodes(episodes, program, seasons);
  return [
    ...programSeasons(seasons, program).flatMap((season) => [
      ...dated.filter(({ data }) => data.season === season.id),
      ...season.data.extras.map((extra): EpisodeListingEntry => ({ id: extra.id, data: {
        program, season: season.id, kind: "extra", titleZh: extra.title,
        media: extra.media,
      } })),
    ]),
    ...dated.filter(({ data }) => !data.season),
  ];
}
export function appearanceView(appearance: TVAppearance, members: readonly MemberEntry[], people: readonly PersonEntry[]) {
  const subject = appearance.subject;
  const member = subject.type === "member" && subject.ref ? members.find(({ id }) => id === subject.ref) : undefined;
  const person = subject.type === "person" && subject.ref ? people.find(({ id }) => id === subject.ref) : undefined;
  return {
    name: subject.name ?? member?.data.nameJa ?? person?.data.name ?? "姓名未公开",
    type: subjectLabels[subject.type],
    presentation: appearance.presentation ? presentationLabels[appearance.presentation] : undefined,
    role: appearance.role ? roleLabels[appearance.role] : undefined,
    href: member ? `/member/${member.id}/` : undefined,
  };
}

export interface TVData {
  programs: ProgramEntry[];
  seasons: SeasonEntry[];
  episodes: EpisodeEntry[];
  people: PersonEntry[];
  members: MemberEntry[];
  songs?: { id: string }[];
  liveEvents?: { id: string }[];
}
/** Build-time integrity checks shared by every TV route; no inferred relationships. */
export function assertTVReferences(input: TVData): void {
  const { programs, seasons, episodes, people, members } = input;
  const programMap = new Map(programs.map((entry) => [entry.id, entry]));
  const seasonMap = new Map(seasons.map((entry) => [entry.id, entry]));
  const ids = (entries: readonly { id: string }[]) => new Set(entries.map(({ id }) => id));
  const memberIds = ids(members), personIds = ids(people);
  const extras = seasons.flatMap(({ data }) => data.extras);
  for (const entries of [programs, seasons, episodes, people, [...episodes, ...extras]]) {
    if (ids(entries).size !== entries.length) throw new Error("Duplicate TV entity ID");
    for (const { id } of entries) if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`Invalid TV route ID: ${id}`);
  }
  const checkAppearances = (appearances: TVAppearance[], at: string) => {
    const seen = new Set<string>();
    for (const { subject, presentation, role } of appearances) {
      if (subject.type === "member" && subject.ref && !memberIds.has(subject.ref)) throw new Error(`${at}: unknown Member ${subject.ref}`);
      if (subject.type === "person" && subject.ref && !personIds.has(subject.ref)) throw new Error(`${at}: unknown external person ${subject.ref}`);
      const key = `${subject.type}:${subject.ref ?? subject.name}:${presentation ?? ""}:${role ?? ""}`;
      if (seen.has(key)) throw new Error(`${at}: duplicate appearance ${key}`);
      seen.add(key);
    }
  };
  for (const { id, data } of programs) {
    for (const related of data.relatedPrograms) if (related === id || !programMap.has(related)) throw new Error(`${id}: invalid related Program ${related}`);
    if (new Set(data.relatedPrograms).size !== data.relatedPrograms.length) throw new Error(`${id}: duplicate related Program`);
    checkAppearances([...data.hosts, ...data.regulars], id);
  }
  const seasonNumbers = new Set<string>();
  for (const { id, data } of seasons) {
    const program = programMap.get(data.program);
    if (!program) throw new Error(`${id}: unknown Program ${data.program}`);
    if (data.startDate < program.data.startDate || (program.data.endDate && (data.endDate ?? data.startDate) > program.data.endDate)) throw new Error(`${id}: Season outside Program dates`);
    if (data.number !== undefined) {
      const key = `${data.program}:${data.number}`;
      if (seasonNumbers.has(key)) throw new Error(`${id}: duplicate Season number ${key}`);
      seasonNumbers.add(key);
    }
  }
  const numbers = new Set<string>();
  for (const { id, data } of episodes) {
    const program = programMap.get(data.program);
    if (!program) throw new Error(`${id}: unknown Program ${data.program}`);
    if (data.airDate < program.data.startDate || (program.data.endDate && data.airDate > program.data.endDate)) throw new Error(`${id}: Episode outside Program dates`);
    if (data.season) {
      const season = seasonMap.get(data.season);
      if (!season || season.data.program !== data.program) throw new Error(`${id}: invalid Season ${data.season}`);
      if (data.kind !== "special" && (data.airDate < season.data.startDate || (season.data.endDate && data.airDate > season.data.endDate))) throw new Error(`${id}: Episode outside Season dates`);
    }
    const keys = [
      ...(data.number !== undefined ? [`${data.program}:number:${data.number}`] : []),
      ...(data.seasonNumber !== undefined ? [`${data.season}:number:${data.seasonNumber}`] : []),
    ];
    for (const key of keys) {
      if (numbers.has(key)) throw new Error(`${id}: duplicate Episode number ${key}`);
      numbers.add(key);
    }
    checkAppearances(data.appearances, id);
    for (const related of data.relatedEntities) {
      const targets = related.type === "song" ? input.songs : input.liveEvents;
      if (!targets?.some(({ id }) => id === related.ref)) throw new Error(`${id}: unknown ${related.type} ${related.ref}`);
    }
  }
}

/** Only searchable metadata travels to the client. */
export function episodeKey({ id, data }: EpisodeListingEntry): ProgramEpisodeKey {
  return {
    id, date: data.airDate,
    filters: { season: data.season ?? "unseasoned", type: data.kind },
    ...(data.kind === "extra" && data.season ? { aliases: [extraLegacyAnchor(data.season, id)] } : {}),
    search: episodeSearchText([
      data.number, data.seasonNumber, episodeNumber(data), data.titleJa, data.titleZh, data.summary,
      ...(data.segments ?? []).map(({ title }) => title),
    ]),
  };
}

export function tvEpisodeFilters(seasons: readonly SeasonEntry[], episodes: readonly EpisodeListingEntry[]): EpisodeFilter[] {
  const filters: EpisodeFilter[] = [];
  if (seasons.length) filters.push({ name: "season", label: "季", options: [
    { value: "all", label: "全部" },
    ...seasons.map((season) => ({ value: season.id, label: seasonLabel(season) })),
    ...(episodes.some(({ data }) => !data.season) ? [{ value: "unseasoned", label: "其他剧集" }] : []),
  ] });
  filters.push({ name: "type", label: "类型", options: [
    { value: "all", label: "全部" }, { value: "regular", label: "常规回" }, { value: "special", label: "SP" },
    ...(episodes.some(({ data }) => data.kind === "extra") ? [{ value: "extra", label: "番外" }] : []),
  ] });
  return filters;
}
