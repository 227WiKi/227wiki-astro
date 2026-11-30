import { pageSize, type BlogPostMetadata } from "./blog.ts";
import { blogUrls } from "./blog-urls.ts";

export function latestResponse(posts: BlogPostMetadata[], urls = blogUrls) {
  return { posts: posts.slice(0, pageSize).map(({ id, title, date, author, memberId, cover, translated }) => ({
    id, title, date, author, memberId, cover, href: urls.post(id), translated,
  })) };
}
export function legacyResponse(posts: BlogPostMetadata[], urls = blogUrls) {
  return posts.slice(0, 4).map(p => ({ title: p.title, date: p.date.replaceAll("-", "."),
    link: urls.absolute(urls.post(p.id)), cover: p.cover ?? "", author: p.memberId ? p.author : "22/7" }));
}
