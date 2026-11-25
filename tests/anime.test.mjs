import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import YAML from "yaml";
import { animeWorkSchema, animeEpisodeSchema } from "../src/lib/anime-schema.ts";
import {
  animeEpisodeAnchor,
  animeEpisodeHref,
  animeWorkHref,
  animePosterUrl,
  animeSongView,
  animeCastView,
  animeInfoboxRows,
  assertAnimeReferences,
  sortAnimeWorks,
  workEpisodes,
} from "../src/lib/anime.ts";

const readCollection = (dir) =>
  fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const text = fs.readFileSync(`${dir}/${file}`, "utf8");
      const frontmatter = text.match(/^---\n([\s\S]*?)\n---/)[1];
      const body = text.replace(/^---\n[\s\S]*?\n---\s*/, "").trim();
      return { id: file.replace(/\.md$/, ""), data: YAML.parse(frontmatter), body };
    });

const loadRealAnimeData = () => {
  const works = readCollection("src/content/anime/works").map((entry) => ({
    ...entry,
    data: animeWorkSchema.parse(entry.data),
  }));
  const episodes = readCollection("src/content/anime/episodes").map((entry) => ({
    ...entry,
    data: animeEpisodeSchema.parse(entry.data),
  }));
  const members = readCollection("src/content/members").map(({ id, data }) => ({
    id,
    data: { nameJa: data.nameJa, status: data.status, avatar: data.avatar },
  }));
  const songs = readCollection("src/content/songs").map(({ id, data }) => ({
    id,
    data: { titleJa: data.titleJa },
  }));
  return { works, episodes, members, songs };
};

test("Anime Work and Episode schemas enforce type-specific fields, URLs, dates and optionality", () => {
  const minimalWork = animeWorkSchema.parse({
    title: "示例动画",
    titleJa: "サンプルアニメ",
    type: "tv",
    typeLabel: "TV 动画",
    releaseYear: "2020",
    releasePeriod: "2020年",
    episodeCount: "12集",
    studio: "Studio Example",
    sortOrder: 1,
    description: "作品简介",
  });
  assert.equal(minimalWork.poster, undefined);
  assert.equal(minimalWork.director, undefined);
  assert.equal(minimalWork.music, undefined);
  assert.deepEqual(minimalWork.staff, []);
  assert.deepEqual(minimalWork.cast, []);
  assert.deepEqual(minimalWork.references, []);

  // Reject invalid poster paths and invalid URLs
  for (const poster of ["/abs/path.jpg", "../rel/path.jpg", "https://example.com/poster.jpg"]) {
    assert(!animeWorkSchema.safeParse({ ...minimalWork, poster }).success);
  }
  for (const officialUrl of ["javascript:alert(1)", "https://user:pass@example.com/", "https://example.com:8080/"]) {
    assert(!animeWorkSchema.safeParse({ ...minimalWork, officialUrl }).success);
  }

  // Main and special episodes require episodeNumber and title
  assert(
    animeEpisodeSchema.safeParse({
      work: "tv-anime",
      type: "main",
      episodeNumber: 1,
      numberLabel: "01",
      title: "第一集",
      sortOrder: 1,
    }).success,
  );
  assert(
    !animeEpisodeSchema.safeParse({
      work: "tv-anime",
      type: "main",
      numberLabel: "01",
      title: "第一集",
      sortOrder: 1,
    }).success,
  );
  assert(
    !animeEpisodeSchema.safeParse({
      work: "tv-anime",
      type: "special",
      episodeNumber: 13,
      numberLabel: "第13集",
      sortOrder: 13,
    }).success,
  );

  // Short episodes require mainCharacter and releaseDate, and forbid invented titles
  assert(
    animeEpisodeSchema.safeParse({
      work: "ano-hi-no-kanojo-tachi",
      type: "short",
      numberLabel: "day01",
      mainCharacter: "滝川みう",
      releaseDate: "2018-03-24",
      sortOrder: 1,
    }).success,
  );
  assert(
    !animeEpisodeSchema.safeParse({
      work: "ano-hi-no-kanojo-tachi",
      type: "short",
      numberLabel: "day01",
      mainCharacter: "滝川みう",
      releaseDate: "2018-02-30",
      sortOrder: 1,
    }).success,
  );
  assert(
    !animeEpisodeSchema.safeParse({
      work: "ano-hi-no-kanojo-tachi",
      type: "short",
      numberLabel: "day01",
      mainCharacter: "滝川みう",
      releaseDate: "2018-03-24",
      title: "虚构标题",
      sortOrder: 1,
    }).success,
  );
});

