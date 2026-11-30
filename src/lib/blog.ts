import type { CollectionEntry } from "astro:content";
import { authorAliases, blogConfig } from "../config/blog.ts";
import { archiveKey, createBlogUrls, historicalUrl } from "./blog-urls.ts";

export type BlogSourcePost = CollectionEntry<"blogPosts">["data"];
export type BlogMember = Pick<CollectionEntry<"members">["data"], "nameJa" | "nameZh" | "status"> & { id: string };
export type BlogPostMetadata = Readonly<{
  id: string; title: string; date: string; author: string; memberId: string | null;
  description?: string; cover: string | null; translated: boolean;
}>;
export type BlogPost = BlogPostMetadata & { originalHtml: string; translatedHtml?: string };
export interface BlogPage {
  posts: BlogPostMetadata[];
  currentPage: number | null;
  pageSize: number;
  totalPosts: number;
  totalPages: number;
}
export const pageSize = 12;

function addToGroup<T>(map: Map<string, T[]>, key: string, item: T) {
  const group = map.get(key);
  if (group) group.push(item);
  else map.set(key, [item]);
}
const compare = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;

function paginate(posts: BlogPostMetadata[], currentPage: number): BlogPage | null {
  if (!Number.isSafeInteger(currentPage) || currentPage < 1) throw RangeError("Expected a positive integer page");
  const totalPages = Math.ceil(posts.length / pageSize);
  if (currentPage > (totalPages || 1)) return null;
  const start = (currentPage - 1) * pageSize;
  return { posts: posts.slice(start, start + pageSize), currentPage: totalPages ? currentPage : null,
    pageSize, totalPosts: posts.length, totalPages };
}

function take<T>(posts: T[], limit: number) {
  if (!Number.isSafeInteger(limit) || limit < 0) throw RangeError("Expected a nonnegative integer limit");
  return posts.slice(0, limit);
}

// FNV-1a gives stable, seed-dependent ranks across JS runtimes.
function rank(seed: string, id: string) {
  let hash = 2166136261;
  for (const char of seed + "/" + id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

export function createBlogService(source: BlogSourcePost[], members: BlogMember[], featuredId = blogConfig.featuredId) {
  const names = new Map<string, Set<string>>();
  const register = (name: string, id: string) => {
    const ids = names.get(name) ?? new Set();
    ids.add(id);
    names.set(name, ids);
  };
  for (const member of members) {
    register(member.nameJa, member.id);
    if (member.nameZh) register(member.nameZh, member.id);
  }
  for (const [name, id] of Object.entries(authorAliases)) if (members.some(m => m.id === id)) register(name, id);

  function resolveAuthor(author: string) { return [...(names.get(author) ?? [])]; }
  const details = new Map<string, BlogSourcePost>();
  const byId = new Map<string, BlogPostMetadata>();
  const posts = source.map(raw => {
    const ids = resolveAuthor(raw.author);
    const agrees = raw.otherAuthorNames.every(name => {
      const alternate = resolveAuthor(name);
      return alternate.length === 1 && alternate[0] === ids[0];
    });
    const post: BlogPostMetadata = { id: raw.id, date: raw.date, title: raw.title, author: raw.author,
      memberId: agrees && ids.length === 1 ? ids[0] : null,
      description: raw.description, cover: raw.cover ?? null, translated: !!raw.translatedHtml };
    details.set(raw.id, raw);
    byId.set(raw.id, post);
    return post;
  }).sort((a,b) => compare(b.date, a.date) || compare(a.id, b.id));

  const byMember = new Map<string, BlogPostMetadata[]>();
  const byPeriod = new Map<string, BlogPostMetadata[]>();
  const archive = new Map<string, Map<string, number>>();
  const positions = new Map<string, number>();
  for (const post of posts) {
    if (post.memberId) {
      positions.set(post.id, byMember.get(post.memberId)?.length ?? 0);
      addToGroup(byMember, post.memberId, post);
    }
    const year = post.date.slice(0,4);
    const month = post.date.slice(5,7);
    addToGroup(byPeriod, year, post);
    addToGroup(byPeriod, year + "-" + month, post);
    const months = archive.get(year) ?? new Map();
    months.set(month, (months.get(month) ?? 0) + 1);
    archive.set(year, months);
  }
  const memberPosts = (id: string) => byMember.get(id) ?? [];
  const archivePosts = (year: string, month?: string) => byPeriod.get(archiveKey(year, month)) ?? [];
  const featured = byId.get(featuredId) ?? null;
  function recommendations(seed = "227", limit = 6) {
    const candidates = posts.filter(p => p !== featured).map(post => ({ post, rank: rank(seed, post.id) }))
      .sort((a,b) => a.rank - b.rank || compare(a.post.id, b.post.id));
    const authors = new Set<string>();
    const first: BlogPostMetadata[] = [];
    const rest: BlogPostMetadata[] = [];
    for (const { post } of candidates) {
      const author = post.memberId ?? "author:" + post.author;
      (authors.has(author) ? rest : first).push(post);
      authors.add(author);
    }
    return take(first.concat(rest), limit);
  }
  return {
    all: () => posts.slice(), count: () => posts.length, resolveAuthor,
    latest: (limit = pageSize) => take(posts, limit),
    latestByMember: (id: string, limit = pageSize) => take(memberPosts(id), limit),
    byMember: (id: string) => memberPosts(id).slice(),
    post: (id: string): BlogPost | null => {
      const raw = details.get(id);
      return raw ? { ...byId.get(id)!, originalHtml: raw.originalHtml, translatedHtml: raw.translatedHtml } : null;
    },
    page: (page = 1) => paginate(posts, page),
    memberPage: (id: string, page = 1) => paginate(memberPosts(id), page),
    archivePage: (year: string, month?: string, page = 1) => paginate(archivePosts(year, month), page),
    archives: () => [...archive].map(([year, months]) => ({ year, count: byPeriod.get(year)!.length,
      months: [...months].map(([month, count]) => ({ month, count })) })),
    members: () => members.filter(m => byMember.has(m.id)).sort((a, b) => compare(a.id, b.id)).map(m => ({ ...m, count: memberPosts(m.id).length })),
    knownMemberIds: () => members.map(m => m.id),
    adjacent: (id: string) => {
      const post = byId.get(id);
      const index = positions.get(id);
      if (!post?.memberId || index === undefined) return { older: null, newer: null };
      const group = memberPosts(post.memberId);
      return { older: group[index + 1] ?? null, newer: group[index - 1] ?? null };
    },
    featured: () => featured, recommendations,
    randomCandidates: () => posts.map(p => p.id),
    redirects: (urls = standalone) => posts.map(p => ({ from: historicalUrl(p), to: urls.post(p.id) })),
  };
}

export type BlogService = ReturnType<typeof createBlogService>;

const standalone = createBlogUrls({ prefix: "" });
