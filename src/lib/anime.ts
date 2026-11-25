import { memberAvatarPath } from "./member-avatars.ts";
import { episodeSearchText, type EpisodeFilter, type ProgramEpisodeKey } from "./program-episodes.ts";
import type { AnimeWork, AnimeEpisode, AnimeSongRef, AnimeCastItem } from "./anime-schema";

const ANIME_RESOURCE_BASE_URL = "https://res.227wiki.eu.org";

export type AnimeWorkEntry = { id: string; data: AnimeWork };
export type AnimeEpisodeEntry = { id: string; data: AnimeEpisode };
export type AnimeMemberEntry = {
  id: string;
  data: {
    nameJa: string;
    status?: "active" | "graduated";
    avatar?: string;
  };
};
export type AnimeSongEntry = { id: string; data: { titleJa: string } };

export const animeWorkHref = (id: string) => `/anime/${id}/`;

export function animeEpisodeAnchor(episode: Pick<AnimeEpisodeEntry, "id" | "data">): string {
  const { data } = episode;
  if (data.type === "main" && data.episodeNumber !== undefined) {
    return `episode-${String(data.episodeNumber).padStart(2, "0")}`;
  }
  if (data.type === "special" && data.episodeNumber !== undefined) {
    return `special-${String(data.episodeNumber).padStart(2, "0")}`;
  }
  return data.numberLabel.toLowerCase();
}

export function animeEpisodeHref(episode: Pick<AnimeEpisodeEntry, "id" | "data">): string {
  return `${animeWorkHref(episode.data.work)}#${animeEpisodeAnchor(episode)}`;
}

export function animeEpisodeKey(episode: AnimeEpisodeEntry): ProgramEpisodeKey {
  const { id, data } = episode;
  return {
    id,
    anchor: animeEpisodeAnchor(episode),
    date: data.releaseDate,
    filters: { type: data.type },
    search: episodeSearchText([data.episodeNumber, data.numberLabel,
      data.type === "main" ? `第${data.numberLabel}集` : undefined,
      data.title, data.mainCharacter, data.note, data.relatedSong?.titleJa,
    ]),
  };
}

export function animeEpisodeFilters(episodes: readonly AnimeEpisodeEntry[]): EpisodeFilter[] {
  const labels = { main: "正篇", short: "短篇", special: "番外篇" } as const;
  const types = [...new Set(episodes.map(({ data }) => data.type))];
  return types.length > 1 ? [{ name: "type", label: "类型", options: [
    { value: "all", label: "全部" },
    ...types.map((type) => ({ value: type, label: labels[type] })),
  ] }] : [];
}

/** Resolve migrated local anime posters under public/assets/anime/ or R2 paths. */
export function animePosterUrl(path: string): string {
  const clean = path.replace(/^\/+/, "");
  if (clean.startsWith("assets/anime/")) {
    return `/${clean}`;
  }
  return new URL(`./${clean}`, `${ANIME_RESOURCE_BASE_URL}/`).href;
}

export function sortAnimeWorks(works: readonly AnimeWorkEntry[]): AnimeWorkEntry[] {
  return [...works].sort((a, b) => a.data.sortOrder - b.data.sortOrder || a.id.localeCompare(b.id));
}

export function workEpisodes(episodes: readonly AnimeEpisodeEntry[], workId: string): AnimeEpisodeEntry[] {
  return episodes
    .filter(({ data }) => data.work === workId)
    .sort((a, b) =>
      a.data.sortOrder - b.data.sortOrder
      || (a.data.episodeNumber ?? Infinity) - (b.data.episodeNumber ?? Infinity)
      || a.id.localeCompare(b.id),
    );
}

/**
 * Resolve a Song reference solely by explicit Song ID.
 * Unmigrated songs keep their official title as plain text without fuzzy title matching.
 */
export function animeSongView(ref: AnimeSongRef, songs: readonly AnimeSongEntry[]) {
  const matched = ref.song ? songs.find(({ id }) => id === ref.song) : undefined;
  return {
    titleJa: matched?.data.titleJa ?? ref.titleJa,
    href: matched ? `/discography/songs/${matched.id}/` : undefined,
  };
}

/**
 * Resolve a Cast entry's voice actress solely by explicit Member ID.
 * Character names always stay plain text and are never merged with Member entities.
 */
export function animeCastView(item: AnimeCastItem, members: readonly AnimeMemberEntry[]) {
  const matched = item.member ? members.find(({ id }) => id === item.member) : undefined;
  const avatarPath = matched
    ? matched.data.avatar ??
      (matched.data.status
        ? memberAvatarPath({ id: matched.id, data: { status: matched.data.status } })
        : undefined)
    : undefined;
  return {
    character: item.character,
    actorName: item.actorName,
    href: matched ? `/member/${matched.id}/` : undefined,
    avatar: avatarPath ? animePosterUrl(avatarPath) : undefined,
  };
}

