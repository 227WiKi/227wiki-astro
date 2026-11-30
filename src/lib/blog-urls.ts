import { blogConfig } from "../config/blog.ts";

function prefixPath(prefix: string) {
  if (!/^(?:\/[a-z0-9-]+)*\/?$/.test(prefix)) throw Error("Invalid blog prefix");
  return prefix.replace(/\/$/, "");
}
function pagePath(page: number) {
  if (!Number.isSafeInteger(page) || page < 1) throw RangeError("Invalid page");
  return page === 1 ? "" : `page/${page}/`;
}
function postPath(id: string) {
  if (!/^[0-9a-f]{32}$/.test(id)) throw Error("Invalid blog ID");
  return `posts/${id}/`;
}
export function archiveKey(year: string, month?: string) {
  if (!/^\d{4}$/.test(year) || (month !== undefined && !/^(0[1-9]|1[0-2])$/.test(month))) throw Error("Invalid archive");
  return month === undefined ? year : year + "-" + month;
}

export function createBlogUrls({ origin = blogConfig.origin, prefix = blogConfig.prefix,
  canonicalOrigin = origin, canonicalPrefix = prefix }: Partial<Pick<typeof blogConfig, "origin" | "prefix" | "canonicalOrigin" | "canonicalPrefix">> = {}) {
  const base = prefixPath(prefix) + "/";
  return {
    home: (page = 1) => base + pagePath(page),
    post: (id: string) => base + postPath(id),
    members: () => base + "members/",
    member: (id: string, page = 1) => {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw Error("Invalid member ID");
      return base + "member/" + id + "/" + pagePath(page);
    },
    archives: () => base + "archives/",
    archive: (year: string, month?: string, page = 1) =>
      base + "archives/" + archiveKey(year, month).replace("-", "/") + "/" + pagePath(page),
    absolute: (pathname: string) => {
      if (!pathname.startsWith("/") || pathname.startsWith("//") || pathname.includes("\\")) throw Error("Expected a site path");
      return new URL(pathname, origin).href;
    },
    canonical: (id: string) => new URL(prefixPath(canonicalPrefix) + "/" + postPath(id), canonicalOrigin).href,
  };
}

export type BlogUrls = ReturnType<typeof createBlogUrls>;
export const blogUrls = createBlogUrls(blogConfig);
export function historicalUrl({ id, date }: { id: string; date: string }) {
  return "/" + date.replaceAll("-", "/") + "/" + id + "/";
}
