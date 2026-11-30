import { blogLoader } from "../scripts/lib/blog/loader";
import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { liveShows, livePerformer, liveReference } from "./lib/live-schema";
import { checkSongClassification, songCoverOf, songOrigin, songVersions } from "./lib/song-schema";
import { songLyricsSchema } from "./lib/song-lyrics";
import { bonusMedia } from "./lib/bonus-media-schema";
import { tvProgramSchema, tvSeasonSchema, tvEpisodeSchema, tvPersonSchema } from "./lib/tv-schema";
import { radioProgramSchema, radioEpisodeSchema } from "./lib/radio-schema";
import { animeWorkSchema, animeEpisodeSchema } from "./lib/anime-schema";

import { webProgramSchema, webEpisodeSchema, webArchiveSchema } from "./lib/web-schema";

const memberPhotoPath = z.string().min(1).regex(
  /^(?!\/)(?![a-z][a-z0-9+.-]*:)(?!.*(?:^|\/)\.\.(?:\/|$))[^\\?#]+$/i,
  "member photo must be an R2-relative resource path",
);

const memberTimelineItem = z.object({
  date: z
    .string()
    .regex(
      /^\d{4}(?:-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?)?$/,
      "date must be YYYY, YYYY-MM, or YYYY-MM-DD",
    ),
  text: z.string().min(1),
});

const voiceSampleItem = z.object({
  title: z.string().min(1),
  src: z.string().min(1),
  duration: z.string().regex(/^\d{1,2}:[0-5]\d$/, "duration must be mm:ss").optional(),
});

const voiceSampleSet = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "id must be slug-style"),
  label: z.string().min(1),
  description: z.string().optional(),
  sourceUrl: z.url().optional(),
  samples: z.array(voiceSampleItem).min(1),
});

const members = defineCollection({
  loader: glob({
    base: "./src/content/members",
    pattern: "**/*.md",
  }),
  schema: z.object({
    nameJa: z.string().min(1),
    nameZh: z.string().min(1).optional(),
    nameKana: z.string().min(1).optional(),
    nameRomanized: z.string().min(1).optional(),
    themeColor: z.string().min(1).optional(),
    hitokoto: z.string().min(1).optional(),
    signature: z.string().min(1).optional(),
    characterRole: z
      .union([
        z.string().min(1).transform((name) => ({ name })),
        z.object({
          name: z.string().min(1),
        }),
      ])
      .optional(),
    timeline: z.array(memberTimelineItem).optional(),
    status: z.enum(["active", "graduated"]),
    birthday: z
      .object({
        month: z.number().int().min(1).max(12),
        day: z.number().int().min(1).max(31),
      })
      .optional(),
    birthplace: z.string().min(1).optional(),
    heightCm: z.number().positive().optional(),
    bloodType: z.enum(["A", "B", "AB", "O"]).optional(),
    avatar: z
      .string()
      .min(1)
      .regex(
        /^(?!\/)(?![a-z][a-z0-9+.-]*:\/\/).+/i,
        "avatar must be an R2-relative resource path",
      )
      .optional(),
    officialPhotos: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
          label: z.string().min(1),
          path: memberPhotoPath,
        }),
      )
      .default([])
      .refine(
        (photos) => new Set(photos.map(({ id }) => id)).size === photos.length,
        "official photo IDs must be unique within a member",
      ),
    officialProfileUrl: z.url().optional(),
    voiceSampleSets: z
      .array(voiceSampleSet)
      .default([])
      .refine(
        (sets) => new Set(sets.map(({ id }) => id)).size === sets.length,
        "voice sample set IDs must be unique within a member",
      ),
    socials: z
      .array(
        z.object({
          platform: z.enum(["x", "instagram", "youtube", "tiktok", "showroom", "other"]),
          label: z.string().min(1),
          url: z.url(),
        }),
      )
      .default([]),
  }),
});

const resourcePath = z.string().min(1).regex(
  /^(?!\/)(?![a-z][a-z0-9+.-]*:)(?!.*(?:^|\/)\.\.(?:\/|$))[^\\?#]+$/i,
  "resource must be an R2-relative resource path",
);

const releaseTrack = z.object({
  song: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  number: z.number().int().positive(),
  titleJa: z.string().min(1),
  titleZh: z.string().min(1).optional(),
  duration: z.string().regex(/^\d{1,2}:[0-5]\d$/, "duration must be mm:ss").optional(),
  // A property of this track, e.g. the instrumental of a vocal recording; never a Song Version.
  variant: z.literal("off-vocal").optional(),
  // A Version ID declared on `song`; tracks without it belong to the Song's first Version.
  version: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
}).refine((track) => !track.version || track.song, { path: ["version"], message: "version requires song" });

const audioDisc = z.object({
  label: z.string().min(1).optional(),
  tracks: z.array(releaseTrack).min(1),
});

const edition = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1),
  catalogNumber: z.string().min(1).optional(),
  cover: resourcePath.optional(),
  audioDiscs: z.array(audioDisc).min(1),
  bonusMedia: z.array(bonusMedia).optional(),
});

