import { z } from "astro/zod";

export const webSlug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const url = z.url().refine((value) => {
  const parsed = new URL(value);
  return ["https:", "http:"].includes(parsed.protocol) && !parsed.username && !parsed.password;
}, "expected an HTTP(S) URL without credentials");
const date = z.iso.date();
const mediaPlatform = z.enum(["bilibili", "youtube", "openrec", "niconico", "external"]);
export const webMediaSchema = z.strictObject({
  platform: mediaPlatform,
  url,
  version: text.optional(),
  label: text.optional(),
});
export const webPersonSchema = z.strictObject({ name: text, ref: webSlug.optional() });
export const webRunSchema = z.strictObject({
  id: webSlug,
  kind: z.enum(["regular", "special"]).default("regular"),
  title: text.optional(),
  shortTitle: text.optional(),
  startDate: date.optional(),
  endDate: date.optional(),
  episodeCount: z.number().int().nonnegative().optional(),
  host: webPersonSchema.optional(),
  platforms: z.array(text).optional(),
  description: text.optional(),
}).refine(({ startDate, endDate }) => !startDate || !endDate || startDate <= endDate, "inverted run dates");
export const webProgramSchema = z.strictObject({
  title: text,
  titleZh: text.optional(),
  lang: z.enum(["ja", "zh"]).default("ja"),
  kind: z.enum(["program", "archive"]),
  member: webPersonSchema.optional(),
  image: z.string().regex(/^programs\/web\/[a-z0-9-]+\.webp$/).optional(),
  summary: text.optional(),
  startDate: date.optional(),
  endDate: date.optional(),
  platforms: z.array(text).default([]),
  schedule: text.optional(),
  statusLabel: text.optional(),
  references: z.array(z.strictObject({ label: text, url })).default([]),
  runs: z.array(webRunSchema).default([]),
}).refine(({ startDate, endDate }) => !startDate || !endDate || startDate <= endDate, "inverted program dates");
export const webEpisodeSchema = z.strictObject({
  program: webSlug,
  run: webSlug.optional(),
  kind: z.enum(["regular", "special"]).default("regular"),
  number: z.number().int().positive().optional(),
  numberLabel: text.optional(),
  title: text.optional(),
  date: date.optional(),
  people: z.array(webPersonSchema.extend({
    role: z.enum(["guest", "substitute", "participant"]),
  })).default([]),
  mediaLinks: z.array(webMediaSchema).default([]),
}).refine(({ kind, number, numberLabel, title }) => kind === "special" || number !== undefined || !!(numberLabel || title), "regular episode needs a number or title");
export const webArchiveSchema = z.strictObject({
  program: webSlug,
  year: z.number().int().min(1900).max(9999),
  title: text,
  date: date.optional(),
  description: text.optional(),
  episode: webSlug.optional(),
  mediaLinks: z.array(webMediaSchema).default([]),
});

export type WebProgram = z.infer<typeof webProgramSchema>;
export type WebEpisode = z.infer<typeof webEpisodeSchema>;
export type WebArchive = z.infer<typeof webArchiveSchema>;
export type WebPerson = z.infer<typeof webPersonSchema>;
export type WebMedia = z.infer<typeof webMediaSchema>;
