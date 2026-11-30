import { getCollection } from "astro:content";
import { createBlogService } from "./blog.ts";

async function load() {
  const [posts, members] = await Promise.all([getCollection("blogPosts"), getCollection("members")]);
  return createBlogService(posts.map(p => p.data), members.map(({ id, data }) => ({
    id, nameJa: data.nameJa, nameZh: data.nameZh, status: data.status,
  })));
}
let cached: ReturnType<typeof load> | undefined;
export function getBlogService() {
  if (import.meta.env.DEV) return load();
  return cached ??= load().catch(error => {
    cached = undefined;
    throw error;
  });
}
export const getLatestBlogPosts = async (limit?: number) => (await getBlogService()).latest(limit);
export const getLatestBlogPostsByMember = async (id: string, limit?: number) => (await getBlogService()).latestByMember(id, limit);
export const getBlogPostsByMember = async (id: string) => (await getBlogService()).byMember(id);
export const getBlogPostById = async (id: string) => (await getBlogService()).post(id);
