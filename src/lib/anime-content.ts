import { getCollection } from "astro:content";
import { assertAnimeReferences } from "./anime";

export async function loadAnimeContent() {
  const [works, episodes, members, songs] = await Promise.all([
    getCollection("animeWorks"),
    getCollection("animeEpisodes"),
    getCollection("members"),
    getCollection("songs"),
  ]);
  const content = { works, episodes, members, songs };
  assertAnimeReferences(content);
  return content;
}
