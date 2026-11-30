import type { CollectionEntry } from "astro:content";

/** Several Markdown articles share one page; scope their local anchors at build time. */
export function scopeTVMarkdown<T extends CollectionEntry<"tvEpisodes" | "tvSeasons">>(entry: T): T {
  if (!entry.rendered) return entry;
  const prefix = `${entry.collection === "tvEpisodes" ? "episode" : "season"}-${entry.id}-content-`;
  const ids = new Map([...entry.rendered.html.matchAll(/(?<=\s)id="([^"]+)"/g)].map(([, id]) => [id, `${prefix}${id}`]));
  const localTarget = (target: string) => {
    try { return ids.get(decodeURIComponent(target)) ?? ids.get(target); } catch { return undefined; }
  };
  const html = entry.rendered.html
    .replace(/(?<=\s)id="([^"]+)"/g, (_match, id: string) => `id="${ids.get(id)}"`)
    .replace(/\bhref="#([^"]+)"/g, (match, id: string) => localTarget(id) ? `href="#${localTarget(id)}"` : match)
    .replace(/\b(aria-labelledby|aria-describedby)="([^"]+)"/g, (_match, attribute: string, targets: string) => `${attribute}="${targets.split(/\s+/).map((id) => ids.get(id) ?? id).join(" ")}"`);
  return { ...entry, rendered: { ...entry.rendered, html } };
}
