import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { describeExclusions, readBlogSource, resolveBlogSource, unexpectedExclusions } from "./lib/blog/source.mjs";
import { createBlogService } from "../src/lib/blog.ts";
import { latestResponse, legacyResponse } from "../src/lib/blog-api.ts";
import { blogConfig } from "../src/config/blog.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = await resolveBlogSource(root);
const { posts, records, timing, version } = await readBlogSource(source);
const memberDir = path.join(root, "src/content/members");
const members = await Promise.all((await readdir(memberDir)).filter(f => f.endsWith(".md")).map(async file => {
  const markdown = await readFile(path.join(memberDir, file), "utf8");
  const { nameJa, nameZh, status } = parse(markdown.split(/^---\s*$/m)[1]);
  return { id: file.slice(0,-3), nameJa, nameZh, status };
}));
const begin = performance.now();
const blog = createBlogService(posts, members);
const metadata = blog.all();
const authors = [...new Set(records.map(r => r.author).filter(Boolean))].sort().map(author => {
  const entries = metadata.filter(p => p.author === author);
  return { author, candidates: blog.resolveAuthor(author), publicCount: entries.length,
    unmatchedCount: entries.filter(p => !p.memberId).length };
});
const anomalies = records.filter(r => r.issues.length).map(r => ({ id: r.id, issues: r.issues }));
const issueCounts = {};
for (const {issues} of anomalies) {
  for (const {code} of issues) issueCounts[code] = (issueCounts[code] ?? 0) + 1;
}
const memberIndex = blog.members().map(m => ({ ...m, pages: blog.memberPage(m.id).totalPages }));
const archives = blog.archives();
const endpoints = [
  ["api/blog/latest.json", latestResponse(blog.latest())],
  ["api/posts.json", legacyResponse(blog.latest(4))],
  ...blog.knownMemberIds().map(id => ["api/blog/member/" + id + "/latest.json", latestResponse(blog.latestByMember(id))]),
];
if (process.argv.includes("--verify-dist")) {
  const { deepStrictEqual } = await import("node:assert/strict");
  for (const [file, data] of endpoints) {
    deepStrictEqual(JSON.parse(await readFile(path.join(root, "dist", file), "utf8")), data, file);
  }
  deepStrictEqual((await readdir(path.join(root, "dist/api/blog/member"))).sort(), blog.knownMemberIds().sort());
}
const inventory = { mode: source.mode, path: path.relative(root, source.dir), ...version, files: records.length,
  public: posts.length, markedTranslated: records.filter(r => r.markedTranslated).length,
  validTranslations: records.filter(r => r.validTranslation).length, publicTranslated: posts.filter(p => p.translatedHtml).length,
  publicUntranslated: posts.filter(p => !p.translatedHtml).length, withCover: records.filter(r => r.hasCover).length,
  withoutCover: records.filter(r => !r.hasCover).length };
const report = { inventory, timing: { ...timing, queryAndAuditMs: Math.round(performance.now() - begin) },
  excluded: records.filter(r => !r.post).map(r => ({ id: r.id, issues: r.issues })), issueCounts, anomalies,
  authors, unmatchedAuthors: authors.filter(a => a.unmatchedCount || !a.candidates.length),
  ambiguousAuthors: authors.filter(a => a.candidates.length > 1), members: memberIndex, archives, totalPages: blog.page().totalPages, redirects: blog.redirects().length,
  featured: blog.featured()?.id ?? null, configurationIssues: blog.featured() ? [] : ["Unavailable featured ID " + blogConfig.featuredId],
  endpoints: endpoints.length, verifiedDist: process.argv.includes("--verify-dist"), latest: endpoints[0][1] };
const directory = path.join(root, ".astro/blog-audit");
await mkdir(directory, { recursive: true });
const output = path.join(directory, source.mode + ".json");
await writeFile(output, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ inventory, timing: report.timing, issueCounts, endpoints: report.endpoints,
  verifiedDist: report.verifiedDist, report: path.relative(root, output) }, null, 2));
// The report is written first so the failing records can be inspected.
const unexpected = unexpectedExclusions(source, records);
if (unexpected.length) {
  console.error(describeExclusions(unexpected));
  process.exitCode = 1;
}
