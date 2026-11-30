import type { APIRoute } from "astro";
import { getBlogService } from "../../../../../lib/blog-content";
import { latestResponse } from "../../../../../lib/blog-api";

export async function getStaticPaths() {
  const blog = await getBlogService();
  return blog.knownMemberIds().map(memberId => ({ params: { memberId } }));
}
export const GET: APIRoute = async ({ params }) => {
  const blog = await getBlogService();
  return Response.json(latestResponse(blog.latestByMember(params.memberId!)));
};
