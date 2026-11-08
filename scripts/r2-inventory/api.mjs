/** Phase 1 transport: GET only, fixed origin, fixed bucket allowlist. */
export const BUCKETS = Object.freeze(['227wiki', '227wiki-res']);
export function assertBucket(bucket) {
  if (!BUCKETS.includes(bucket)) throw new Error('Bucket outside Phase 1 allowlist');
}
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

export function createReader({ accountId, token, fetchImpl = fetch, sleep = pause, log = console.error, endpoint = 'objects' }) {
  if (!/^[a-f0-9]{32}$/i.test(accountId ?? '') || !token) throw new Error('Missing/invalid Cloudflare environment credentials');
  if (!['objects', 'domains/custom'].includes(endpoint)) throw new Error('Unsupported read endpoint');
  return async (bucket, query = {}) => {
    assertBucket(bucket);
    const url = new URL(`https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucket}/${endpoint}`);
    for (const [key, value] of Object.entries(query)) {
      if (!['per_page', 'cursor', 'start_after'].includes(key)) throw new Error('Unsupported listing parameter');
      url.searchParams.set(key, value);
    }
    for (let attempt = 0; attempt < 5; attempt++) {
      let response;
      try {
        response = await fetchImpl(url, {
          method: 'GET', redirect: 'error', signal: AbortSignal.timeout(30_000),
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        if (attempt === 4) throw new Error(`${bucket}: network/timeout failure after 5 attempts`);
      }
      if (response?.ok) {
        let data;
        try { data = await response.json(); } catch { throw new Error(`${bucket}: invalid JSON response`); }
        if (endpoint === 'objects') validatePage(data);
        else if (data?.success !== true || !Array.isArray(data.result?.domains) || data.errors?.length) throw new Error('Invalid custom-domain response');
        return data;
      }
      if (response && response.status !== 429 && response.status < 500) {
        throw new Error(`${bucket}: HTTP ${response.status}; verify account and R2 Read permission`);
      }
      if (attempt === 4) throw new Error(`${bucket}: transient HTTP failure after 5 attempts`);
      const retry = response?.headers.get('retry-after');
      const seconds = retry && (/^\d+$/.test(retry) ? Number(retry) : (Date.parse(retry) - Date.now()) / 1000);
      const delay = Math.max(0, seconds ? seconds * 1000 : 500 * 2 ** attempt);
      if (delay > 60_000) throw new Error(`${bucket}: Retry-After exceeds 60s; rerun later`);
      log(`${bucket}: retry ${attempt + 1}/4`);
      await sleep(delay);
    }
  };
}

export function validatePage(data) {
  if (data?.success !== true || !Array.isArray(data.result) || data.errors?.length) {
    throw new Error('R2 API unsuccessful or invalid response (details omitted to protect credentials)');
  }
  for (const object of data.result) {
    if (typeof object.key !== 'string' || !object.key || !Number.isSafeInteger(object.size) || object.size < 0 ||
        typeof object.etag !== 'string' || !Number.isFinite(Date.parse(object.last_modified))) {
      throw new Error('Invalid R2 object metadata');
    }
  }
}

/** Never infer termination from a short page. Some live terminal responses omit result_info. */
export async function listBucket(bucket, read, { log = console.error, onPage = async () => {} } = {}) {
  assertBucket(bucket);
  const objects = [], pages = [], cursors = new Set(), keys = new Set();
  let cursor;
  for (let number = 1; number <= 100_000; number++) {
    const query = { per_page: 1000, ...(cursor ? { cursor } : {}) };
    const data = await read(bucket, query);
    validatePage(data);
    await onPage({ bucket, number, query, response: data });
    for (const object of data.result) {
      if (keys.has(object.key)) throw new Error(`${bucket}: repeated object key across pages`);
      keys.add(object.key); objects.push(object);
    }
    pages.push({ number, count: data.result.length, query, result_info: data.result_info ?? null });
    log(`${bucket}: page ${number}, ${objects.length} objects`);
    const info = data.result_info;
    if (info?.is_truncated === false) return { bucket, objects, pages, termination: 'EXPLICIT_FALSE' };
    if (info?.is_truncated === true) {
      if (!data.result.length || typeof info.cursor !== 'string' || !info.cursor.trim() || cursors.has(info.cursor)) {
        throw new Error(`${bucket}: truncated page with empty results/missing/repeated cursor`);
      }
      cursors.add(info.cursor); cursor = info.cursor;
      continue;
    }
    if (info !== undefined) throw new Error(`${bucket}: invalid pagination metadata`);
    // Explicitly prove the end boundary; retain both responses rather than fabricate a false flag.
    const probeQuery = { per_page: 1000, ...(objects.length ? { start_after: objects.at(-1).key } : {}) };
    const probe = await read(bucket, probeQuery);
    validatePage(probe);
    await onPage({ bucket, number: 'end-probe', query: probeQuery, response: probe });
    if (probe.result.length || probe.result_info?.is_truncated === true || probe.result_info?.cursor) {
      throw new Error(`${bucket}: missing pagination metadata and end boundary not empty`);
    }
    return { bucket, objects, pages, termination: 'MISSING_INFO_EMPTY_BOUNDARY_PROBE', probe: { query: probeQuery, response: probe } };
  }
  throw new Error(`${bucket}: page limit exceeded`);
}
