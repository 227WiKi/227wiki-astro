import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parse } from "parse5";
import { readBlogSource, resolveBlogSource } from "../scripts/lib/blog/source.mjs";
import { blogUrls } from "../src/lib/blog-urls.ts";

const root = new URL("../", import.meta.url);
const dist = new URL("../dist/", import.meta.url);
const fallback = "/assets/blog-cover-fallback.png";
const attr = (node, name) => node?.attrs?.find((item) => item.name === name)?.value;
const textOf = (node) =>
  node?.nodeName === "#text" ? node.value : (node?.childNodes ?? []).map(textOf).join("");
function descendants(node, predicate) {
  return (node?.childNodes ?? []).flatMap((child) => [
    ...(predicate(child) ? [child] : []),
    ...descendants(child, predicate),
  ]);
}
const hasBuild = fs.existsSync(new URL("blog/index.html", dist));
const readDoc = (relative) => parse(fs.readFileSync(new URL(relative, dist), "utf8"));

test("Member articles show up to three recent blog cards in API order before their references", {
  skip: !hasBuild && "Run the full build to check Blog output",
}, () => {
  const cases = [
    { memberId: "mao", count: 3, hasFootnotes: true },
    { memberId: "nagomi", count: 3, hasFootnotes: true, hasSources: true },
    { memberId: "emma", count: 2 },
    { memberId: "mei", count: 0 },
  ];
  for (const { memberId, count, hasFootnotes, hasSources } of cases) {
    const doc = readDoc(`member/${memberId}/index.html`);
    const [afterMain] = descendants(doc, (node) => (attr(node, "class") ?? "").split(/\s+/).includes("article-after-main"));
    if (count === 0) {
      assert.equal(afterMain, undefined, `${memberId} should have no after-main section`);
      assert.equal(descendants(doc, (node) => attr(node, "id") === "recent-blog").length, 0);
      continue;
    }

    const [recentBlogs] = descendants(afterMain, (node) => attr(node, "aria-labelledby") === "recent-blog");
    assert.ok(recentBlogs, `${memberId} should have recent blogs below the article`);
    const [heading] = descendants(recentBlogs, (node) => node.tagName === "h2" && attr(node, "id") === "recent-blog");
    assert.ok(heading);
    const content = descendants(afterMain, (node) => node.tagName !== undefined);
    if (hasFootnotes) {
      const footnoteIndex = content.findIndex((node) => attr(node, "data-footnotes") !== undefined);
      assert.ok(footnoteIndex > content.indexOf(heading), `${memberId}: footnotes should follow recent blogs`);
    }
    if (hasSources) {
      const sourceIndex = content.findIndex((node) => attr(node, "id") === "资料来源");
      assert.ok(sourceIndex > content.indexOf(heading), `${memberId}: source notes should follow recent blogs`);
    }
    const [moreLink, ...articleLinks] = descendants(recentBlogs, (node) => node.tagName === "a");
    assert.equal(attr(moreLink, "href"), blogUrls.member(memberId));
    assert.equal(textOf(moreLink).trim(), "查看更多");
    assert.equal(descendants(recentBlogs, (node) => attr(node, "data-slot") === "card").length, count);

    const api = JSON.parse(fs.readFileSync(new URL(`api/blog/member/${memberId}/latest.json`, dist), "utf8"));
    const postHrefs = api.posts.slice(0, 3).map((post) => post.href);
    assert.deepEqual(articleLinks.map((node) => attr(node, "href")), postHrefs);
  }
});