test("Anime reference integrity rejects invalid works, duplicate numbers, unknown songs and unknown members", () => {
  const base = loadRealAnimeData();
  assert.doesNotThrow(() => assertAnimeReferences(base));

  const mutations = [
    (d) => {
      d.episodes[0].data.work = "missing-work";
    },
    (d) => {
      d.episodes[1].id = d.episodes[0].id;
    },
    (d) => {
      const sameWork = d.episodes.filter((ep) => ep.data.work === "tv-anime");
      sameWork[1].data.episodeNumber = sameWork[0].data.episodeNumber;
    },
    (d) => {
      const sameWork = d.episodes.filter((ep) => ep.data.work === "tv-anime");
      const special = sameWork.find((ep) => ep.data.type === "special");
      special.data.episodeNumber = 1;
    },
    (d) => {
      const sameWork = d.episodes.filter((ep) => ep.data.work === "ano-hi-no-kanojo-tachi");
      sameWork[1].data.numberLabel = sameWork[0].data.numberLabel;
    },
    (d) => {
      const sameWork = d.episodes.filter((ep) => ep.data.work === "tv-anime");
      sameWork[1].data.sortOrder = sameWork[0].data.sortOrder;
    },
    (d) => {
      d.works[1].data.sortOrder = d.works[0].data.sortOrder;
    },
    (d) => {
      const tv = d.works.find((w) => w.id === "tv-anime");
      tv.data.cast[0].member = "unknown-member";
    },
    (d) => {
      const tv = d.works.find((w) => w.id === "tv-anime");
      tv.data.music.themes[0].song = "unknown-song";
    },
    (d) => {
      const ep = d.episodes.find((e) => e.id === "tv-anime-03");
      ep.data.relatedSong = { titleJa: "One of them", song: "unknown-song" };
    },
  ];

  for (const mutate of mutations) {
    const clone = structuredClone(base);
    mutate(clone);
    assert.throws(() => assertAnimeReferences(clone));
  }
});

test("Song and Member helpers link only verified IDs and never fuzzy-match or link Characters", () => {
  const { members, songs } = loadRealAnimeData();

  // Existing Song ID resolves to Song Detail route
  const linkedSong = animeSongView(
    { titleJa: "僕は存在していなかった", song: "boku-wa-sonzai-shiteinakatta" },
    songs,
  );
  assert.equal(linkedSong.href, "/discography/songs/boku-wa-sonzai-shiteinakatta/");
  assert.equal(linkedSong.titleJa, "僕は存在していなかった");

  // Unlinked song with same title does NOT fuzzy-match by string
  const unlinkedSameTitle = animeSongView({ titleJa: "僕は存在していなかった" }, songs);
  assert.equal(unlinkedSameTitle.href, undefined);

  // Unmigrated anime song stays plain text
  const unmigratedSong = animeSongView({ titleJa: "ムズイ" }, songs);
  assert.equal(unmigratedSong.href, undefined);
  assert.equal(unmigratedSong.titleJa, "ムズイ");

  // Member link and avatar resolve only via explicit member ID
  const linkedCast = animeCastView({ character: "滝川みう", actorName: "西條和", member: "nagomi" }, members);
  assert.equal(linkedCast.character, "滝川みう");
  assert.equal(linkedCast.actorName, "西條和");
  assert.equal(linkedCast.href, "/member/nagomi/");
  assert.equal(linkedCast.avatar, "https://res.227wiki.eu.org/members/nagomi/profile/avatars/graduated.jpg");

  const unlinkedCast = animeCastView({ character: "滝川みう", actorName: "西條和" }, members);
  assert.equal(unlinkedCast.href, undefined);
  assert.equal(unlinkedCast.avatar, undefined);
});

