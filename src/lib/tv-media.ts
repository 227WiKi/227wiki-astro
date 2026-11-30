import type { TVEpisode } from "./tv-schema";

type TVMedia = TVEpisode["media"][number];
export type TVMediaProvider = "bilibili" | "youtube" | "external";
const providers: Record<string, TVMediaProvider> = {
  "bilibili.com": "bilibili", "www.bilibili.com": "bilibili", "m.bilibili.com": "bilibili", "b23.tv": "bilibili",
  "youtube.com": "youtube", "www.youtube.com": "youtube", "m.youtube.com": "youtube", "youtu.be": "youtube",
  "youtube-nocookie.com": "youtube", "www.youtube-nocookie.com": "youtube",
};
const names: Record<TVMediaProvider, string> = { bilibili: "Bilibili", youtube: "YouTube", external: "视频平台" };

/** Match only parsed, explicitly allowed hosts; labels never determine identity. */
export function tvMediaProvider(value: string): TVMediaProvider {
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.port) return "external";
    return Object.hasOwn(providers, url.hostname) ? providers[url.hostname] : "external";
  } catch { return "external"; }
}

/** Preserve exact URLs, including part queries, and distinguish duplicate-platform entries. */
export function episodeMediaLinks(media: readonly TVMedia[], episode: string) {
  const links = media.filter(({ availability }) => availability !== "unavailable")
    .map((link) => ({ ...link, provider: tvMediaProvider(link.url) }));
  const totals = new Map<TVMediaProvider, number>();
  const seen = new Map<TVMediaProvider, number>();
  for (const { provider } of links) totals.set(provider, (totals.get(provider) ?? 0) + 1);
  return links.map((link) => {
    const index = (seen.get(link.provider) ?? 0) + 1;
    seen.set(link.provider, index);
    const platform = names[link.provider];
    const action = link.availability === "available" ? `在 ${platform} 观看${episode}` : `打开 ${platform} 的${episode}视频页面`;
    const distinction = totals.get(link.provider)! > 1 ? `，链接 ${index}` : "";
    return { ...link, accessibleName: `${action}：${link.label}${distinction}` };
  });
}
