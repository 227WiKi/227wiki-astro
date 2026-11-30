import { siteUrl } from "./site.ts";

export const hexoOrigin = "https://blog.227wiki.eu.org";
export const defaultBlogCover = "/assets/blog-cover-fallback.png";

export const authorAliases: Record<string, string> = {
  "椎名櫻月": "satsuki",
  "宮瀨玲奈": "reina",
  "白澤加奈惠": "kanae",
};

// Source files known to be unpublishable. Any other excluded file fails the full build.
export const excludedPostIds: readonly string[] = [
  "2da548017d991f0be6f55a1be1c98ca6",
];

export const blogConfig = {
  origin: siteUrl,
  prefix: "/blog",
  canonicalOrigin: siteUrl,
  canonicalPrefix: "/blog",
  featuredId: "a88ec2fbf194c506029c912474deb59e",
};
