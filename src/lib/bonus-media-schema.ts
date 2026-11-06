import { z } from "astro/zod";

const text = z.string().trim().min(1);

export const bonusContent = z.strictObject({
  number: z.number().int().positive().optional(),
  title: text,
  subtitle: text.optional(),
  description: text.optional(),
  venue: text.optional(),
  date: z.iso.date().optional(),
  duration: z.string().regex(/^\d+:[0-5]\d(?::[0-5]\d)?$/, "duration must be mm:ss or hh:mm:ss").optional(),
});

/** Exactly one representation. Legacy lines carry no inferred chapter boundaries. */
export const bonusMedia = z.strictObject({
  medium: z.enum(["dvd", "bluray"]),
  label: text.optional(),
  items: z.array(text).min(1).optional(),
  contents: z.array(bonusContent).min(1).optional(),
}).superRefine((media, ctx) => {
  if (Boolean(media.items) === Boolean(media.contents)) {
    ctx.addIssue({ code: "custom", message: "provide exactly one of items or contents", path: ["contents"] });
  }
  const numbers = media.contents?.flatMap(({ number }) => number === undefined ? [] : [number]) ?? [];
  if (new Set(numbers).size !== numbers.length) {
    ctx.addIssue({ code: "custom", message: "content numbers must be unique within a medium", path: ["contents"] });
  }
});
