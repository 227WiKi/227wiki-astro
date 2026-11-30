import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { readFile, readdir, realpath } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { excludedPostIds } from "../../../src/config/blog.ts";
import { parsePost } from "./parser.mjs";
export { checkBlogBuildMode } from "./mode.mjs";

// Persisted Astro data-store entries refresh whenever the parser sources or any locked
// dependency (marked, sanitize-html and their own dependencies) change.
const VERSIONED_FILES = ["scripts/lib/blog/html.mjs", "scripts/lib/blog/parser.mjs", "scripts/lib/blog/source.mjs",
  "src/config/blog.ts", "package-lock.json"];
export const BLOG_PARSER_VERSION = (() => {
  const digest = createHash("sha256");
  for (const file of VERSIONED_FILES) {
    digest.update(file + "\0").update(readFileSync(new URL("../../../" + file, import.meta.url))).update("\0");
  }
  return digest.digest("hex").slice(0, 16);
})();
const READ_BATCH_SIZE = 64;

export async function resolveBlogSource(root, env = process.env) {
  if (root instanceof URL) root = fileURLToPath(root);
  const mode = env.BLOG_DATA_MODE ?? "full";
  if (!["fixture", "full"].includes(mode)) throw Error("Unknown BLOG_DATA_MODE: " + mode);
  if (mode === "fixture" && (env.NODE_ENV === "production" || env.BLOG_POSTS_DIR)) {
    throw Error("Fixture mode requires development/test and no BLOG_POSTS_DIR");
  }
  const fixture = path.join(root, "tests/fixtures/blog");
  const target = mode === "fixture" ? fixture : path.resolve(root, env.BLOG_POSTS_DIR || "src/content/blog");
  const dir = await realpath(target).catch(cause => {
    if (cause.code !== "ENOENT") throw cause;
    throw Error("Blog source directory not found: " + target + ". The default is the mirror in src/content/blog; " +
      "restore it from Git, or point BLOG_POSTS_DIR at another directory. See docs/blog-data-model.md.", { cause });
  });
  if (mode === "full" && dir === await realpath(fixture).catch(() => fixture)) throw Error("Fixture directory used in full mode");
  const expectedDigest = env.BLOG_SOURCE_SHA256;
  if (expectedDigest && (mode !== "full" || !/^[a-f0-9]{64}$/.test(expectedDigest))) {
    throw Error("BLOG_SOURCE_SHA256 requires full mode and a lowercase SHA-256 digest");
  }
  return { dir, mode, expectedDigest };
}

export function isBlogSourceEvent(dir, changed) {
  return changed === dir || (path.dirname(changed) === dir && /\.md$/i.test(changed));
}

export function assertUniqueBlogIds(filenames) {
  const ids = new Set();
  for (const filename of filenames) {
    const id = filename.slice(0, -3).toLowerCase();
    if (ids.has(id)) throw Error("Duplicate blog ID: " + id);
    ids.add(id);
  }
}

export async function scanBlogSource(source) {
  const entries = (await readdir(source.dir, { withFileTypes: true }))
    .filter(f => /\.md$/i.test(f.name))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
  if (!entries.length) throw Error("Empty blog source: " + source.dir);
  for (const entry of entries) {
    if (!entry.isFile()) throw Error("Expected a regular Markdown file: " + entry.name);
  }
  assertUniqueBlogIds(entries.map(file => file.name));

  const files = [];
  for (let i = 0; i < entries.length; i += READ_BATCH_SIZE) {
    const batch = await Promise.all(entries.slice(i, i + READ_BATCH_SIZE).map(async entry => {
      const bytes = await readFile(path.join(source.dir, entry.name));
      const hash = createHash("sha256").update(bytes).digest("hex");
      return { name: entry.name, id: entry.name.slice(0, -3), bytes, hash };
    }));
    files.push(...batch);
  }

  const digest = createHash("sha256");
  for (const file of files) digest.update(file.name + "\0" + file.hash + "\n");
  const sha256 = digest.digest("hex");
  if (source.expectedDigest && source.expectedDigest !== sha256) throw Error("Blog source digest mismatch: " + sha256);
  return { files, sha256 };
}

export function parseBlogFile(source, file) {
  let markdown;
  try {
    markdown = new TextDecoder("utf-8", { fatal: true }).decode(file.bytes);
  } catch (cause) {
    throw Error("Invalid UTF-8 in " + file.name, { cause });
  }
  if (source.mode === "full" && /^blogFixture: true$/m.test(markdown)) throw Error("Fixture in full blog source: " + file.id);
  return { id: file.id, ...parsePost(file.id, markdown) };
}

// A full-source file that stops parsing must not silently disappear from the site.
export function unexpectedExclusions(source, records) {
  if (source.mode !== "full") return [];
  return records.filter(record => !record.post && !excludedPostIds.includes(record.id));
}

export function describeExclusions(records) {
  return "Unexpected excluded blog posts. Fix the source file, or list the ID in excludedPostIds in src/config/blog.ts: " +
    JSON.stringify(records.map(record => [record.id, record.issues]));
}

export async function readBlogSource(source, cache = new Map()) {
  const started = performance.now();
  const { files, sha256 } = await scanBlogSource(source);
  const records = [];
  let parseMs = 0;
  for (const file of files) {
    let entry = cache.get(file.name);
    if (entry?.hash !== file.hash) {
      const begin = performance.now();
      entry = { hash: file.hash, record: parseBlogFile(source, file) };
      cache.set(file.name, entry);
      parseMs += performance.now() - begin;
    }
    records.push(entry.record);
  }
  const current = new Set(files.map(file => file.name));
  for (const file of cache.keys()) if (!current.has(file)) cache.delete(file);
  const posts = records.flatMap(r => r.post ? [r.post] : []);
  if (!posts.length) throw Error("Blog source contains no public posts: " + JSON.stringify(records.map(r => [r.id, r.issues])));
  let commit = null;
  if (source.mode === "full") {
    try {
      commit = execFileSync("git", ["-C", source.dir, "rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    } catch { /* An exported directory is identified by its content digest alone. */ }
  }
  return {
    posts,
    records,
    version: { commit, sha256 },
    timing: { parseMs: Math.round(parseMs), prepareMs: Math.round(performance.now() - started) },
  };
}
