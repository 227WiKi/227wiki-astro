import { episodeAnchor, episodeSearchText, episodeYearFilter, type EpisodeFilter, type ProgramEpisodeKey } from "./program-episodes.ts";
import type { RadioProgram, RadioEpisode, RadioParticipant, RadioCast } from "./radio-schema";
export type RadioProgramEntry = { id: string; data: RadioProgram };
export type RadioEpisodeEntry = { id: string; data: RadioEpisode };
export type RadioMember = { id: string; data: { nameJa: string; nameZh?: string } };
export const radioProgramHref = (id: string) => `/radio/${id}/`;
export const radioEpisodeIndexHref = (program: string) => `${radioProgramHref(program)}episodes/`;
export { episodeAnchor as radioEpisodeAnchor };
export const radioEpisodeHref = ({ id, data }: RadioEpisodeEntry) => `${radioEpisodeIndexHref(data.program)}#${episodeAnchor(id)}`;
export const radioStatusLabels = { airing: "播出中", ended: "已完结", hiatus: "暂停播出", announced: "待播出", unknown: "播出状态未定" };
export const radioEpisodeNumber = (data: RadioEpisode) => data.numberLabel ?? (data.number ? `第${data.number}回` : data.titleJa ?? data.titleZh!);
export function radioPersonView(person: RadioParticipant, members: readonly RadioMember[]) {
  return person.type === "member"
    ? { name: members.find(({ id }) => id === person.ref)?.data.nameJa ?? person.ref, href: members.some(({ id }) => id === person.ref) ? `/member/${person.ref}/` : undefined }
    : { name: person.name, href: person.type === "person" ? person.officialUrl : undefined };
}
/** State of a dated period shown under its start date; the end date itself is listed only in the infobox. */
export const radioPeriodStatus = (end?: string, ongoing?: string) => end ? "已结束" : ongoing;
export function radioHostingLabel(data: RadioProgram, members: readonly RadioMember[]) {
  if (data.hosts.length === 1) return data.hosts[0].people.map((person) => radioPersonView(person, members).name).join("、");
  // Without fixed hosts, different 22/7 members share each episode.
  return data.hosts.length ? "主持阵容随时期调整" : "22/7";
}
export const radioProgramEpisodes = (episodes: readonly RadioEpisodeEntry[], program: string) => episodes.filter(({ data }) => data.program === program).sort((a, b) =>
  a.data.airDate.localeCompare(b.data.airDate) || (a.data.airTime ?? "").localeCompare(b.data.airTime ?? "") || (a.data.number ?? Infinity) - (b.data.number ?? Infinity) || a.id.localeCompare(b.id));
