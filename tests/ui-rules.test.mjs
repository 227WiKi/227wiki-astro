// Static checks for docs/ui-rules.md. Each test name is quoted by the rule it checks.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

/** Files covered by source checks; inherited styles and rendered layout still need review. */
export const RULED_FILES = [
  "src/pages/web/index.astro",
  "src/pages/web/[program]/index.astro",
  "src/pages/web/[program]/episodes/index.astro",
  "src/components/wiki/web/WebEpisodeList.astro",
  "src/components/wiki/web/WebEpisodeCards.astro",
  "src/components/wiki/web/WebPerson.astro",
  "src/components/wiki/program/ProgramCard.tsx",
  "src/components/wiki/program/ProgramIndex.astro",
  "src/components/wiki/program/EpisodeBrowser.astro",
  "src/components/wiki/program/EpisodeSelect.tsx",
  "src/components/wiki/program/EpisodeCard.astro",
  "src/components/wiki/program/EpisodeGrid.astro",
  "src/components/wiki/program/MediaLinks.astro",
  "src/pages/anime/index.astro",
  "src/pages/anime/[work]/index.astro",
  "src/components/wiki/anime/AnimeWorkCard.tsx",
  "src/components/wiki/anime/AnimeInfobox.astro",
  "src/components/wiki/anime/AnimeEpisodeCard.astro",
  "src/components/wiki/anime/AnimeEpisodeCards.astro",
  "src/components/wiki/anime/AnimeMusic.astro",
  "src/components/wiki/anime/AnimeStaffCast.astro",
  "src/pages/radio/index.astro",
  "src/pages/radio/[program]/index.astro",
  "src/pages/radio/[program]/episodes/index.astro",
  "src/components/wiki/radio/RadioEpisodeCard.astro",
  "src/components/wiki/radio/RadioEpisodeCards.astro",
  "src/components/wiki/radio/RadioProgramCard.tsx",
  "src/components/wiki/radio/RadioProgramInfobox.astro",
  "src/components/wiki/radio/RadioEpisodeBrowser.astro",
  "src/components/wiki/radio/RadioPeople.astro",
  "src/components/wiki/radio/RadioHosting.astro",
  "src/pages/tv/index.astro",
  "src/components/wiki/tv/TVProgramCard.tsx",
  "src/pages/tv/[program]/index.astro",
  "src/pages/tv/[program]/episodes/index.astro",
  "src/components/wiki/article/ContextNav.astro",
  "src/pages/tv/[program]/episodes/[episode].astro",
  "src/pages/tv/[program]/seasons/[season].astro",
  "src/components/wiki/tv/AppearanceList.astro",
  "src/components/wiki/tv/ProgramHeader.astro",
  "src/components/wiki/tv/ProgramInfobox.astro",
  "src/components/wiki/tv/EpisodeCard.astro",
  "src/components/wiki/tv/EpisodeCards.astro",
  "src/components/wiki/tv/SeasonCard.astro",
  "src/components/wiki/tv/SeasonCards.astro",
  "src/components/wiki/tv/EpisodeBrowser.astro",
  "src/components/wiki/tv/TVRedirect.astro",
  "src/components/wiki/tv/TVReferences.astro",
  "src/components/wiki/release/EditionSection.astro",
  "src/components/wiki/release/TrackList.astro",
  "src/components/wiki/release/BonusMediaList.astro",
  "src/components/wiki/release/MediaContentsTable.astro",
  "src/components/wiki/song/LyricsSection.astro",
  "src/pages/discography/songs/[slug].astro",
  "src/components/wiki/song/ListeningLinks.astro",
  "src/components/wiki/common/SectionCard.astro",
  "src/components/wiki/release/ReleaseInfobox.astro",
  "src/components/wiki/song/SongInfobox.astro",
  "src/components/wiki/live/LiveInfobox.astro",
  "src/components/wiki/live/LiveEventCard.tsx",
  "src/components/wiki/common/PageHeader.astro",
  "src/components/site/StaticHeaderNav.astro",
  "src/components/wiki/member/VoiceSampleReferences.astro",
  "src/components/wiki/MemberCard.astro",
  "src/pages/member/index.astro",
  "src/components/wiki/member/MemberRecentBlogs.astro",
  "src/components/wiki/member/MemberRecentBlogsScroller.tsx",
  "src/components/wiki/song/SongLiveHistory.astro",
  "src/components/wiki/song/SongLiveHistoryYear.astro",
  "src/components/wiki/song/SongLiveCard.tsx",
  "src/components/wiki/song/SongReleaseList.astro",
  "src/components/wiki/song/SongReleaseCard.tsx",
  "src/components/wiki/song/SongIndex.astro",
  "src/components/wiki/song/SongIndexItem.astro",
  "src/pages/discography/songs/index.astro",
  "src/styles/blog-prose.css",
  "src/components/blog/BlogArchivesView.astro",
  "src/components/blog/BlogAuthorCard.astro",
  "src/components/blog/BlogEmptyState.astro",
  "src/components/blog/BlogHeader.astro",
  "src/components/blog/BlogHomeView.astro",
  "src/components/blog/BlogLayout.astro",
  "src/components/blog/BlogMemberCard.astro",
  "src/components/blog/BlogMemberHeader.astro",
  "src/components/blog/BlogMembersView.astro",
  "src/components/blog/BlogPagination.astro",
  "src/components/blog/BlogPostAdjacent.astro",
  "src/components/blog/BlogPostBody.astro",
  "src/components/blog/BlogPostCard.tsx",
  "src/components/blog/BlogPostDetailView.astro",
  "src/components/blog/BlogPostGrid.astro",
  "src/components/blog/BlogReaderFab.astro",
  "src/components/blog/BlogSubnav.astro",
  "src/pages/blog/index.astro",
  "src/pages/blog/page/[page].astro",
  "src/pages/blog/posts/[id].astro",
  "src/pages/blog/members/index.astro",
  "src/pages/blog/member/[memberId]/index.astro",
  "src/pages/blog/member/[memberId]/page/[page].astro",
  "src/pages/blog/archives/index.astro",
  "src/pages/blog/archives/[year]/index.astro",
  "src/pages/blog/archives/[year]/page/[page].astro",
  "src/pages/blog/archives/[year]/[month]/index.astro",
  "src/pages/blog/archives/[year]/[month]/page/[page].astro",
];