test("Blog detail shows only configured covers while listing cards still use the fallback", {
  skip: !hasBuild && "Run the full build to check Blog output",
}, () => {
  const headerContent = (doc) => {
    const [article] = descendants(doc, (node) => node.tagName === "article");
    const [header] = descendants(article, (node) => node.tagName === "header");
    return descendants(header, (node) => node.tagName === "h1" || node.tagName === "img");
  };
  const noCoverId = "aadd25525b0a15dd7a831fea9d791828";
  const detail = readDoc(`blog/posts/${noCoverId}/index.html`);
  assert.deepEqual(headerContent(detail).map((node) => node.tagName), ["h1"]);
  assert.equal(attr(descendants(detail, (node) => attr(node, "rel") === "canonical")[0], "href"), blogUrls.canonical(noCoverId));

  const withCover = readDoc("blog/posts/a37409d244b2e2633cf15f05e5b79a4c/index.html");
  const coverAndTitle = headerContent(withCover);
  assert.deepEqual(coverAndTitle.map((node) => node.tagName), ["img", "h1"]);
  assert.notEqual(attr(coverAndTitle[0], "data-blog-cover"), undefined);
  const [cover] = coverAndTitle;
  assert.ok(attr(cover, "src") && attr(cover, "src") !== fallback);
  assert.equal(attr(cover, "fetchpriority"), "high");
  assert.equal(attr(cover, "loading"), "eager");
  assert.ok(Number(attr(cover, "width")) > 0 && Number(attr(cover, "height")) > 0);

  const listing = readDoc("blog/member/emma/index.html");
  const [postCardLink] = descendants(listing, (node) => node.tagName === "a" && attr(node, "href") === blogUrls.post(noCoverId));
  assert.ok(descendants(postCardLink, (node) => node.tagName === "img" && attr(node, "src") === fallback).length);
  assert.ok(fs.existsSync(new URL(fallback.slice(1), dist)));

  const [article] = descendants(detail, (node) => node.tagName === "article");
  const [header] = descendants(article, (node) => node.tagName === "header");
  const [author] = descendants(article, (node) => node.tagName === "aside");
  assert.equal(descendants(header, (node) => attr(node, "href") === "/member/emma/").length, 0);
  for (const href of ["/member/emma/", blogUrls.member("emma")]) {
    assert.ok(descendants(author, (node) => node.tagName === "a" && attr(node, "href") === href).length);
  }

  const [noticeText] = descendants(article, (node) => node.nodeName === "#text" && /AI 翻译/.test(node.value));
  assert.ok(noticeText, "missing AI translation notice");
  for (let node = noticeText.parentNode; node; node = node.parentNode) {
    if (attr(node, "hidden") !== undefined) return;
  }
  assert.fail("AI translation notice must be hidden in the original-language HTML");
});

test("Blog Home is page 1 with /blog/page/2+ pagination and no separate /blog/posts/ listing", {
  skip: !hasBuild && "Run the full build to check Blog output",
}, () => {
  assert.equal(fs.existsSync(new URL("blog/posts/index.html", dist)), false);
  assert.equal(fs.existsSync(new URL("blog/posts/page/2/index.html", dist)), false);
  assert.ok(fs.existsSync(new URL("blog/page/2/index.html", dist)));

  const home = readDoc("blog/index.html");
  const [main] = descendants(home, (node) => node.tagName === "main");
  const h1s = descendants(main, (node) => node.tagName === "h1");
  assert.equal(h1s.length, 1);
  assert.ok((attr(h1s[0], "class") ?? "").split(/\s+/).includes("sr-only"));

  const visibleHeadings = descendants(main, (node) => /^h[1-6]$/.test(node.tagName ?? "") && !(attr(node, "class") ?? "").split(/\s+/).includes("sr-only"))
    .map((node) => textOf(node).trim());
  for (const omitted of ["Blog", "精选博文", "推荐阅读"]) {
    assert.ok(!visibleHeadings.includes(omitted), `unexpected visible heading: ${omitted}`);
  }

  const sections = descendants(main, (node) => node.tagName === "section" && attr(node, "aria-labelledby")?.startsWith("blog-home-"));
  assert.equal(attr(sections.at(-1), "aria-labelledby"), "blog-home-latest");
  const latest = sections.at(-1);
  assert.equal(descendants(latest, (node) => node.tagName === "article").length, 12);
  assert.ok(descendants(latest, (node) => node.tagName === "a" && attr(node, "rel") === "next" && attr(node, "href") === blogUrls.home(2)).length);

  const [form] = descendants(latest, (node) => node.tagName === "form");
  const [input] = descendants(form, (node) => node.tagName === "input");
  assert.equal(attr(form, "data-page-first"), blogUrls.home(1));
  assert.equal(attr(form, "data-page-template")?.replace("__PAGE__", "5"), blogUrls.home(5));
  assert.equal(attr(input, "type"), "text");
  assert.equal(attr(input, "inputmode"), "numeric");
  assert.equal(attr(input, "enterkeyhint"), "go");
  assert.ok((attr(input, "class") ?? "").split(/\s+/).includes("text-base"));
  assert.ok(Number(attr(form, "data-total-pages")) > 1);
});

