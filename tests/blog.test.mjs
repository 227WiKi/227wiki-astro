import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, realpath, writeFile, rm, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseFragment } from "parse5";
import { parsePost } from "../scripts/lib/blog/parser.mjs";
import { assertUniqueBlogIds, checkBlogBuildMode, readBlogSource, resolveBlogSource } from "../scripts/lib/blog/source.mjs";
import { syncBlogStore } from "../scripts/lib/blog/loader.ts";
import { createBlogService } from "../src/lib/blog.ts";
import { blogUrls, createBlogUrls, historicalUrl } from "../src/lib/blog-urls.ts";
import { latestResponse, legacyResponse } from "../src/lib/blog-api.ts";

const root = new URL("../", import.meta.url);
const fixture = await resolveBlogSource(root, { BLOG_DATA_MODE: "fixture" });
const { posts, records } = await readBlogSource(fixture);
const id = n => n.toString(16).padStart(32, "0");
const members = [
  { id: "nagomi", nameJa: "西條和", nameZh: "西条和", status: "graduated" },
  { id: "satsuki", nameJa: "椎名桜月", nameZh: "椎名樱月", status: "active" },
  { id: "mei", nameJa: "花川芽衣", status: "graduated" },
];
const service = createBlogService(posts, members, id(1));
const parse = (body, fields = "") => parsePost(id(7),
  "---\ntitle: 本文\ndate: 2024-01-01\ntags: 作者\n" + fields + "---\n" + body);
const hasIssue = (r, code) => r.issues.some(i => i.code === code);

test("literal scraper titles, quoted text, BOM/CRLF and calendar days survive frontmatter", () => {
  const post = service.post(id(1));
  assert.deepEqual([post.title, post.description, post.date, post.author, post.memberId], ["#10", "テスト: 🌸", "2024-02-29", "西条和", "nagomi"]);
  const fm = "\uFEFF---\r\ntitle: 012.\r\ndate: 2023-02-29\r\ntags: [西條和]\r\n---\r\n本文";
  assert.ok(hasIssue(parsePost(id(1), fm), "invalid-date"));
  assert.equal(parsePost(id(1), fm.replace("2023", "2024")).post.title, "012.");
  assert.equal(parsePost(id(1), fm.replace("012.", "[]").replace("2023", "2024")).post.title, "[]");
  const nullTitle = fm.replace("012.", "null").replace("2023", "2024");
  assert.equal(parsePost("d9859d1675b46ab3cc3e4e6d2d35d48d", nullTitle).post.title, "null");
  assert.equal(parsePost(id(1), nullTitle).post, undefined);
  assert.ok(hasIssue(parsePost(id(1), nullTitle), "missing-title"));
  const encodedDesc = parsePost(
    id(1),
    "---\ntitle: 22&#x2F;7\ndate: 2024-02-29\ntags: [西條和]\ndescription: '22&#x2F;7 🏃&zwj;♀️ &hellip;&nbsp;&omega; <script>alert(1)</script>'\n---\n本文",
  );
  assert.equal(encodedDesc.post.title, "22/7");
  assert.equal(encodedDesc.post.description, "22/7 🏃\u200d♀️ … ω <script>alert(1)</script>");
  assert.ok(hasIssue(records.find(r => r.id === id(5)), "frontmatter"));
  assert.ok(hasIssue(parsePost("invalid", fm), "invalid-id"));
  const blankTitle = parsePost(id(1), fm.replace("012.", " ").replace("2023", "2024"));
  assert.equal(blankTitle.post.title, "");
  assert.ok(hasIssue(blankTitle, "empty-title"));
  const fullwidthBlankTitle = parsePost(id(1), fm.replace("012.", "　　　").replace("2023", "2024"));
  assert.equal(fullwidthBlankTitle.post.title, "");
  assert.ok(hasIssue(fullwidthBlankTitle, "empty-title"));
  assert.equal(parsePost(id(1), fm.replace("title: 012.\r\n", "").replace("2023", "2024")).post, undefined);
});

