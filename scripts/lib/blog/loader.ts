import type { DataStore, Loader, LoaderContext, MetaStore } from "astro/loaders";
import {
  BLOG_PARSER_VERSION,
  describeExclusions,
  isBlogSourceEvent,
  parseBlogFile,
  resolveBlogSource,
  scanBlogSource,
  unexpectedExclusions,
} from "./source.mjs";

const META_KEYS = {
  sha256: "source-sha256",
  mode: "source-mode",
  version: "parser-version",
} as const;

type BlogSource = Awaited<ReturnType<typeof resolveBlogSource>>;
type CachedRecord = { hash: string; record: ReturnType<typeof parseBlogFile> };

export async function syncBlogStore({
  source,
  store,
  meta,
  parseData,
  logger,
  cache = new Map<string, CachedRecord>(),
}: {
  source: BlogSource;
  store: Pick<DataStore, "get" | "set" | "delete" | "clear" | "keys">;
  meta: Pick<MetaStore, "get" | "set">;
  parseData: LoaderContext["parseData"];
  logger: Pick<LoaderContext["logger"], "info" | "warn">;
  cache?: Map<string, CachedRecord>;
}) {
  const started = performance.now();
  const { files, sha256 } = await scanBlogSource(source);
  const compatibleStore =
    meta.get(META_KEYS.mode) === source.mode &&
    meta.get(META_KEYS.version) === BLOG_PARSER_VERSION;

  if (compatibleStore && meta.get(META_KEYS.sha256) === sha256 && store.keys().length > 0) {
    const elapsed = Math.round(performance.now() - started);
    logger.info(`${source.mode}: ${store.keys().length}/${files.length} public posts (cached), ${elapsed} ms, sha256 ${sha256}`);
    return { cached: true, parsed: 0, updated: 0, publicCount: store.keys().length, sha256 };
  }

  // Stage parsing and schema validation before mutating the store so failures leave prior entries intact.
  const publicIds = new Set<string>();
  const pendingPosts: Array<{ id: string; post: Record<string, unknown>; hash: string }> = [];
  const excluded: Array<ReturnType<typeof parseBlogFile>> = [];
  const nextCache = new Map<string, CachedRecord>();
  let parsed = 0;

  for (const file of files) {
    const existing =
      compatibleStore && /^[0-9a-f]{32}$/.test(file.id) && file.name === `${file.id}.md`
        ? store.get(file.id)
        : undefined;
    if (existing?.digest === file.hash) {
      publicIds.add(file.id);
      const cachedEntry = cache.get(file.name);
      if (cachedEntry && cachedEntry.hash === file.hash) nextCache.set(file.name, cachedEntry);
      continue;
    }

    let entry = compatibleStore ? cache.get(file.name) : undefined;
    if (!entry || entry.hash !== file.hash) {
      entry = { hash: file.hash, record: parseBlogFile(source, file) };
      parsed++;
    }
    nextCache.set(file.name, entry);
    if (entry.record.post) {
      publicIds.add(entry.record.post.id);
      pendingPosts.push({ id: entry.record.post.id, post: entry.record.post, hash: file.hash });
    } else {
      excluded.push(entry.record);
    }
  }

  const upserts = await Promise.all(pendingPosts.map(async ({ id, post, hash }) => ({
    id,
    data: await parseData({ id, data: post }),
    digest: hash,
  })));

  if (!publicIds.size) {
    throw Error("Blog source contains no public posts: " + JSON.stringify(excluded.map(r => [r.id, r.issues])));
  }

  const unexpected = unexpectedExclusions(source, excluded);
  if (unexpected.length) throw Error(describeExclusions(unexpected));

  if (!compatibleStore) store.clear();
  for (const id of store.keys()) {
    if (!publicIds.has(id)) store.delete(id);
  }
  for (const entry of upserts) store.set(entry);
  meta.set(META_KEYS.sha256, sha256);
  meta.set(META_KEYS.mode, source.mode);
  meta.set(META_KEYS.version, BLOG_PARSER_VERSION);

  cache.clear();
  for (const [name, entry] of nextCache) cache.set(name, entry);

  for (const record of excluded) {
    logger.warn(`Excluded ${record.id}: ${record.issues.map((issue: { code: string }) => issue.code).join(", ")}`);
  }
  const elapsed = Math.round(performance.now() - started);
  logger.info(`${source.mode}: ${publicIds.size}/${files.length} public posts (${parsed} parsed, ${upserts.length} updated), ${elapsed} ms, sha256 ${sha256}`);
  return { cached: false, parsed, updated: upserts.length, publicCount: publicIds.size, sha256 };
}

export const blogLoader: Loader = {
  name: "hexo-blog-posts",
  async load({ store, meta, config, parseData, watcher, logger }) {
    const source = await resolveBlogSource(config.root);
    const cache = new Map<string, CachedRecord>();
    const sync = () => syncBlogStore({ source, store, meta, parseData, logger, cache });
    await sync();
    if (watcher) {
      watcher.add(source.dir);
      let pending = Promise.resolve();
      let timer: ReturnType<typeof setTimeout>;
      watcher.on("all", (event, changed) => {
        if (!["add", "change", "unlink", "unlinkDir"].includes(event)) return;
        if (!isBlogSourceEvent(source.dir, changed)) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          pending = pending.then(sync).then(() => undefined, error => {
            logger.error(String(error));
          });
        }, 75);
      });
    }
  },
};