export const radioYears = (episodes: readonly RadioEpisodeEntry[]) => [...new Set(episodes.map(({ data }) => data.airDate.slice(0, 4)))].sort();
const personKey = (person: RadioParticipant) => person.type === "member" ? `member:${person.ref}` : `${person.type}:${person.name}`;
export function assertRadioReferences({ programs, episodes, members }: { programs: RadioProgramEntry[]; episodes: RadioEpisodeEntry[]; members: RadioMember[] }) {
  const programMap = new Map(programs.map((p) => [p.id, p]));
  const memberIds = new Set(members.map(({ id }) => id));
  const unique = (keys: string[], at: string) => { if (new Set(keys).size !== keys.length) throw new Error(`${at}: duplicate reference or number`); };
  for (const entries of [programs, episodes]) {
    unique(entries.map(({ id }) => id), "Radio IDs");
    for (const { id } of entries) if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`Invalid Radio ID: ${id}`);
  }
  const people = (list: RadioParticipant[], at: string) => {
    unique(list.map(personKey), at);
    for (const person of list) if (person.type === "member" && !memberIds.has(person.ref)) throw new Error(`${at}: unknown Member ${person.ref}`);
  };
  const references = (list: { url: string }[], at: string) => unique(list.map(({ url }) => url), at);
  for (const { id, data } of programs) {
    unique(data.relatedPrograms, id); unique(data.broadcasters, id); references(data.references, id);
    for (const related of data.relatedPrograms) if (related === id || !programMap.has(related)) throw new Error(`${id}: invalid related Program ${related}`);
    unique(data.broadcastSchedules.map((s) => JSON.stringify(s)), id);
    for (const schedule of data.broadcastSchedules) unique(schedule.broadcasters, id);
    const assignments = data.hosts.map(({ people: hosts, ...assignment }) => JSON.stringify({ ...assignment, people: hosts.map(personKey).sort() }));
    unique(assignments, id);
    for (const assignment of [...data.hosts, ...data.broadcastSchedules]) {
      if ("people" in assignment) people(assignment.people, id);
      if (assignment.startDate && assignment.startDate < data.startDate || assignment.endDate && data.endDate && assignment.endDate > data.endDate || assignment.startDate && data.endDate && assignment.startDate > data.endDate || assignment.endDate && assignment.endDate < data.startDate) throw new Error(`${id}: assignment outside Program dates`);
    }
  }
  const numbers: string[] = [];
  for (const { id, data } of episodes) {
    const program = programMap.get(data.program);
    if (!program) throw new Error(`${id}: unknown Program ${data.program}`);
    // A documented revival special can follow the regular programme's end.
    if (data.airDate < program.data.startDate || data.kind !== "special" && program.data.endDate && data.airDate > program.data.endDate) throw new Error(`${id}: Episode outside Program dates`);
    people(radioCastPeople(data.cast), id); references(data.references, id); references(data.media, id);
    if (data.number !== undefined) numbers.push(`${data.program}:${data.edition ?? "default"}:${data.number}`);
    else if (data.numberLabel) numbers.push(`${data.program}:${data.edition ?? "default"}:${data.airDate}:${data.numberLabel}`);
  }
  unique(numbers, "Episode numbering");
}
export const radioPeopleRoles = { hosts: "主持", substitutes: "代班主持", guests: "嘉宾", performers: "出演" } as const;
export type RadioPeopleRole = keyof typeof radioPeopleRoles;
export const radioCastPeople = (cast: RadioCast) => (Object.keys(radioPeopleRoles) as RadioPeopleRole[]).flatMap((role) => cast[role]);
export function radioPeopleOptions(episodes: readonly RadioEpisodeEntry[], members: readonly RadioMember[]) {
  const known = new Map(members.map(({ id, data }) => [id, data.nameJa]));
  return (Object.keys(radioPeopleRoles) as RadioPeopleRole[]).flatMap((role) => [...new Set(episodes.flatMap(({ data }) => data.cast[role].filter((p) => p.type === "member").map((p) => p.ref)))]
    .filter((ref) => known.has(ref)).map((ref) => ({ value: `${role}:${ref}`, name: known.get(ref)!, role, label: radioPeopleRoles[role] })));
}
export function radioEpisodeKey({ id, data }: RadioEpisodeEntry, members: readonly RadioMember[] = []): ProgramEpisodeKey {
  const people = (Object.keys(radioPeopleRoles) as RadioPeopleRole[]).flatMap((role) =>
    data.cast[role].flatMap((person) => person.type === "member" ? [`${role}:${person.ref}`] : []));
  const names = radioCastPeople(data.cast).flatMap((person) => {
    if (person.type !== "member") return [person.name];
    const member = members.find(({ id }) => id === person.ref);
    return [member?.data.nameJa, member?.data.nameZh];
  });
  return {
    id, date: data.airDate, filters: { year: data.airDate.slice(0, 4), person: people },
    search: episodeSearchText([data.number, radioEpisodeNumber(data), data.titleJa, data.titleZh, data.summary, data.note, data.cast.note, ...names]),
  };
}

export function radioEpisodeFilters(episodes: readonly RadioEpisodeEntry[], members: readonly RadioMember[]): EpisodeFilter[] {
  const filters: EpisodeFilter[] = [];
  const years = radioYears(episodes);
  if (years.length > 1) filters.push(episodeYearFilter(years));
  const people = radioPeopleOptions(episodes, members);
  if (people.length > 0) filters.push({ name: "person", label: "人物", control: "select", options: [
    { value: "all", label: "全部人物" },
    ...people.map(({ value, name, label }) => ({ value, label: `${name} ${label}`, group: label })),
  ] });
  return filters;
}