test("Anime data completeness matches legacy Wiki for both Works and all 22 Episodes", () => {
  const data = loadRealAnimeData();
  assertAnimeReferences(data);

  const sortedWorks = sortAnimeWorks(data.works);
  assert.deepEqual(
    sortedWorks.map(({ id }) => id),
    ["tv-anime", "ano-hi-no-kanojo-tachi"],
  );
  assert.equal(data.episodes.length, 22);

  // 1. TV Anime work & episodes
  const tvWork = sortedWorks[0];
  assert.equal(tvWork.data.title, "TV动画《22/7》");
  assert.equal(tvWork.data.titleJa, "22/7");
  assert.equal(tvWork.data.studio, "A-1 Pictures");
  assert.equal(tvWork.data.director, "阿保孝雄");
  assert.equal(tvWork.data.poster, "assets/anime/tv-anime-original.jpg");
  assert.equal(animePosterUrl(tvWork.data.poster), "/assets/anime/tv-anime-original.jpg");
  assert.deepEqual(
    animeInfoboxRows(tvWork.data).map(({ label, value }) => [label, value]),
    [
      ["作品名称", "22/7"],
      ["作品类型", "TV 动画"],
      ["播出时间", "2020年1月–3月"],
      ["集数", "正篇12集 + 番外篇1集"],
      ["导演", "阿保孝雄"],
      ["动画制作", "A-1 Pictures"],
      ["制作", "ANIME 22/7"],
    ],
  );

  const tvEpisodes = workEpisodes(data.episodes, "tv-anime");
  const tvMain = tvEpisodes.filter(({ data: ep }) => ep.type === "main");
  const tvSpecial = tvEpisodes.filter(({ data: ep }) => ep.type === "special");
  assert.equal(tvMain.length, 12);
  assert.equal(tvSpecial.length, 1);

  const expectedMainTitles = [
    ["01", "さよなら、私のささやかな世界", "https://227anime.com/story/?id=ep01"],
    ["02", "めまいの真ん中", "https://227anime.com/story/?id=ep02"],
    ["03", "こんにちは、新しい世界", "https://227anime.com/story/?id=ep03"],
    ["04", "約束に咲く花", "https://227anime.com/story/?id=ep04"],
    ["05", "ひっくり返せばええねんで！", "https://227anime.com/story/?id=ep05"],
    ["06", "偶数と奇数のあいだ", "https://227anime.com/story/?id=ep06"],
    ["07", "ハッピー☆ジェット☆コースター", "https://227anime.com/story/?id=ep07"],
    ["08", "ゆめみるロボット", "https://227anime.com/story/?id=ep08"],
    ["09", "お星さまのララバイ", "https://227anime.com/story/?id=ep09"],
    ["10", "さよなら、私たちの世界", "https://227anime.com/story/?id=ep10"],
    ["11", "ただその背中を追いつづけて", "https://227anime.com/story/?id=ep11"],
    ["12", "ナナブンノニジュウニ", "https://227anime.com/story/?id=ep12"],
  ];
  assert.deepEqual(
    tvMain.map(({ data: ep }) => [ep.numberLabel, ep.title, ep.officialUrl]),
    expectedMainTitles,
  );
  assert.equal(animeWorkHref("tv-anime"), "/anime/tv-anime/");
  assert.equal(animeEpisodeAnchor(tvMain[0]), "episode-01");
  assert.equal(animeEpisodeHref(tvMain[0]), "/anime/tv-anime/#episode-01");

  // Special episode 13
  const special13 = tvSpecial[0];
  assert.equal(special13.data.episodeNumber, 13);
  assert.equal(special13.data.numberLabel, "第13集");
  assert.equal(special13.data.title, "８＋３＝？");
  assert.equal(special13.data.note, "Blu-ray & DVD Vol.6 收录");
  assert.equal(special13.data.officialUrl, "https://227anime.com/story/?id=ep13");
  assert.equal(animeEpisodeHref(special13), "/anime/tv-anime/#special-13");

  // Music: OP/ED + 9 episode character songs
  assert.deepEqual(
    tvWork.data.music.themes.map(({ label, titleJa }) => [label, titleJa]),
    [
      ["片头曲", "ムズイ"],
      ["片尾曲", "空のエメラルド"],
    ],
  );
  const expectedEpisodeSongs = [
    [3, "03", "One of them"],
    [4, "04", "生きることに楽になりたい"],
    [5, "05", "夢の船"],
    [6, "06", "優等生じゃつまらない"],
    [7, "07", "人生はワルツ"],
    [8, "08", "感情無用論"],
    [9, "09", "Moonlight"],
    [11, "11", "孤独は嫌いじゃない"],
    [13, "13", "神様に指を差された僕たち"],
  ];
  assert.deepEqual(
    tvWork.data.music.episodeSongs.map(({ episodeNumber, numberLabel, titleJa }) => [
      episodeNumber,
      numberLabel,
      titleJa,
    ]),
    expectedEpisodeSongs,
  );
  assert.deepEqual(
    tvEpisodes
      .filter(({ data: ep }) => ep.relatedSong)
      .map(({ data: ep }) => [ep.episodeNumber, ep.relatedSong.titleJa]),
    expectedEpisodeSongs.map(([num, , titleJa]) => [num, titleJa]),
  );

  // Staff (8 groups) and Cast (11 pairs) for TV Anime
  assert.equal(tvWork.data.staff.length, 8);
  assert.equal(tvWork.data.cast.length, 11);
  for (const item of tvWork.data.cast) {
    const view = animeCastView(item, data.members);
    assert.match(view.href, /^\/member\/[a-z]+\/$/);
    assert.match(view.avatar, /^https:\/\/res\.227wiki\.eu\.org\/members\/[a-z]+\/profile\/avatars\/.+\.jpg$/);
  }

  // 2. Ano Hi no Kanojo-tachi work & episodes
  const anoHiWork = sortedWorks[1];
  assert.equal(anoHiWork.data.title, "あの日の彼女たち");
  assert.equal(anoHiWork.data.studio, "CloverWorks");
  assert.equal(anoHiWork.data.director, "若林信");
  assert.equal(anoHiWork.data.poster, "assets/anime/ano-hi-cover.jpg");
  assert.equal(animePosterUrl(anoHiWork.data.poster), "/assets/anime/ano-hi-cover.jpg");
  assert.equal(anoHiWork.data.music, undefined);
  assert.equal(anoHiWork.data.staff.length, 3);
  assert.equal(anoHiWork.data.cast.length, 0);
  assert.deepEqual(
    animeInfoboxRows(anoHiWork.data).map(({ label, value }) => [label, value]),
    [
      ["作品名称", "あの日の彼女たち"],
      ["作品类型", "角色短篇动画"],
      ["公开时间", "2018年、2025年"],
      ["集数", "9集"],
      ["导演", "若林信"],
      ["角色设计、作画监督", "堀口悠紀子"],
      ["动画制作", "CloverWorks"],
    ],
  );
  assert.deepEqual(anoHiWork.data.references, [
    {
      label: "22/7 OFFICIAL YouTube CHANNEL",
      url: "https://www.youtube.com/channel/UChaMqqXSn8BpWdShqFSPhpQ",
    },
  ]);

  const anoHiEpisodes = workEpisodes(data.episodes, "ano-hi-no-kanojo-tachi");
  assert.equal(anoHiEpisodes.length, 9);
  const expectedShorts = [
    ["day01", "滝川みう", "2018-03-24", "https://www.bilibili.com/video/BV1kW411g78V"],
    ["day02", "河野都", "2018-03-24", "https://www.bilibili.com/video/BV1kW411g7yF"],
    ["day03", "立川絢香", "2018-05-25", "https://www.bilibili.com/video/BV1kW411N7ox"],
    ["day04", "佐藤麗華", "2018-07-07", "https://www.bilibili.com/video/BV1Hs411p79S"],
    ["day05", "斎藤ニコル", "2018-09-16", "https://www.bilibili.com/video/BV1EW411k7Jv"],
    ["day06", "丸山あかね", "2018-10-07", "https://www.bilibili.com/video/BV19W411y79V"],
    ["day07", "戸田ジュン", "2018-10-07", "https://www.bilibili.com/video/BV12W411y7CU"],
    ["day08", "藤間桜", "2018-11-12", "https://www.bilibili.com/video/BV14t411U7rr"],
    ["day09", "滝川みう", "2025-09-01", "https://www.bilibili.com/video/BV1fJaKz1EfJ"],
  ];
  assert.deepEqual(
    anoHiEpisodes.map(({ data: ep }) => [
      ep.numberLabel,
      ep.mainCharacter,
      ep.releaseDate,
      ep.mediaLinks[0]?.url,
    ]),
    expectedShorts,
  );
  assert.equal(animeEpisodeHref(anoHiEpisodes[0]), "/anime/ano-hi-no-kanojo-tachi/#day01");
  assert.equal(animeEpisodeHref(anoHiEpisodes[8]), "/anime/ano-hi-no-kanojo-tachi/#day09");
  assert.equal(anoHiEpisodes[8].data.mediaLinks.length, 1);
  assert.equal(anoHiEpisodes[8].data.mediaLinks[0].provider, "bilibili");

  // 3. Migrated image files match legacy Wiki originals bit-for-bit
  for (const file of ["tv-anime-original.jpg", "ano-hi-cover.jpg"]) {
    const legacyHash = crypto
      .createHash("sha256")
      .update(fs.readFileSync(`../227WiKi/docs/assets/anime/${file}`))
      .digest("hex");
    const migratedHash = crypto
      .createHash("sha256")
      .update(fs.readFileSync(`public/assets/anime/${file}`))
      .digest("hex");
    assert.equal(migratedHash, legacyHash, `${file} hash mismatch`);
  }
});

