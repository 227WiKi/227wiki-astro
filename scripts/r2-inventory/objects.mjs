import path from 'node:path';

const types = {
  jpg: ['image/jpeg', 'image/jpg', 'image/pjpeg'], jpeg: ['image/jpeg', 'image/jpg', 'image/pjpeg'],
  png: ['image/png', 'image/x-png'], svg: ['image/svg+xml'], webp: ['image/webp'], gif: ['image/gif'],
  avif: ['image/avif'], ico: ['image/vnd.microsoft.icon', 'image/x-icon'],
  mp3: ['audio/mpeg', 'audio/mp3', 'audio/x-mp3'], m4a: ['audio/mp4', 'audio/x-m4a', 'audio/m4a'],
  mp4: ['video/mp4', 'application/mp4', 'audio/mp4'], ts: ['video/mp2t'], mov: ['video/quicktime'],
  wav: ['audio/wav', 'audio/wave', 'audio/x-wav'], flac: ['audio/flac', 'audio/x-flac'],
  ogg: ['audio/ogg', 'application/ogg'], webm: ['video/webm', 'audio/webm'],
  json: ['application/json', 'text/json'], html: ['text/html'], css: ['text/css'],
  js: ['text/javascript', 'application/javascript'], txt: ['text/plain'], xml: ['application/xml', 'text/xml'],
  md: ['text/markdown', 'text/plain', 'text/x-markdown'], csv: ['text/csv', 'application/csv'], log: ['text/plain', 'text/x-log'],
  pdf: ['application/pdf'], zip: ['application/zip', 'application/x-zip-compressed'],
  woff: ['font/woff', 'application/font-woff'], woff2: ['font/woff2'],
};

export function mimeCheck(key, contentType) {
  const extension = path.posix.extname(key).slice(1).toLowerCase();
  const expected = types[extension] ?? [];
  const actual = (contentType ?? '').split(';')[0].trim().toLowerCase();
  const status = !actual ? 'MISSING_CONTENT_TYPE' : ['application/octet-stream', 'binary/octet-stream', 'application/binary'].includes(actual)
    ? 'GENERIC_CONTENT_TYPE' : !expected.length ? 'UNKNOWN_EXTENSION' : expected.includes(actual) ? 'MATCH' : 'MISMATCH';
  return { extension, expected_mime: expected[0] ?? '', mime_match: status };
}

export function categoryOf(key) {
  if (key.startsWith('archive/')) return 'Archive';
  if (key.startsWith('photo/avatar/')) return 'Avatar';
  if (key.startsWith('photo/songs/')) return 'Music';
  if (key.startsWith('photo/live/')) return 'Event';
  if (key.startsWith('photo/tv/') || key.startsWith('video/freetalk/')) return 'Program';
  if (key.startsWith('audio/voicesample/')) return 'Audio';
  if (/^assets\/[^/]+-sig\.svg$/.test(key) || key.startsWith('signature/')) return 'Branding';
  if (key.startsWith('assets/home/') || key === 'assets/favicon.png') return 'Site';
  // Only IDs evidenced by this repository's member collection, never arbitrary photo subdirectories.
  return 'Unknown';
}

export function normalizeObject(bucket, raw, memberIds = new Set()) {
  const key = raw.key;
  let category = categoryOf(key);
  if (category === 'Unknown' && memberIds.has(key.split('/')[1]) && key.startsWith('photo/')) category = 'Member';
  return {
    bucket, key, size: raw.size, etag: raw.etag,
    content_type: raw.http_metadata?.contentType ?? '', last_modified: new Date(raw.last_modified).toISOString(),
    ...mimeCheck(key, raw.http_metadata?.contentType), category,
    storage_class: raw.storage_class ?? '', basename: path.posix.basename(key),
    prefix: key.includes('/') ? key.slice(0, key.lastIndexOf('/') + 1) : '',
    is_zero_byte: raw.size === 0, is_folder_marker: raw.size === 0 && key.endsWith('/'),
  };
}

export function duplicateCandidates(objects) {
  const groups = new Map();
  for (const object of objects) {
    if (!object.etag) continue;
    const fingerprint = JSON.stringify([object.etag, object.size]);
    if (!groups.has(fingerprint)) groups.set(fingerprint, []);
    groups.get(fingerprint).push(object);
  }
  return [...groups.values()].filter(g => g.length > 1).map((items, index) => ({
    id: `D${String(index + 1).padStart(4, '0')}`, items,
  }));
}

export function extensionAnomalies(object) {
  if (object.key.endsWith('/')) return object.size ? ['NONEMPTY_TRAILING_SLASH'] : [];
  const result = [], basename = object.basename;
  if (!object.extension) result.push('NO_EXTENSION');
  if (path.posix.extname(basename) !== path.posix.extname(basename).toLowerCase()) result.push('EXTENSION_CASE');
  if (object.extension && !types[object.extension]) result.push('UNCOMMON_EXTENSION');
  if (/\.[^.]+\.[^.]+$/.test(basename)) result.push('MULTIPLE_DOTS_REVIEW');
  if (/[\x00-\x1f\x7f\\]/.test(object.key) || /(?:^|\/)\.\.(?:\/|$)/.test(object.key) || basename.trim() !== basename) result.push('UNUSUAL_FILENAME');
  if (object.mime_match === 'MISMATCH') result.push('MIME_MISMATCH');
  return result;
}

export function classification(object, staticRefs, dynamicRefs) {
  if (object.category === 'Archive') return { status: 'KEEP', proposed_new_key: object.key, confidence: 'HIGH', reason: '长期存档强制保留原始 Key；不受 Astro 引用及重复候选影响' };
  if (object.is_folder_marker) return { status: 'REVIEW', proposed_new_key: '', confidence: 'HIGH', reason: '零字节目录标记；保留，待确认目录用途' };
  if (staticRefs.length) return { status: 'REVIEW', proposed_new_key: '', confidence: 'HIGH', reason: '已确认静态引用；用途证据见全部引用位置，目标目录结构尚未批准' };
  if (dynamicRefs.length) return { status: 'REVIEW', proposed_new_key: '', confidence: 'LOW', reason: '匹配动态引用前缀，无法确认具体运行时 Key' };
  if (object.category === 'Unknown') return { status: 'REVIEW', proposed_new_key: '', confidence: 'LOW', reason: '未匹配已知用途类别；即使未发现静态引用也需要人工确认' };
  return { status: 'UNUSED', proposed_new_key: '', confidence: 'LOW', reason: '仅表示当前 Repository 未发现静态引用；不证明失效，不允许删除' };
}
