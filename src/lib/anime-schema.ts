import { z } from "astro/zod";

const text = z.string().trim().min(1);
export const animeSlug = text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const animeUrl = z.url().refine((value) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password && !url.port;
  } catch {
    return false;
  }
}, "expected an HTTP(S) URL without credentials or custom port");

const resourcePath = text.regex(
  /^(?!\/)(?![a-z][a-z0-9+.-]*:)(?!.*(?:^|\/)\.\.(?:\/|$))[^\\?#]+$/i,
  "resource must be a clean relative resource path",
);

export const animeSongRef = z.strictObject({
  titleJa: text,
  song: animeSlug.optional(),
});

export const animeThemeSong = z.strictObject({
  role: z.enum(["op", "ed"]),
  label: text,
  titleJa: text,
  song: animeSlug.optional(),
});

export const animeEpisodeSong = z.strictObject({
  episodeNumber: z.number().int().positive(),
  numberLabel: text,
  titleJa: text,
  song: animeSlug.optional(),
});

export const animeMusic = z.strictObject({
  themes: z.array(animeThemeSong).default([]),
  episodeSongs: z.array(animeEpisodeSong).default([]),
});

export const animeStaffGroup = z.strictObject({
  role: text,
  names: z.array(text).min(1),
});

export const animeCastItem = z.strictObject({
  character: text,
  actorName: text,
  member: animeSlug.optional(),
});

export const animeReference = z.strictObject({
  label: text,
  url: animeUrl,
});

export const animeInfoboxExtra = z.strictObject({
  label: text,
  value: text,
  position: z.enum(["before-studio", "after-studio"]).default("after-studio"),
});

export const animeWorkSchema = z.strictObject({
  title: text,
  titleJa: text,
  titleZh: text.optional(),
  slug: animeSlug.optional(),
  type: z.enum(["tv", "short", "movie", "ova", "ona", "special"]),
  typeLabel: text,
  releaseYear: text,
  releasePeriod: text,
  releasePeriodLabel: text.optional(),
  episodeCount: text,
  poster: resourcePath.optional(),
  studio: text,
  director: text.optional(),
  infoboxExtras: z.array(animeInfoboxExtra).default([]),
  officialUrl: animeUrl.optional(),
  staff: z.array(animeStaffGroup).default([]),
  cast: z.array(animeCastItem).default([]),
  music: animeMusic.optional(),
  references: z.array(animeReference).default([]),
  sortOrder: z.number().int().positive(),
  description: text,
});

export const animeMediaLink = z.strictObject({
  provider: z.enum(["bilibili", "youtube", "external"]),
  label: text,
  url: animeUrl,
});

export const animeEpisodeSchema = z.strictObject({
  work: animeSlug,
  type: z.enum(["main", "special", "short"]),
  episodeNumber: z.number().int().positive().optional(),
  numberLabel: text,
  title: text.optional(),
  mainCharacter: text.optional(),
  releaseDate: z.iso.date().optional(),
  officialUrl: animeUrl.optional(),
  mediaLinks: z.array(animeMediaLink).default([]),
  relatedSong: animeSongRef.optional(),
  note: text.optional(),
  sortOrder: z.number().int().positive(),
}).superRefine((episode, ctx) => {
  if (episode.type === "main" || episode.type === "special") {
    if (episode.episodeNumber === undefined) {
      ctx.addIssue({ code: "custom", path: ["episodeNumber"], message: "main and special episodes require episodeNumber" });
    }
    if (!episode.title) {
      ctx.addIssue({ code: "custom", path: ["title"], message: "main and special episodes require an official title" });
    }
  }
  if (episode.type === "short") {
    if (!episode.mainCharacter) {
      ctx.addIssue({ code: "custom", path: ["mainCharacter"], message: "short episodes require mainCharacter" });
    }
    if (!episode.releaseDate) {
      ctx.addIssue({ code: "custom", path: ["releaseDate"], message: "short episodes require releaseDate" });
    }
    if (episode.title !== undefined) {
      ctx.addIssue({ code: "custom", path: ["title"], message: "short episodes must not invent a formal title" });
    }
  }
});

export type AnimeWork = z.infer<typeof animeWorkSchema>;
export type AnimeEpisode = z.infer<typeof animeEpisodeSchema>;
export type AnimeSongRef = z.infer<typeof animeSongRef>;
export type AnimeCastItem = z.infer<typeof animeCastItem>;
export type AnimeStaffGroup = z.infer<typeof animeStaffGroup>;
export type AnimeMusic = z.infer<typeof animeMusic>;
export type AnimeMediaLink = z.infer<typeof animeMediaLink>;
