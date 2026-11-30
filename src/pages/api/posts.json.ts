import { getLatestBlogPosts } from "../../lib/blog-content";
import { legacyResponse } from "../../lib/blog-api";

export const GET = async () => Response.json(legacyResponse(await getLatestBlogPosts(4)));
