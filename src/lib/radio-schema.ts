import { z } from "astro/zod";
const text = z.string().trim().min(1);
export const radioSlug = text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const radioUrl = z.url().refine((value) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
}, "expected an HTTP(S) URL without credentials");
const references = z.array(z.strictObject({ label: text, url: radioUrl })).default([]);
const resourcePath = text.regex(/^(?!\/)(?![a-z][a-z0-9+.-]*:)(?!.*(?:^|\/)\.\.(?:\/|$))[^\\?#]+$/i);
const time = z.string().regex(/^(?:[01]\d|2[0-9]):[0-5]\d$/);
export const radioParticipant = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("member"), ref: radioSlug }),
  z.strictObject({ type: z.literal("person"), name: text, officialUrl: radioUrl.optional() }),
  z.strictObject({ type: z.literal("unresolved"), name: text }),
]);
const people = z.array(radioParticipant).default([]);
const datedRange = { startDate: z.iso.date().optional(), endDate: z.iso.date().optional() };
function range(data: { startDate?: string; endDate?: string }, ctx: z.RefinementCtx) {
  if (data.startDate && data.endDate && data.endDate < data.startDate) ctx.addIssue({ code: "custom", message: "endDate precedes startDate" });
}
export const radioProgramSchema = z.strictObject({
  titleJa: text, titleZh: text.optional(), summary: text,
  startDate: z.iso.date(), endDate: z.iso.date().optional(),
  status: z.enum(["airing", "ended", "hiatus", "announced", "unknown"]),
  broadcasters: z.array(text).default([]),
  broadcastSchedules: z.array(z.strictObject({
    broadcasters: z.array(text).min(1), weekday: z.number().int().min(1).max(7),
    startTime: time, endTime: time.optional(), timeZone: text.default("Asia/Tokyo"), ...datedRange,
  }).superRefine(range)).default([]),
  // Fixed hosts only. Each assignment is explicit historical information, never an Episode default.
  // Programs without fixed hosts leave this empty and describe their format in castNote.
  hosts: z.array(z.strictObject({ people: z.array(radioParticipant).min(1), label: text.optional(), ...datedRange }).superRefine(range)).default([]),
  castNote: text.optional(),
  image: resourcePath.optional(), logo: resourcePath.optional(), officialUrl: radioUrl.optional(),
  relatedPrograms: z.array(radioSlug).default([]), references,
}).superRefine(range);
export const radioEpisodeSchema = z.strictObject({
  program: radioSlug,
  number: z.number().int().positive().optional(), numberLabel: text.optional(),
  // Only use for a documented numbering restart; never derive from year.
  edition: radioSlug.optional(), kind: z.enum(["regular", "special"]).default("regular"),
  titleJa: text.optional(), titleZh: text.optional(), summary: text.optional(), note: text.optional(),
  airDate: z.iso.date(), airTime: time.optional(), timeZone: text.default("Asia/Tokyo"),
  duration: z.string().regex(/^\d+:[0-5]\d(?::[0-5]\d)?$/).optional(),
  // Roles follow the source wording: performers only when the source does not separate hosts and guests.
  cast: z.strictObject({ hosts: people, substitutes: people, guests: people, performers: people, note: text.optional() }).prefault({}),
  media: z.array(z.strictObject({
    label: text, url: radioUrl, kind: z.enum(["audio", "video"]),
    availability: z.enum(["available", "unavailable", "unknown"]).default("unknown"),
  })).default([]), references,
}).refine((data) => Boolean(data.number || data.numberLabel || data.titleJa || data.titleZh), "a reliable title or display number is required");
export type RadioProgram = z.infer<typeof radioProgramSchema>;
export type RadioEpisode = z.infer<typeof radioEpisodeSchema>;
export type RadioParticipant = z.infer<typeof radioParticipant>;
export type RadioCast = RadioEpisode["cast"];
