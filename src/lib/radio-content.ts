import { getCollection } from "astro:content";
import { assertRadioReferences } from "./radio";
export async function loadRadioContent() {
  const [programs, episodes, members] = await Promise.all([getCollection("radioPrograms"), getCollection("radioEpisodes"), getCollection("members")]);
  const content = { programs, episodes, members };
  assertRadioReferences(content);
  return content;
}
