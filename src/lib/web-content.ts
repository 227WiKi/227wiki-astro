import { getCollection } from "astro:content";
import { assertWebReferences } from "./web";

export async function loadWebContent() {
  const [programs, episodes, archives, members] = await Promise.all([
    getCollection("webPrograms"),
    getCollection("webEpisodes"),
    getCollection("webArchives"),
    getCollection("members"),
  ]);
  assertWebReferences(programs, episodes, archives, members);
  return { programs, episodes, archives, members };
}