test("Blog pages start with 3-link Blog nav and icon-only dual switchers while Wiki pages keep their header", {
  skip: !hasBuild && "Run the full build to check Blog output",
}, () => {
  const home = readDoc("blog/index.html");
  const [blogBar] = descendants(home, (node) => attr(node, "data-nav-bar") === "blog");
  const [wikiBar] = descendants(home, (node) => attr(node, "data-nav-bar") === "wiki");
  assert.ok(blogBar && wikiBar);
  assert.equal(attr(blogBar, "inert"), undefined);
  assert.notEqual(attr(wikiBar, "inert"), undefined);
  assert.equal(attr(wikiBar, "aria-hidden"), "true");

  const [desktopNav] = descendants(blogBar, (node) => node.tagName === "nav" && attr(node, "aria-label") === "博客导航");
  const navLabels = descendants(desktopNav, (node) => node.tagName === "a").map((a) => textOf(a).trim());
  assert.deepEqual(navLabels, ["首页", "成员", "归档"]);

  for (const [bar, target] of [[blogBar, "wiki"], [wikiBar, "blog"]]) {
    const [btn] = descendants(bar, (node) => node.tagName === "button" && attr(node, "data-nav-switch") === target);
    assert.ok(btn, `missing switcher button for ${target}`);
    assert.equal(textOf(btn).trim(), "", `switcher button for ${target} should be icon-only`);
    assert.ok(attr(btn, "aria-label"), `switcher button for ${target} needs aria-label`);
  }

  const [main] = descendants(home, (node) => node.tagName === "main");
  assert.equal(descendants(main, (node) => node.tagName === "nav" && attr(node, "aria-label") === "博客导航").length, 0);

  const wiki = readDoc("index.html");
  assert.equal(descendants(wiki, (node) => attr(node, "data-nav-bar") !== undefined).length, 0);
  const [header] = descendants(wiki, (node) => node.tagName === "header");
  assert.ok(header && descendants(header, (node) => node.tagName === "a" && attr(node, "aria-label") === "22/7 WiKi 首页").length);
  assert.equal(descendants(header, (node) => node.tagName === "astro-island").length, 2);
});

test("Built Blog pages retain native menus and prioritize their leading images without hydration", {
  skip: !hasBuild && "Run the full build to check Blog output",
}, () => {
  const home = readDoc("blog/index.html");
  const detail = readDoc("blog/posts/a37409d244b2e2633cf15f05e5b79a4c/index.html");
  assert.equal(descendants(detail, (node) => node.tagName === "script" && attr(node, "src") === undefined
    && /data-blog-(?:lang-bound|bilingual)/.test(textOf(node))).length, 0);
  for (const doc of [home, detail]) {
    assert.equal(descendants(doc, (node) => node.tagName === "astro-island").length, 0);
    const [blogBar] = descendants(doc, (node) => attr(node, "data-nav-bar") === "blog");
    const [wikiBar] = descendants(doc, (node) => attr(node, "data-nav-bar") === "wiki");
    assert.equal(descendants(wikiBar, (node) => node.tagName === "nav" && attr(node, "data-site-nav-fallback") !== undefined).length, 2);
    for (const bar of [blogBar, wikiBar]) {
      const triggers = descendants(bar, (node) => node.tagName === "button" && attr(node, "popovertarget"));
      assert.ok(triggers.length > 0);
      const menus = descendants(bar, (node) => attr(node, "popover") === "auto");
      for (const trigger of triggers) {
        assert.ok(menus.some((menu) => attr(menu, "id") === attr(trigger, "popovertarget")));
      }
    }
    const [head] = descendants(doc, (node) => node.tagName === "head");
    assert.ok(descendants(head, (node) => node.tagName === "link" && attr(node, "rel") === "preconnect"
      && attr(node, "href") === "https://res.227wiki.eu.org" && attr(node, "crossorigin") !== undefined).length);
  }

  const member = readDoc("blog/member/mao/index.html");
  const [featured] = descendants(home, (node) => node.tagName === "section" && attr(node, "aria-label") === "精选博文");
  const [memberMain] = descendants(member, (node) => node.tagName === "main");
  const [memberHeader] = descendants(memberMain, (node) => node.tagName === "header");
  for (const region of [featured, memberHeader]) {
    const [image] = descendants(region, (node) => node.tagName === "img");
    assert.equal(attr(image, "fetchpriority"), "high");
    assert.equal(attr(image, "loading"), "eager");
  }

  const [head] = descendants(home, (node) => node.tagName === "head");
  const css = [
    ...descendants(head, (node) => node.tagName === "style").map(textOf),
    ...descendants(head, (node) => attr(node, "rel") === "stylesheet" && attr(node, "href")?.startsWith("/_astro/"))
      .map((node) => fs.readFileSync(new URL(attr(node, "href").slice(1), dist), "utf8")),
  ].join("\n");
  assert.match(css, /color-scheme:\s*light\b/);
  assert.match(css, /color-scheme:\s*dark\b/);
  assert.match(css, /scroll-padding-top:\s*5rem\b/);
});

