import type { CollectionEntry } from "astro:content";

export type ReleaseData = CollectionEntry<"releases">["data"];
export type ReleaseEdition = ReleaseData["editions"][number];
export type AudioDisc = ReleaseEdition["audioDiscs"][number];
export type BonusMedia = NonNullable<ReleaseEdition["bonusMedia"]>[number];

/** Presentation only: audio tracks and video contents retain separate data contracts. */
export interface MediaContentRow {
  number?: number;
  title: string;
  titleZh?: string;
  href?: string;
  offVocal?: boolean;
  unstructured?: boolean;
  subtitle?: string;
  description?: string;
  venue?: string;
  date?: string;
  duration?: string;
}

export function audioContentRows(tracks: AudioDisc["tracks"]): MediaContentRow[] {
  return tracks.map((track) => ({
    number: track.number,
    title: track.titleJa,
    titleZh: track.titleZh,
    href: track.song ? `/discography/songs/${track.song}/` : undefined,
    offVocal: track.variant === "off-vocal",
    duration: track.duration,
  }));
}

export function bonusContentRows(media: BonusMedia): MediaContentRow[] {
  if (media.contents) return media.contents.map((content) => ({ ...content }));
  // Preserve every line together, without guessing which line is a title/date/venue.
  return media.items?.length ? [{ title: media.items.join("\n"), unstructured: true }] : [];
}

export function audioDiscLabel(disc: AudioDisc, index: number, count: number): string {
  return disc.label ? (/^CD(?:\s|$)/i.test(disc.label) ? disc.label : `CD ${disc.label}`)
    : count === 1 ? "CD" : `CD ${index + 1}`;
}

export function bonusMediaLabel(media: BonusMedia, index: number, siblings: BonusMedia[]): string {
  const medium = media.medium === "dvd" ? "DVD" : "Blu-ray";
  if (media.label) return media.label === medium ? medium : `${medium} ${media.label}`;
  const sameType = siblings.filter((entry) => entry.medium === media.medium);
  return sameType.length === 1 ? medium : `${medium} ${siblings.slice(0, index + 1).filter((entry) => entry.medium === media.medium).length}`;
}

export function releaseLabel(data: Pick<ReleaseData, "releaseNumber" | "releaseType">): string {
  const number = data.releaseNumber;
  const suffix = number % 100 >= 11 && number % 100 <= 13
    ? "th"
    : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[number % 10] ?? "th";
  return `${number}${suffix} ${data.releaseType === "single" ? "Single" : "Album"}`;
}

export const editionAnchor = (id: string): string => `edition-${id}`;

export const releaseHref = (id: string): string => `/discography/releases/${id}/`;

/** "2017-09-20" → "2017.09.20", the date style used on Release cards. */
export const formatReleaseDate = (date: string): string => date.replaceAll("-", ".");

/** The Release cover, falling back to the first Edition that has one. */
export function releaseCoverPath(data: Pick<ReleaseData, "cover" | "editions">): string | undefined {
  return data.cover ?? data.editions.find((edition) => edition.cover)?.cover;
}