test("Anime routes and anchors follow exact Work-only routing without Episode pages", () => {
  const data = loadRealAnimeData();
  const tvEpisodes = workEpisodes(data.episodes, "tv-anime");
  const anoHiEpisodes = workEpisodes(data.episodes, "ano-hi-no-kanojo-tachi");

  assert.deepEqual(
    tvEpisodes.map((ep) => animeEpisodeAnchor(ep)),
    [
      "episode-01",
      "episode-02",
      "episode-03",
      "episode-04",
      "episode-05",
      "episode-06",
      "episode-07",
      "episode-08",
      "episode-09",
      "episode-10",
      "episode-11",
      "episode-12",
      "special-13",
    ],
  );
  assert.deepEqual(
    anoHiEpisodes.map((ep) => animeEpisodeAnchor(ep)),
    ["day01", "day02", "day03", "day04", "day05", "day06", "day07", "day08", "day09"],
  );

  if (fs.existsSync("dist/anime")) {
    assert(fs.existsSync("dist/anime/index.html"));
    assert(fs.existsSync("dist/anime/tv-anime/index.html"));
    assert(fs.existsSync("dist/anime/ano-hi-no-kanojo-tachi/index.html"));
    assert(!fs.existsSync("dist/anime/tv-anime/episode-01/index.html"));
    assert(!fs.existsSync("dist/anime/ano-hi-no-kanojo-tachi/day01/index.html"));

    const tvHtml = fs.readFileSync("dist/anime/tv-anime/index.html", "utf8");
    const anoHiHtml = fs.readFileSync("dist/anime/ano-hi-no-kanojo-tachi/index.html", "utf8");
    for (const ep of tvEpisodes) {
      assert(tvHtml.includes(`id="${animeEpisodeAnchor(ep)}"`));
    }
    for (const ep of anoHiEpisodes) {
      assert(anoHiHtml.includes(`id="${animeEpisodeAnchor(ep)}"`));
    }
    assert(!/<iframe\b/i.test(tvHtml));
    assert(!/<iframe\b/i.test(anoHiHtml));
    assert(!/href="\/character\/[^"/]+\//.test(tvHtml));
    assert(!/href="\/character\/[^"/]+\//.test(anoHiHtml));
  }
});