const releases = defineCollection({
  loader: glob({ base: "./src/content/releases", pattern: "**/*.md" }),
  schema: z.object({
    titleJa: z.string().min(1),
    titleZh: z.string().min(1).optional(),
    releaseType: z.enum(["single", "album"]),
    releaseNumber: z.number().int().positive(),
    releaseDate: z.iso.date(),
    label: z.string().min(1).optional(),
    producer: z.string().min(1).optional(),
    cover: resourcePath.optional(),
    editions: z.array(edition).min(1).refine(
      (editions) => new Set(editions.map(({ id }) => id)).size === editions.length,
      "edition IDs must be unique within a release",
    ),
  }),
});

const provider = z.enum(["apple-music", "spotify", "youtube-music", "youtube", "bilibili", "other"]);
const externalLink = z.object({
  provider,
  label: z.string().min(1),
  url: z.url().regex(/^https?:\/\//i, "external links must use HTTP or HTTPS"),
});

const songs = defineCollection({
  loader: glob({ base: "./src/content/songs", pattern: "**/*.md" }),
  schema: z.object({
    titleJa: z.string().min(1),
    titleZh: z.string().min(1).optional(),
    duration: z.string().regex(/^\d{1,2}:[0-5]\d$/, "duration must be mm:ss").optional(),
    credits: z.object({
      lyricists: z.array(z.string().min(1)).default([]),
      composers: z.array(z.string().min(1)).default([]),
      arrangers: z.array(z.string().min(1)).default([]),
    }).optional(),
    // URL strings only; the player helper independently whitelists official embed origins and paths.
    listeningLinks: z.array(externalLink.extend({ embedUrl: z.string().trim().min(1).optional() })).default([]),
    videos: z.array(externalLink.extend({
      type: z.enum(["music-video", "lyric-video", "live", "other"]),
    })).default([]),
    references: z.array(z.object({ label: z.string().trim().min(1), url: z.url().regex(/^https?:\/\//) })).default([]),
    // Classification and Versions are optional: absent data means no category,
    // with one implicit Version, never a guessed Group Song.
    origin: songOrigin.optional(),
    coverOf: songCoverOf.optional(),
    versions: songVersions.optional(),
  }).superRefine(checkSongClassification),
});

const songLyrics = defineCollection({
  loader: glob({ base: "./src/content/song-lyrics", pattern: "**/*.md" }),
  schema: songLyricsSchema,
});

const liveEvents = defineCollection({
  loader: glob({ base: "./src/content/live-events", pattern: "**/*.md" }),
  schema: z.object({
    titleJa: z.string().trim().min(1),
    titleZh: z.string().trim().min(1).optional(),
    kind: z.enum(["live", "event"]).default("live"),
    officialUrl: z.url().regex(/^https?:\/\//i, "official links must use HTTP or HTTPS").optional(),
    poster: resourcePath.optional(),
    format: z.literal("tour").optional(),
    cast: z.array(livePerformer).min(1).optional(),
    references: z.array(liveReference).min(1).optional(),
    referenceNotes: z.array(z.string().trim().min(1)).min(1).optional(),
    shows: liveShows,
  }),
});

const tvPrograms = defineCollection({ loader: glob({ base: "./src/content/tv/programs", pattern: "*.md" }), schema: tvProgramSchema });
const tvSeasons = defineCollection({ loader: glob({ base: "./src/content/tv/seasons", pattern: "*.md" }), schema: tvSeasonSchema });
const tvEpisodes = defineCollection({ loader: glob({ base: "./src/content/tv/episodes", pattern: "*.md" }), schema: tvEpisodeSchema });
const tvPeople = defineCollection({ loader: glob({ base: "./src/content/tv/people", pattern: "*.yaml" }), schema: tvPersonSchema });

const radioPrograms = defineCollection({ loader: glob({ base: "./src/content/radio/programs", pattern: "*.md" }), schema: radioProgramSchema });
const radioEpisodes = defineCollection({ loader: glob({ base: "./src/content/radio/episodes", pattern: "*.md" }), schema: radioEpisodeSchema });

const animeWorks = defineCollection({ loader: glob({ base: "./src/content/anime/works", pattern: "*.md" }), schema: animeWorkSchema });
const animeEpisodes = defineCollection({ loader: glob({ base: "./src/content/anime/episodes", pattern: "*.md" }), schema: animeEpisodeSchema });

const webPrograms = defineCollection({ loader: file("./src/content/web/programs.json"), schema: webProgramSchema });
const webEpisodes = defineCollection({ loader: file("./src/content/web/episodes.json"), schema: webEpisodeSchema });
const webArchives = defineCollection({ loader: file("./src/content/web/archives.json"), schema: webArchiveSchema });

const blogPosts = defineCollection({
  loader: blogLoader,
  schema: z.object({
    id: z.string().regex(/^[0-9a-f]{32}$/),
    title: z.string(),
    date: z.iso.date(),
    author: z.string().min(1),
    otherAuthorNames: z.array(z.string()),
    description: z.string().optional(),
    cover: z.string().optional(),
    originalHtml: z.string().min(1),
    translatedHtml: z.string().min(1).optional(),
  }),
});

export const collections = { blogPosts, members, releases, songs, songLyrics, liveEvents, tvPrograms, tvSeasons, tvEpisodes, tvPeople, radioPrograms, radioEpisodes, animeWorks, animeEpisodes, webPrograms, webEpisodes, webArchives };
