import type { RadioEpisode } from "./radio-schema";
export type RadioProvider = "bilibili" | "youtube" | "spotify" | "apple" | "soundcloud" | "external";
const hosts: Record<string, RadioProvider> = {
  "bilibili.com": "bilibili", "www.bilibili.com": "bilibili", "m.bilibili.com": "bilibili", "b23.tv": "bilibili",
  "youtube.com": "youtube", "www.youtube.com": "youtube", "m.youtube.com": "youtube", "youtu.be": "youtube",
  "open.spotify.com": "spotify", "podcasts.apple.com": "apple", "soundcloud.com": "soundcloud", "www.soundcloud.com": "soundcloud",
};
const names = { bilibili: "Bilibili", youtube: "YouTube", spotify: "Spotify", apple: "Apple Podcasts", soundcloud: "SoundCloud", external: "发布平台" };
export function radioMediaProvider(value: string): RadioProvider {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password && !url.port && Object.hasOwn(hosts, url.hostname) ? hosts[url.hostname] : "external";
  } catch { return "external"; }
}
export function radioMediaLinks(media: RadioEpisode["media"], title: string) {
  const visible = media.filter(({ availability }) => availability !== "unavailable");
  const counts = new Map<RadioProvider, number>();
  for (const link of visible) { const provider = radioMediaProvider(link.url); counts.set(provider, (counts.get(provider) ?? 0) + 1); }
  // Keep every distinct item and every query string, even on the same platform.
  return visible.map((link, index) => {
    const provider = radioMediaProvider(link.url);
    const action = link.availability === "available" ? link.kind === "audio" ? "收听" : "观看" : "打开节目页面";
    const repeated = counts.get(provider)! > 1;
    const shortLabel = link.label.replace(/^(?:Bilibili|YouTube|Spotify|Apple Podcasts|SoundCloud)\s*/i, "").trim() || link.label;
    return { ...link, provider, visibleLabel: repeated ? shortLabel : undefined, accessibleName: `${names[provider]} ${action}：${title}，${link.label}，链接 ${index + 1}` };
  });
}
