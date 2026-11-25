import { z } from "astro/zod";

const text = z.string().trim().min(1);
export const tvSlug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const url = z.url().regex(/^https?:\/\//i);
export const tvReference = z.strictObject({ label: text, url });
export const tvPresentation = z.enum(["virtual", "live-action", "animation", "voice", "still-image", "mixed"]);

// A real person's animated avatar is a presentation, not another Character entity.
const namedReference = { ref: tvSlug.optional(), name: text.optional() };
export const tvSubject = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("member"), ...namedReference }),
  z.strictObject({ type: z.literal("character"), ref: tvSlug, name: text }),
  z.strictObject({ type: z.literal("person"), ...namedReference }),
]).refine((subject) => Boolean(subject.ref || subject.name), "a subject needs a reference or a name");
export const tvAppearance = z.strictObject({
  subject: tvSubject,
  presentation: tvPresentation.optional(),
  role: z.enum(["host", "regular", "guest", "special", "participant"]).optional(),
});

function dateRange(data: { startDate: string; endDate?: string }, ctx: z.RefinementCtx) {
  if (data.endDate && data.endDate < data.startDate) ctx.addIssue({ code: "custom", path: ["endDate"], message: "endDate precedes startDate" });
}

const references = z.array(tvReference).default([]);
const resourcePath = text.regex(/^(?!\/)(?![a-z][a-z0-9+.-]*:)(?!.*(?:^|\/)\.\.(?:\/|$))[^\\?#]+$/i);
const broadcastTime = z.string().regex(/^(?:[01]\d|2[0-9]):[0-5]\d$/);
const broadcastSchedule = z.strictObject({
  broadcasters: z.array(text).min(1),
  weekday: z.number().int().min(1).max(7),
  startTime: broadcastTime,
  endTime: broadcastTime.optional(),
  timeZone: text.default("Asia/Tokyo"),
  startDate: z.iso.date().optional(),
  endDate: z.iso.date().optional(),
}).superRefine((schedule, ctx) => {
  if (schedule.startDate && schedule.endDate && schedule.endDate < schedule.startDate) ctx.addIssue({ code: "custom", path: ["endDate"], message: "endDate precedes startDate" });
});
export const tvPersonSchema = z.strictObject({ name: text, officialUrl: url.optional() });
export const tvProgramSchema = z.strictObject({
  titleJa: text,
  titleZh: text.optional(),
  summary: text,
  startDate: z.iso.date(),
  endDate: z.iso.date().optional(),
  status: z.enum(["airing", "ended", "hiatus", "announced", "unknown"]),
  format: z.enum(["character-led", "member-led", "mixed"]),
  defaultPresentation: tvPresentation.optional(),
  broadcasters: z.array(text).default([]),
  officialUrl: url.optional(),
  image: resourcePath.optional(),
  logo: resourcePath.optional(),
  broadcastSchedules: z.array(broadcastSchedule).default([]),
  staff: z.array(z.strictObject({ role: text, names: z.array(text).min(1) })).default([]),
  relatedPrograms: z.array(tvSlug).default([]),
  hosts: z.array(tvAppearance).default([]),
  regulars: z.array(tvAppearance).default([]),
  references,
}).superRefine(dateRange);
export const tvMedia = z.strictObject({
  label: text,
  url,
  kind: z.enum(["official-video", "watch"]),
  availability: z.enum(["available", "unavailable", "unknown"]).default("available"),
});
export const tvSeasonExtra = z.strictObject({
  id: tvSlug,
  title: text,
  media: z.array(tvMedia).min(1),
});
export const tvSeasonSchema = z.strictObject({
  program: tvSlug,
  title: text,
  number: z.number().int().positive().optional(),
  startDate: z.iso.date(),
  endDate: z.iso.date().optional(),
  summary: text.optional(),
  extras: z.array(tvSeasonExtra).default([]),
  references,
}).superRefine(dateRange);
// References to works/events, never to a recording Version. No title matching.
export const tvRelatedEntity = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("song"), ref: tvSlug }),
  z.strictObject({ type: z.literal("live-event"), ref: text }),
]);
export const tvEpisodeSchema = z.strictObject({
  program: tvSlug,
  season: tvSlug.optional(),
  kind: z.enum(["regular", "special"]).default("regular"),
  number: z.number().int().positive().optional(),
  seasonNumber: z.number().int().positive().optional(),
  // Official display notation, including SP labels; never treated as a numeric sort key.
  numberLabel: text.optional(),
  titleJa: text.optional(),
  titleZh: text.optional(),
  airDate: z.iso.date(),
  airTime: z.string().regex(/^(?:[01]\d|2[0-9]):[0-5]\d$/).optional(),
  timeZone: text.default("Asia/Tokyo"),
  duration: z.string().regex(/^\d+:[0-5]\d(?::[0-5]\d)?$/).optional(),
  summary: text.optional(),
  appearanceCoverage: z.enum(["unknown", "partial", "complete"]).default("unknown"),
  appearances: z.array(tvAppearance).default([]),
  segments: z.array(z.strictObject({ title: text, summary: text.optional() })).default([]),
  media: z.array(tvMedia).default([]),
  relatedEntities: z.array(tvRelatedEntity).default([]),
  references,
}).superRefine((episode, ctx) => {
  if (episode.seasonNumber !== undefined && !episode.season) ctx.addIssue({ code: "custom", path: ["seasonNumber"], message: "seasonNumber requires season" });
  if (episode.appearanceCoverage === "unknown" && episode.appearances.length) ctx.addIssue({ code: "custom", path: ["appearanceCoverage"], message: "record partial or complete coverage for known appearances" });
});

export type TVProgram = z.infer<typeof tvProgramSchema>;
export type TVSeason = z.infer<typeof tvSeasonSchema>;
export type TVEpisode = z.infer<typeof tvEpisodeSchema>;
export type TVPerson = z.infer<typeof tvPersonSchema>;
export type TVAppearance = z.infer<typeof tvAppearance>;