test("both languages are sanitized and Markdown photos populate Hexo slots in order", () => {
  const a = service.post(id(1)), b = service.post(id(2));
  assert.match(a.originalHtml, /text-align:center/);
  assert.match(a.originalHtml, /<strong>また明日<\/strong>/);
  assert.match(a.originalHtml, /https:\/\/example\.org\/diary/);
  assert.doesNotMatch(a.originalHtml, /onclick|script|javascript|iframe|discarded|width|color:red/i);
  assert.equal(a.translatedHtml, undefined);
  for (const html of [b.originalHtml, b.translatedHtml]) {
    assert.deepEqual([...html.matchAll(/<img [^>]*src="([^"]+)"/g)].map(m => m[1]), ["https://example.org/one.jpg", "https://example.org/two.jpg"]);
    assert.match(html, /alt="一枚目"/);
    assert.doesNotMatch(html, /article-|display:none|{%|placeholder|discarded|data:text|script/i);
  }
  assert.doesNotMatch(b.originalHtml, /日记/);
  assert.doesNotMatch(b.translatedHtml, /日記/);
  assert.equal(b.memberId, "satsuki");
  assert.equal(service.post(id(3)).memberId, null);
  assert.equal(service.post(id(3)).translated, false);
  assert.ok(hasIssue(records.find(r => r.id === id(6)), "translation-flag-mismatch"));
});

test("publication uses safe visible content, and recovers the original independently of translation", () => {
  const bad = parse('<img src="&#x6a;avascript:unused()" srcset="data:text/plain,unsafe"><object>invisible</object>&nbsp;<br>');
  assert.equal(bad.post, undefined);
  assert.match(parse('<img alt="写真" srcset="https://example.org/a.jpg 1x, https://example.org/b.jpg 2x">').post.originalHtml, /srcset=/);
  assert.ok(hasIssue(bad, "no-valid-original"));
  assert.ok(hasIssue(bad, "removed-image"));
  assert.ok(hasIssue(bad, "removed-embed"));
  assert.equal(service.post(id(4)), null);
  assert.ok(hasIssue(records.find(r => r.id === id(4)), "missing-body"));
  assert.equal(parse('<div class="article-translated-cn">只有译文</div>').post, undefined);
  const broken = parse('<div class="article-original-jp"><b>原文<div class="article-translated-cn">{% raw %} <br>{% endraw %}', "translated: true\n");
  assert.match(broken.post.originalHtml, /原文/);
  assert.equal(broken.post.translatedHtml, undefined);
  assert.ok(hasIssue(broken, "translation-flag-mismatch"));
  const nested = parse('<div class="article-original-jp"><div class="article-content-container"><div class="article-original-jp">日本語</div><div class="article-translated-cn">中文</div></div>');
  assert.match(nested.post.originalHtml, /日本語/);
  assert.doesNotMatch(nested.post.originalHtml, /中文/);
  assert.ok(hasIssue(nested, "language-structure"));
  assert.match(parse("**強調**\n\n本文").post.originalHtml, /<strong>強調/);
});

test("all query indexes use public metadata and stable day/ID order", () => {
  assert.deepEqual(service.all().map(p => p.id), [1,2,6,3].map(id));
  assert.deepEqual(service.latestByMember("nagomi", 4).map(p => p.id), [1,6].map(id));
  assert.deepEqual(service.adjacent(id(6)), { older: null, newer: service.latest(1)[0] });
  assert.equal(service.adjacent(id(1)).older.id, id(6));
  assert.deepEqual(service.adjacent(id(3)), { older: null, newer: null });
  assert.equal(service.members().find(m => m.id === "nagomi").status, "graduated");
  assert.equal(service.members().find(m => m.id === "nagomi").count, 2);
  assert.deepEqual(service.archives(), [{ year: "2024", count: 3, months: [{ month: "02", count: 3 }] },
    { year: "2023", count: 1, months: [{ month: "12", count: 1 }] }]);
  assert.equal(service.archivePage("2024","02").totalPosts, 3);
  assert.equal(service.archivePage("2023").totalPosts, 1);
  assert.throws(() => service.archivePage("2024-02"), /Invalid archive/);
  assert.equal(service.featured().id, id(1));
  assert.equal(createBlogService(posts,members,id(4)).featured(), null);
  assert.deepEqual(service.randomCandidates(), service.all().map(p => p.id));
  const variant = parsePost(id(9), "---\ntitle: 日記\ndate: 2024-01-01\ntags: 西條和\ncategories: [成员博客, 西条和]\n---\n本文").post;
  assert.equal(createBlogService([variant],members).post(id(9)).memberId,"nagomi");
  const ambiguous = createBlogService(posts, [...members, { ...members[0], id: "other" }]);
  assert.equal(ambiguous.post(id(1)).memberId, null);
  assert.deepEqual(ambiguous.adjacent(id(1)), { older: null, newer: null });
  for (const p of service.all()) assert.ok(!("originalHtml" in p) && !("translatedHtml" in p));
});

test("explicit author supports author-only posts and preserves conflict checks", () => {
  const frontmatter = "---\ntitle: 日記\ndate: 2024-01-01\nauthor: 西&#x689d;和\n";
  const authorOnly = parsePost(id(7), frontmatter + "---\n本文");
  assert.equal(authorOnly.post.author, "西條和");
  assert.deepEqual(authorOnly.post.otherAuthorNames, []);
  assert.ok(!hasIssue(authorOnly, "author-fields-disagree"));

  const conflict = parsePost(id(8), frontmatter +
    "categories: [成员博客, 椎名桜月]\ntags: [椎名桜月, 花川芽衣]\n---\n本文");
  assert.equal(conflict.post.author, "西條和");
  assert.deepEqual(conflict.post.otherAuthorNames, ["椎名桜月", "花川芽衣"]);
  assert.ok(hasIssue(conflict, "author-fields-disagree"));

  const blog = createBlogService([authorOnly.post, conflict.post], members);
  assert.equal(blog.post(id(7)).memberId, "nagomi");
  assert.equal(blog.post(id(8)).memberId, null);
});

test("12-post pagination, archive boundaries, repeatable recommendations and API caps", () => {
  const many = [...posts, ...Array.from({length: 16}, (_,i) => ({ ...posts[0], id: id(i+10) }))];
  const blog = createBlogService(many,members,id(1));
  const pages = [p => blog.page(p), p => blog.memberPage("nagomi",p), p => blog.archivePage("2024", undefined, p),
    p => blog.archivePage("2024","02",p)];
  for (const page of pages) {
    assert.equal(page(1).posts.length, 12);
    assert.equal(page(2).posts.length, page(1).totalPosts - 12);
    assert.equal(page(2).currentPage, 2);
    assert.equal(page(3), null);
    for (const n of [0,-1,2.5,NaN]) assert.throws(() => page(n), RangeError);
  }
  assert.deepEqual(blog.memberPage("mei"), { posts: [], currentPage: null, pageSize: 12, totalPosts: 0, totalPages: 0 });
  const rec = blog.recommendations("seed");
  assert.deepEqual(blog.recommendations("seed"), rec);
  assert.equal(new Set(rec.map(p => p.id)).size, 6);
  assert.equal(new Set(rec.slice(0,3).map(p => p.memberId ?? p.author)).size, 3);
  assert.ok(rec.every(p => p.id !== id(1)));
  assert.deepEqual(blog.knownMemberIds(), ["nagomi","satsuki","mei"]);
  assert.deepEqual(latestResponse(blog.latestByMember("mei")), { posts: [] });
  assert.equal(latestResponse(blog.all()).posts.length, 12);
  assert.equal(latestResponse(blog.latestByMember("nagomi")).posts.length, 12);
  const unknown = latestResponse([service.post(id(3))]).posts[0];
  assert.deepEqual(unknown, { id: id(3), title: "写真", date: "2023-12-31", cover: null, author: "ゲスト", memberId: null,
    href: "/blog/posts/" + id(3) + "/", translated: false });
  const legacy = legacyResponse(blog.all());
  assert.equal(legacy.length, 4);
  assert.deepEqual(legacy[0], { title: "#10", date: "2024.02.29", link: blogUrls.canonical(id(1)), cover: "", author: "西条和" });
  assert.equal(legacyResponse([service.post(id(3))])[0].author, "22/7");
});

test("wiki, standalone, canonical, and dated Hexo URLs share stable IDs", () => {
  const single = createBlogUrls({ origin: "https://blog.227wiki.eu.org", prefix: "" });
  assert.equal(blogUrls.home(), "/blog/");
  assert.equal(single.home(2), "/page/2/");
  assert.equal(blogUrls.members(), "/blog/members/");
  assert.equal(single.member("mao",1), "/member/mao/");
  assert.equal(blogUrls.member("mao",2), "/blog/member/mao/page/2/");
  assert.equal(single.archives(), "/archives/");
  assert.equal(blogUrls.archive("2024", undefined, 3), "/blog/archives/2024/page/3/");
  assert.equal(single.archive("2024","02"), "/archives/2024/02/");
  assert.equal(single.archive("2024","02",2), "/archives/2024/02/page/2/");
  assert.equal(single.canonical(id(1)), "https://blog.227wiki.eu.org/posts/" + id(1) + "/");
  assert.equal(createBlogUrls({canonicalOrigin:"https://blog.227wiki.eu.org",canonicalPrefix:""}).canonical(id(1)),single.canonical(id(1)));
  assert.equal(historicalUrl(service.post(id(1))), "/2024/02/29/" + id(1) + "/");
  assert.deepEqual(service.redirects()[0], { from: historicalUrl(service.post(id(1))), to: single.post(id(1)) });
  assert.throws(() => blogUrls.archive("2024","13"));
});

test("full-source failure, isolation, version identity and changed/deleted files", async t => {
  const dir = await mkdtemp(path.join(tmpdir(), "blog-source-"));
  t.after(() => rm(dir, {recursive:true,force:true}));
  const full = await resolveBlogSource(root, {BLOG_POSTS_DIR: dir});
  assert.equal(full.mode, "full");
  assert.equal((await resolveBlogSource(root, {})).dir, await realpath(new URL("src/content/blog", root)));
  await assert.rejects(resolveBlogSource(root, { BLOG_POSTS_DIR: fixture.dir }), /Fixture/);
  await assert.rejects(resolveBlogSource(root, { BLOG_DATA_MODE: "fixture", NODE_ENV: "production" }), /Fixture/);
  assert.throws(() => checkBlogBuildMode("build",{BLOG_DATA_MODE:"fixture"}), /full blog data/);
  await assert.rejects(resolveBlogSource(root, { BLOG_POSTS_DIR: path.join(dir,"missing") }), /not found.*BLOG_POSTS_DIR/);
  await assert.rejects(readBlogSource(full), /Empty/);
  const file = path.join(dir,id(1)+".md");
  const fixtureText = await readFile(path.join(fixture.dir,id(1)+".md"),"utf8");
  await writeFile(file,fixtureText);
  await assert.rejects(readBlogSource(full), /Fixture/);
  const text = fixtureText.replace("blogFixture: true\n","");
  const cache = new Map();
  await writeFile(file,text);
  const first = await readBlogSource(full,cache);
  await writeFile(file,text.replace("title: #10","title: #12"));
  const second = await readBlogSource(full,cache);
  assert.notEqual(second.version.sha256,first.version.sha256);
  await assert.rejects(readBlogSource({...full,expectedDigest:first.version.sha256},cache), /digest mismatch/);
  assert.equal(second.posts[0].title,"#12");
  await writeFile(path.join(dir,id(2)+".md"),text);
  await rm(file);
  assert.deepEqual((await readBlogSource(full,cache)).posts.map(p=>p.id),[id(2)]);
  await mkdir(path.join(dir,"bad.md"));
  await assert.rejects(readBlogSource(full),/regular Markdown/);
});

test("duplicate case variants cannot overwrite each other in the collection", () => {
  const filename = "ab".repeat(16) + ".md";
  assert.throws(() => assertUniqueBlogIds([filename, filename.toUpperCase()]), /Duplicate blog ID/);
});

test("diary prose avoids false code/heading blocks, double-escaped entities, empty img src, and boolean/hash titles", () => {
  const diary = parse(
    '<div class="article-content-container"><div class="article-original-jp">\n' +
    '    萌ちゃんへ。\n\n' +
    '(*´˘`*)♡ text (,,>ω<,,)&nbsp;(*´°`*)\n\n' +
    '~~~~~ Twitter Corner ~~~~~\n\nStill normal prose!\n\n' +
    'https://example.org/item?a=1&b=2そして！https://example.org/two&nbsp;続き\n\n' +
    '（22/7Official HPより）\n-------\n\n続き\n' +
    '</div></div>',
  );
  assert.doesNotMatch(diary.post.originalHtml, /<code\b|<pre\b|<h2\b|&amp;(?:gt|lt|nbsp|amp|#96);/i);
  assert.match(diary.post.originalHtml, /萌ちゃんへ。/);
  assert.match(diary.post.originalHtml, /Still normal prose!/);
  // Each bare URL links to itself, and the Japanese prose after it stays outside the link.
  const links = [];
  (function collect(node) {
    if (node.tagName === "a") links.push([node.attrs.find(a => a.name === "href").value, node.childNodes.map(n => n.value).join("")]);
    node.childNodes?.forEach(collect);
  })(parseFragment(diary.post.originalHtml));
  assert.deepEqual(links, ["https://example.org/item?a=1&b=2", "https://example.org/two"].map(url => [url, url]));
  assert.match(diary.post.originalHtml, /<hr\s*\/?>/);

  const srcsetOnly = parse('<img src="" srcset="https://example.org/a.jpg 1x, https://example.org/b.jpg 2x" alt="写真">');
  assert.match(srcsetOnly.post.originalHtml, /srcset="/);
  assert.doesNotMatch(srcsetOnly.post.originalHtml, /\bsrc=""/);
  assert.ok(!hasIssue(srcsetOnly, "removed-image"));

  const boolTitle = parsePost(id(1), "---\ntitle: true\ndate: 2024-01-01\ntags: 西條和\n---\n本文");
  assert.equal(boolTitle.post.title, "true");
  const hashSpace = parsePost(id(1), "---\ntitle: 日記 # 1\ndate: 2024-01-01\ntags: 西條和\n---\n本文");
  assert.equal(hashSpace.post.title, "日記 # 1");
  const numberHash = parsePost(id(1), "---\ntitle: 22 #7\ndate: 2024-01-01\ntags: 西條和\n---\n本文");
  assert.equal(numberHash.post.title, "22 #7");
});

test("blog loader syncs incrementally via meta/digest and keeps prior store intact on error", async t => {
  const dir = await mkdtemp(path.join(tmpdir(), "blog-loader-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const makePost = (title) => `---\ntitle: ${title}\ndate: 2024-05-01\ntags: 西條和\n---\n本文 ${title}\n`;
  await writeFile(path.join(dir, id(1) + ".md"), makePost("一"));
  await writeFile(path.join(dir, id(2) + ".md"), makePost("二"));

  const entries = new Map();
  const metaMap = new Map();
  const store = {
    get: k => entries.get(k),
    set: e => { entries.set(e.id, e); return true; },
    delete: k => { entries.delete(k); },
    clear: () => { entries.clear(); },
    keys: () => [...entries.keys()],
  };
  const meta = { get: k => metaMap.get(k), set: (k, v) => { metaMap.set(k, v); } };
  const logger = { info() {}, warn() {} };
  const parseData = async ({ data }) => data;
  const source = await resolveBlogSource(root, { BLOG_POSTS_DIR: dir });
  const cache = new Map();

  const first = await syncBlogStore({ source, store, meta, parseData, logger, cache });
  assert.equal(first.cached, false);
  assert.equal(first.parsed, 2);
  assert.equal(entries.size, 2);

  // Unchanged source hits whole-directory cache with 0 parses.
  const second = await syncBlogStore({ source, store, meta, parseData, logger, cache });
  assert.equal(second.cached, true);
  assert.equal(second.parsed, 0);

  // Editing 1 file only reparses and updates that 1 entry.
  await writeFile(path.join(dir, id(2) + ".md"), makePost("二改"));
  const third = await syncBlogStore({ source, store, meta, parseData, logger, cache });
  assert.equal(third.cached, false);
  assert.equal(third.parsed, 1);
  assert.equal(third.updated, 1);
  assert.equal(entries.get(id(2)).data.title, "二改");

  // Transient invalid UTF-8 throws without clearing existing store entries.
  await writeFile(path.join(dir, id(2) + ".md"), Buffer.from([0xff, 0xfe]));
  await assert.rejects(syncBlogStore({ source, store, meta, parseData, logger, cache }), /Invalid UTF-8/);
  assert.equal(entries.size, 2);
  assert.equal(entries.get(id(2)).data.title, "二改");

  // Deleting a file removes only that entry.
  await rm(path.join(dir, id(2) + ".md"));
  const fourth = await syncBlogStore({ source, store, meta, parseData, logger, cache });
  assert.equal(fourth.publicCount, 1);
  assert.deepEqual(store.keys(), [id(1)]);

  // A full-source file that stops parsing fails the sync instead of silently disappearing.
  await writeFile(path.join(dir, id(3) + ".md"), "---\ntitle: [告知] ライブ\ndate: 2024-05-01\ntags: 西條和\n---\n本文\n");
  await assert.rejects(syncBlogStore({ source, store, meta, parseData, logger, cache }), new RegExp("Unexpected excluded.*" + id(3)));
  assert.deepEqual(store.keys(), [id(1)]);
});