const sources = RULED_FILES.map((file) => ({ file, text: fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8") }));
const styleBlocks = (text) => [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1]).join("\n");
const withoutComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

function eachFile(check) {
  for (const { file, text } of sources) {
    const clean = withoutComments(text);
    check(file, clean, file.endsWith(".css") ? clean : styleBlocks(clean));
  }
}

test("no capitals or wide letter spacing", () => {
  eachFile((file, text, css) => {
    assert(!/\buppercase\b|text-transform:\s*uppercase/.test(text), `${file}: uppercase`);
    assert(!/\btracking-(wide|wider|widest|\[)/.test(text), `${file}: wide tracking`);
    for (const [, value] of css.matchAll(/letter-spacing:\s*(-?[\d.]+)em/g)) assert(Number(value) <= 0.02, `${file}: letter-spacing ${value}em`);
  });
});

test("sizes come from the design system", () => {
  const typeRem = new Set([0.75, 0.875, 1, 1.125, 1.25, 1.5, 1.875, 2.25]);
  eachFile((file, text, css) => {
    const half = text.match(/\b-?(?:p[xytblrse]?|m[xytblrse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|bottom|left|right)-\d+\.5\b/);
    assert(!half, `${file}: half-step spacing ${half?.[0]}`);
    assert(!/\btext-\[/.test(text), `${file}: arbitrary font size`);
    assert(!/\btext-(?:[5-9]xl)\b/.test(text), `${file}: font size above the scale`);
    // Only interactive elements are controls; card/grid and image heights are layout.
    const controls = [...text.matchAll(/<(?:button|Button|a|input|select|textarea|summary)\b[^>]*>/g)].map(([tag]) => tag).join("\n");
    const height = controls.match(/\b(?:min-|max-)?h-(?:auto|\d|\[|px)/);
    assert(!height, `${file}: control height override ${height?.[0]} (use coss size variants)`);
    for (const [, value] of css.matchAll(/font-size:\s*([\d.]+)rem/g)) assert(typeRem.has(Number(value)), `${file}: font-size ${value}rem`);
    for (const [, prop, values] of css.matchAll(/\b(margin[\w-]*|padding[\w-]*|gap|column-gap|row-gap|grid-template-columns):\s*([^;}]+)/g)) {
      for (const [, n] of values.matchAll(/(-?[\d.]+)rem/g)) assert(Number.isInteger(Number(n) * 4), `${file}: ${prop} ${n}rem is not a multiple of 4px`);
      for (const [, n] of values.matchAll(/(-?[\d.]+)px/g)) assert(Number(n) % 4 === 0, `${file}: ${prop} ${n}px is not a multiple of 4px`);
    }
  });
});

test("colours come from tokens", () => {
  eachFile((file, text, css) => {
    assert(!/#[0-9a-f]{3,8}\b(?![\w-])/i.test(css), `${file}: hex colour`);
    assert(!/\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/.test(text), `${file}: colour literal`);
    assert(!/\b(?:bg|text|border|ring|fill|stroke)-(?:red|blue|green|yellow|purple|pink|indigo|violet|sky|cyan|teal|emerald|orange|amber|rose|slate|gray|zinc|neutral|stone|black|white)\b/.test(text), `${file}: palette colour instead of a token`);
    assert(!/(^|[;{\s])--[\w-]+\s*:/.test(css), `${file}: redefines a token`);
  });
});

test("no decorative effects", () => {
  eachFile((file, text) => {
    assert(!/gradient|backdrop-(?:blur|filter)|drop-shadow|\bshadow-(?:md|lg|xl|2xl|inner)\b|box-shadow|text-shadow|\bglow\b/.test(text), `${file}: decorative effect`);
  });
});

test("plain words", () => {
  eachFile((file, text) => {
    const copy = text.replace(/\b(?:className|class|href|key|id|aria-labelledby|data-[\w-]+)=(?:"[^"]*"|\{[^}]*\})/g, "");
    for (const term of ["关联", "曲目记录", "Song ID", "从未"]) assert(!copy.includes(term), `${file}: internal term "${term}"`);
    assert(!/\p{Extended_Pictographic}/u.test(copy), `${file}: emoji marker`);
    assert(!/（[^）]*）/.test(copy), `${file}: parenthetical aside`);
    assert(!/[·•]/.test(copy.replace(/\{\/\*[\s\S]*?\*\/\}/g, "")), `${file}: symbol used as a field separator (use a lucide icon)`);
  });
});