test("full blog descriptions contain no raw HTML entities, literal null and blank titles stay distinct, and page 2+ omits redundant header text", {
  skip: !hasBuild && "Run the full build to check Blog output",
}, async () => {
  const source = await resolveBlogSource(root, {});
  const { posts } = await readBlogSource(source);
  const rawEntity = /&(?:#x2f|zwj|nbsp|hellip);/i;
  for (const post of posts) {
    assert.ok(!rawEntity.test(post.description ?? ""), `${post.id}: raw HTML entity in description`);
  }

  // Verified literal "null" title (橘茉奈 2026-07-17) keeps literal "null".
  const literalNullId = "d9859d1675b46ab3cc3e4e6d2d35d48d";
  const manaApi = JSON.parse(fs.readFileSync(new URL("api/blog/member/mana/latest.json", dist), "utf8"));
  const manaPost = manaApi.posts.find((item) => item.id === literalNullId);
  assert.ok(manaPost, "missing d9859d1675b46ab3cc3e4e6d2d35d48d in mana latest API");
  assert.equal(manaPost.title, "null");

  const nullDetail = readDoc(`blog/posts/${literalNullId}/index.html`);
  const [detailArticle] = descendants(nullDetail, (node) => node.tagName === "article");
  const [detailH1] = descendants(detailArticle, (node) => node.tagName === "h1");
  assert.ok(!(attr(detailH1, "class") ?? "").split(/\s+/).includes("sr-only"));
  assert.equal(textOf(detailH1).trim(), "null");

  // Genuinely blank titles (雨夜音's two posts) remain empty string and render blank with sr-only H1.
  const otoApi = JSON.parse(fs.readFileSync(new URL("api/blog/member/oto/latest.json", dist), "utf8"));
  for (const blankId of ["2c05b00fa31b93955ce9be9cec816a39", "8e9bd09ea1380d4f89832b8bef413d31"]) {
    const otoPost = otoApi.posts.find((item) => item.id === blankId);
    assert.equal(otoPost?.title, "");
    const blankDetail = readDoc(`blog/posts/${blankId}/index.html`);
    const [blankArticle] = descendants(blankDetail, (node) => node.tagName === "article");
    const [blankH1] = descendants(blankArticle, (node) => node.tagName === "h1");
    assert.ok((attr(blankH1, "class") ?? "").split(/\s+/).includes("sr-only"));
    assert.ok(!/\bnull\b/i.test(textOf(blankH1)));
  }

  const page2 = readDoc("blog/page/2/index.html");
  const [page2Main] = descendants(page2, (node) => node.tagName === "main");
  const page2H1s = descendants(page2Main, (node) => node.tagName === "h1");
  assert.equal(page2H1s.length, 1);
  assert.ok((attr(page2H1s[0], "class") ?? "").split(/\s+/).includes("sr-only"));
  const visiblePage2Headings = descendants(page2Main, (node) => /^h[1-6]$/.test(node.tagName ?? "") && !(attr(node, "class") ?? "").split(/\s+/).includes("sr-only"))
    .map((node) => textOf(node).trim());
  assert.ok(!visiblePage2Headings.includes("全部博文"));
  assert.ok(!/共\s*1437\s*篇/.test(textOf(page2Main)));
});


test("Member blog header uses a Card with borderless profile link, and post detail includes the floating reader orb", {
  skip: !hasBuild && "Run the full build to check Blog output",
}, () => {
  for (const memberId of ["mao", "mei"]) {
    const doc = readDoc(`blog/member/${memberId}/index.html`);
    const [main] = descendants(doc, (node) => node.tagName === "main");
    const [header] = descendants(main, (node) => node.tagName === "header");
    assert.ok(header, `missing header on /blog/member/${memberId}/`);
    assert.ok(descendants(header, (node) => attr(node, "data-slot") === "card").length, "member header should be wrapped in Card");
    const [profileLink] = descendants(header, (node) => node.tagName === "a" && attr(node, "href") === `/member/${memberId}/`);
    assert.ok(profileLink, "missing member profile link");
    const classes = (attr(profileLink, "class") ?? "").split(/\s+/);
    assert.ok(!classes.includes("border") && !classes.includes("border-input"), "member profile link should not use outline button border");
  }

  const detail = readDoc("blog/posts/a37409d244b2e2633cf15f05e5b79a4c/index.html");
  const [article] = descendants(detail, (node) => node.tagName === "article" && attr(node, "data-blog-article") !== undefined);
  assert.ok(article, "missing data-blog-article scope");
  const [fab] = descendants(article, (node) => attr(node, "aria-label") === "阅读快捷操作");
  assert.ok(fab, "missing floating reader orb");
  assert.equal(attr(fab, "data-visible"), "false");
  assert.equal(attr(fab, "aria-hidden"), "true");
  assert.notEqual(attr(fab, "inert"), undefined);
  assert.ok(descendants(fab, (node) => node.tagName === "button" && attr(node, "data-blog-scroll-top") !== undefined).length);
  assert.ok(descendants(fab, (node) => node.tagName === "button" && attr(node, "data-blog-lang-toggle") !== undefined && attr(node, "data-blog-lang-fab") !== undefined).length);
  assert.equal(descendants(article, (node) => node.tagName === "button" && attr(node, "data-blog-lang-toggle") !== undefined).length, 2);
});
