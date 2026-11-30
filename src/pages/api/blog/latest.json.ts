import { getLatestBlogPosts } from "../../../lib/blog-content";
import { latestResponse } from "../../../lib/blog-api";

export const GET = async () => Response.json(latestResponse(await getLatestBlogPosts()));