export function animeInfoboxRows(data: AnimeWork): { label: string; value: string; lang?: string }[] {
  const periodLabel = data.releasePeriodLabel ?? (data.type === "tv" ? "播出时间" : "公开时间");
  const beforeStudio = data.infoboxExtras.filter(({ position }) => position === "before-studio");
  const afterStudio = data.infoboxExtras.filter(({ position }) => position === "after-studio");
  return [
    { label: "作品名称", value: data.titleJa, lang: "ja" },
    { label: "作品类型", value: data.typeLabel },
    { label: periodLabel, value: data.releasePeriod },
    { label: "集数", value: data.episodeCount },
    ...(data.director ? [{ label: "导演", value: data.director, lang: "ja" }] : []),
    ...beforeStudio.map(({ label, value }) => ({ label, value, lang: "ja" })),
    { label: "动画制作", value: data.studio },
    ...afterStudio.map(({ label, value }) => ({ label, value })),
  ];
}

export interface AnimeData {
  works: AnimeWorkEntry[];
  episodes: AnimeEpisodeEntry[];
  members: AnimeMemberEntry[];
  songs: AnimeSongEntry[];
}

/** Build-time integrity checks for Anime Works, Episodes, Member links and Song links. */
export function assertAnimeReferences(input: AnimeData): void {
  const { works, episodes, members, songs } = input;
  const workMap = new Map(works.map((w) => [w.id, w]));
  const memberIds = new Set(members.map(({ id }) => id));
  const songIds = new Set(songs.map(({ id }) => id));

  const checkUniqueIds = (entries: readonly { id: string }[], label: string) => {
    const seen = new Set<string>();
    for (const { id } of entries) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`Invalid ${label} ID: ${id}`);
      if (seen.has(id)) throw new Error(`Duplicate ${label} ID: ${id}`);
      seen.add(id);
    }
  };

  checkUniqueIds(works, "Anime Work");
  checkUniqueIds(episodes, "Anime Episode");

  const workSortOrders = new Set<number>();
  for (const { id, data } of works) {
    if (data.slug && data.slug !== id) {
      throw new Error(`${id}: slug "${data.slug}" does not match Work ID "${id}"`);
    }
    if (workSortOrders.has(data.sortOrder)) {
      throw new Error(`${id}: duplicate Anime Work sortOrder ${data.sortOrder}`);
    }
    workSortOrders.add(data.sortOrder);

    const castKeys = new Set<string>();
    for (const item of data.cast) {
      if (item.member && !memberIds.has(item.member)) {
        throw new Error(`${id}: unknown Member "${item.member}" in cast for ${item.character}`);
      }
      const key = `${item.character}:${item.actorName}`;
      if (castKeys.has(key)) throw new Error(`${id}: duplicate cast entry ${key}`);
      castKeys.add(key);
    }

    if (data.music) {
      for (const theme of data.music.themes) {
        if (theme.song && !songIds.has(theme.song)) {
          throw new Error(`${id}: unknown Song "${theme.song}" in theme music "${theme.titleJa}"`);
        }
      }
      const epSongNumbers = new Set<number>();
      for (const epSong of data.music.episodeSongs) {
        if (epSong.song && !songIds.has(epSong.song)) {
          throw new Error(`${id}: unknown Song "${epSong.song}" in episode music "${epSong.titleJa}"`);
        }
        if (epSongNumbers.has(epSong.episodeNumber)) {
          throw new Error(`${id}: duplicate episode song for episode ${epSong.episodeNumber}`);
        }
        epSongNumbers.add(epSong.episodeNumber);
      }
    }

    const refUrls = new Set<string>();
    for (const ref of data.references) {
      if (refUrls.has(ref.url)) throw new Error(`${id}: duplicate reference URL ${ref.url}`);
      refUrls.add(ref.url);
    }
  }

  const episodeNumbers = new Set<string>();
  const numberLabels = new Set<string>();
  const episodeSortOrders = new Set<string>();
  const anchors = new Set<string>();

  for (const episode of episodes) {
    const { id, data } = episode;
    const work = workMap.get(data.work);
    if (!work) throw new Error(`${id}: unknown Anime Work "${data.work}"`);

    const sortKey = `${data.work}:sort:${data.sortOrder}`;
    if (episodeSortOrders.has(sortKey)) throw new Error(`${id}: duplicate sortOrder ${data.sortOrder} in ${data.work}`);
    episodeSortOrders.add(sortKey);

    const labelKey = `${data.work}:label:${data.numberLabel}`;
    if (numberLabels.has(labelKey)) throw new Error(`${id}: duplicate numberLabel "${data.numberLabel}" in ${data.work}`);
    numberLabels.add(labelKey);

    if (data.episodeNumber !== undefined) {
      const numKey = `${data.work}:num:${data.episodeNumber}`;
      if (episodeNumbers.has(numKey)) throw new Error(`${id}: duplicate episodeNumber ${data.episodeNumber} in ${data.work}`);
      episodeNumbers.add(numKey);
    }

    const anchorKey = `${data.work}:anchor:${animeEpisodeAnchor(episode)}`;
    if (anchors.has(anchorKey)) throw new Error(`${id}: duplicate episode anchor in ${data.work}`);
    anchors.add(anchorKey);

    if (data.relatedSong?.song && !songIds.has(data.relatedSong.song)) {
      throw new Error(`${id}: unknown Song "${data.relatedSong.song}" in relatedSong`);
    }

    const mediaUrls = new Set<string>();
    for (const link of data.mediaLinks) {
      if (mediaUrls.has(link.url)) throw new Error(`${id}: duplicate media URL ${link.url}`);
      mediaUrls.add(link.url);
    }
  }
}
