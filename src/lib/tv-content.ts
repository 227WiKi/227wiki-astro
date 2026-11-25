import { getCollection } from "astro:content";
import { assertTVReferences } from "./tv";

export async function loadTVContent() {
  const [programs, seasons, episodes, people, members, songs, liveEvents] = await Promise.all([
    getCollection("tvPrograms"), getCollection("tvSeasons"), getCollection("tvEpisodes"),
    getCollection("tvPeople"), getCollection("members"), getCollection("songs"), getCollection("liveEvents"),
  ]);
  const data = { programs, seasons, episodes, people, members, songs, liveEvents };
  assertTVReferences(data);
  return data;
}
