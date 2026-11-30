import { classification, duplicateCandidates, extensionAnomalies } from './objects.mjs';
import { referenceIndex } from './references.mjs';
import { csv } from './csv.mjs';
import { BUCKETS } from './api.mjs';

export const referenceFields = ['old_key', 'bucket', 'source_file', 'line_number', 'column_number', 'reference_type', 'reference_value', 'reference_status', 'dynamic_prefix', 'scope'];
const inventoryFields = ['bucket', 'key', 'size', 'etag', 'content_type', 'last_modified', 'extension', 'category', 'storage_class', 'basename', 'prefix', 'is_zero_byte', 'is_folder_marker', 'expected_mime', 'mime_match', 'classification_status', 'classification_reason', 'classification_confidence'];
const mappingFields = ['bucket', 'old_key', 'proposed_new_key', 'category', 'status', 'reference_count', 'reference_locations', 'dynamic_reference_count', 'duplicate_group', 'confidence', 'reason', 'notes'];
const table = (headers, rows) => [headers, headers.map(() => '---'), ...rows].map(row => '| ' + row.map(v => String(v).replaceAll('|', '\\|').replaceAll('\n', ' ')).join(' | ') + ' |').join('\n');
const bytes = rows => rows.reduce((n, o) => n + o.size, 0);
const groupStats = (objects, getter) => {
  const groups = new Map();
  for (const object of objects) {
    const key = getter(object);
    if (!groups.has(key)) groups.set(key, { name: key, count: 0, bytes: 0 });
    const group = groups.get(key); group.count++; group.bytes += object.size;
  }
  return [...groups.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
};

export function buildReports(objects, scan, remote) {
  const outputs = new Map();
  const duplicates = duplicateCandidates(objects), groupByObject = new Map();
  const duplicateRows = duplicates.flatMap(group => group.items.map(object => {
    groupByObject.set(JSON.stringify([object.bucket, object.key]), group.id);
    return { ...object, duplicate_group: group.id, duplicate_reason: 'DUPLICATE_CANDIDATE: matching raw ETag + byte size; not a content hash proof', verification_status: 'UNVERIFIED' };
  }));
  const { confirmed, dynamic } = referenceIndex(scan.references);
  const mapping = objects.map(object => {
    const id = JSON.stringify([object.bucket, object.key]);
    const refs = confirmed.get(id) ?? [];
    const dyn = dynamic.filter(r => r.bucket === object.bucket && object.key.startsWith(r.dynamic_prefix));
    const decision = classification(object, refs, dyn);
    const duplicate = groupByObject.get(id) ?? '';
    return {
      bucket: object.bucket, old_key: object.key, category: object.category, ...decision,
      reference_count: refs.length, reference_locations: JSON.stringify(refs.map(r => `${r.source_file}:${r.line_number}:${r.column_number}`)),
      dynamic_reference_count: dyn.length, duplicate_group: duplicate,
      notes: [duplicate ? 'DUPLICATE_CANDIDATE / UNVERIFIED；不改变 KEEP 规则，不自动合并跨桶对象' : '',
        object.category === 'Unknown' ? '用途未确认；须结合其他站点/历史配置人工核实' : '',
        object.bucket === '227wiki-res' ? 'Legacy 桶当前没有已启用的自定义域名；同 Key 的主桶引用不归入此桶' : '',
      ].filter(Boolean).join('；'),
    };
  });
  const mapped = new Map(mapping.map(m => [JSON.stringify([m.bucket, m.old_key]), m]));
  const inventory = objects.map(object => {
    const m = mapped.get(JSON.stringify([object.bucket, object.key]));
    return { ...object, classification_status: m.status, classification_reason: m.reason, classification_confidence: m.confidence };
  });
  for (const bucket of BUCKETS) outputs.set(`inventory/${bucket}.csv`, csv(inventory.filter(o => o.bucket === bucket), inventoryFields));
  outputs.set('mapping/object-key-mapping.csv', csv(mapping, mappingFields));
  outputs.set('reports/duplicates.csv', csv(duplicateRows, ['duplicate_group', 'bucket', 'key', 'size', 'etag', 'content_type', 'last_modified', 'duplicate_reason', 'verification_status']));
  const empty = objects.filter(o => !o.size || o.key.endsWith('/')).map(o => ({ ...o, object_kind: o.is_folder_marker ? 'FOLDER_MARKER' : o.size === 0 ? 'ZERO_BYTE_FILE_REVIEW' : 'NONEMPTY_TRAILING_SLASH_REVIEW', disposition: o.category === 'Archive' ? 'KEEP' : 'REVIEW' }));
  outputs.set('reports/empty-objects.csv', csv(empty, ['bucket', 'key', 'size', 'is_zero_byte', 'is_folder_marker', 'object_kind', 'disposition']));
  const mime = objects.filter(o => o.mime_match !== 'MATCH');
  outputs.set('reports/mime-mismatches.csv', csv(mime, ['bucket', 'key', 'extension', 'content_type', 'expected_mime', 'mime_match', 'is_folder_marker']));
  const extension = objects.flatMap(o => {
    const anomalies = extensionAnomalies(o);
    return anomalies.length ? [{ ...o, anomalies: anomalies.join(';') }] : [];
  });
  outputs.set('reports/extension-anomalies.csv', csv(extension, ['bucket', 'key', 'extension', 'content_type', 'mime_match', 'anomalies']));
  const review = mapping.filter(m => m.status === 'REVIEW' || (m.category === 'Unknown' && m.status !== 'KEEP'));
  outputs.set('reports/review-needed.csv', csv(review, mappingFields));
  const inventoryIds = new Set(objects.map(o => JSON.stringify([o.bucket, o.key])));
  const missing = scan.references.filter(r => r.reference_status === 'CONFIRMED' && r.old_key && !inventoryIds.has(JSON.stringify([r.bucket, r.old_key])));
  outputs.set('reports/referenced-key-not-found.csv', csv(missing, referenceFields));
  outputs.set('reports/astro-references.csv', csv(scan.references, referenceFields));
  outputs.set('reports/external-references.csv', csv(scan.external, [...referenceFields, 'hostname']));
  outputs.set('reports/scan-coverage.csv', csv(scan.coverage, ['source_file', 'extension', 'scope', 'sha256']));
  const dynamicRows = scan.references.filter(r => r.reference_type.startsWith('DYNAMIC'));
  outputs.set('reports/dynamic-references.csv', csv(dynamicRows, referenceFields));
  const byType = groupStats(objects, o => `${o.bucket} / ${o.extension || '(none)'}`);
  const byPrefix = groupStats(objects, o => `${o.bucket} / ${o.prefix || '(root)'}`);
  const categories = ['Archive', 'Member', 'Avatar', 'Music', 'Event', 'Program', 'Audio', 'Branding', 'Site', 'Unknown'];
  const stats = {
    total_objects: objects.length, total_bytes: bytes(objects),
    buckets: Object.fromEntries(BUCKETS.map(bucket => [bucket, { count: objects.filter(o => o.bucket === bucket).length, bytes: bytes(objects.filter(o => o.bucket === bucket)) }])),
    categories: Object.fromEntries(categories.map(c => [c, objects.filter(o => o.category === c).length])),
    statuses: Object.fromEntries(['KEEP', 'MOVE', 'REVIEW', 'UNUSED'].map(s => [s, mapping.filter(m => m.status === s).length])),
    duplicate_groups: duplicates.length, duplicate_candidate_objects: duplicateRows.length,
    within_bucket_duplicate_groups: duplicates.filter(g => BUCKETS.some(b => g.items.filter(o => o.bucket === b).length > 1)).length,
    cross_bucket_duplicate_groups: duplicates.filter(g => new Set(g.items.map(o => o.bucket)).size > 1).length,
    zero_byte_objects: objects.filter(o => o.is_zero_byte).length, folder_markers: objects.filter(o => o.is_folder_marker).length,
    zero_byte_files: objects.filter(o => o.is_zero_byte && !o.is_folder_marker).length,
    mime_mismatches: mime.filter(o => o.mime_match === 'MISMATCH').length,
    missing_content_type: mime.filter(o => o.mime_match === 'MISSING_CONTENT_TYPE').length,
    generic_content_type: mime.filter(o => o.mime_match === 'GENERIC_CONTENT_TYPE').length,
    unknown_extension_mime: mime.filter(o => o.mime_match === 'UNKNOWN_EXTENSION').length,
    extension_anomalies: extension.length,
    scanned_files: scan.coverage.length, reference_rows: scan.references.length,
    confirmed_static_rows: scan.references.filter(r => r.reference_status === 'CONFIRMED').length,
    referenced_objects: mapping.filter(m => m.reference_count > 0).length,
    multiple_reference_objects: mapping.filter(m => m.reference_count > 1).length,
    no_static_reference_objects: mapping.filter(m => !m.reference_count).length,
    dynamic_candidate_objects: mapping.filter(m => m.dynamic_reference_count > 0).length,
    dynamic_expression_rows: dynamicRows.length, missing_reference_rows: missing.length,
    manual_review_objects: review.length,
  };
  outputs.set('reports/statistics.json', JSON.stringify(stats, null, 2) + '\n');
  outputs.set('reports/by-extension.csv', csv(byType, ['name', 'count', 'bytes']));
  outputs.set('reports/by-prefix.csv', csv(byPrefix, ['name', 'count', 'bytes']));
  const md = `# 227Wiki R2 Phase 1 — Asset Inventory\n\n状态：COMPLETE_WITH_REVIEW（全量只读列举及本地扫描完成；映射等待人工审查）。\n\n生成时间 UTC：${remote.generated_at}。数据来源：${remote.transport}。\n\n## Inventory overview\n\n${table(['Bucket', 'Objects', 'Bytes', 'GiB'], BUCKETS.map(b => [b, stats.buckets[b].count, stats.buckets[b].bytes, (stats.buckets[b].bytes / 2 ** 30).toFixed(4)]).concat([['TOTAL', objects.length, stats.total_bytes, (stats.total_bytes / 2 ** 30).toFixed(4)]]))}\n\n## Pagination evidence\n\n${table(['Bucket', 'Pages', 'Termination', 'Objects'], remote.buckets.map(b => [b.bucket, b.pages.length, b.termination, b.count]))}\n\nis_truncated=true 时严格继续 cursor 分页，重复 Key、重复/缺失 cursor、空的截断页均视为失败。实际末页可能省略 result_info；本次保存原始响应，并额外以最后一个 Key 的 start_after 请求得到空结果证明末尾。该状态明确记录为 MISSING_INFO_EMPTY_BOUNDARY_PROBE，未伪造 is_truncated=false。列举不是事务快照，不能证明其他操作者在盘点期间未改变数据。\n\n## Classification\n\n${table(['Category', 'Objects', 'Percent'], categories.map(c => [c, stats.categories[c], (100 * stats.categories[c] / (objects.length || 1)).toFixed(2) + '%']))}\n\n${table(['Status', 'Objects'], Object.entries(stats.statuses))}\n\nMember 目录以 src/content/members 的实际成员 ID 为依据。其余分类只是 Key 前缀的初步标签，不表示已确认每个文件用途。Archive 共 ${stats.categories.Archive} 个对象强制 KEEP，包含目录标记与重复候选；old_key 与 proposed_new_key 逐字相同。\n\n## Anomalies\n\n${table(['Metric', 'Count'], [
      ['Duplicate candidate groups', stats.duplicate_groups], ['Duplicate candidate objects', stats.duplicate_candidate_objects],
      ['Within-bucket groups (may overlap cross-bucket)', stats.within_bucket_duplicate_groups], ['Cross-bucket groups', stats.cross_bucket_duplicate_groups],
      ['Zero-byte objects', stats.zero_byte_objects], ['Folder markers', stats.folder_markers], ['Zero-byte files excluding markers', stats.zero_byte_files],
      ['MIME mismatches', stats.mime_mismatches], ['Missing Content-Type', stats.missing_content_type], ['Generic Content-Type', stats.generic_content_type],
      ['Unknown extension MIME checks', stats.unknown_extension_mime], ['Extension anomaly objects', stats.extension_anomalies],
    ])}\n\n本次 ${objects.filter(o => o.is_zero_byte && !o.is_folder_marker && o.category === 'Archive').length} 个非目录零字节 Archive 文件仍为 KEEP；空文件与目录标记须分别复核。节目 SVG 等具体重复关系见 duplicates.csv；未验证二进制内容，未合并。\n\n所有重复均为 ETag + Size 的 DUPLICATE_CANDIDATE / UNVERIFIED，不是已验证相同内容。没有下载内容或发起逐对象 HEAD。Content-Type 仅来自 R2 Metadata；缺失值留空。mime-mismatches.csv 包含所有非 MATCH 状态，须按 mime_match 区分真实不匹配、缺失、通用类型与未知扩展名。目录标记缺失 MIME 不等于损坏文件。多点文件名仅提示复核，不证明扩展名错误。\n\n## Astro references\n\n${table(['Metric', 'Count'], [
      ['Scanned files', stats.scanned_files], ['Reference rows (including supporting evidence)', stats.reference_rows],
      ['Confirmed static reference rows', stats.confirmed_static_rows], ['Objects with confirmed static references', stats.referenced_objects],
      ['Objects with multiple reference locations', stats.multiple_reference_objects], ['Objects without static references (including KEEP archives)', stats.no_static_reference_objects],
      ['Objects matching dynamic prefixes (not confirmed use)', stats.dynamic_candidate_objects], ['Dynamic expression rows', stats.dynamic_expression_rows],
      ['Referenced missing-key rows', stats.missing_reference_rows], ['Manual review objects (REVIEW plus Unknown)', stats.manual_review_objects],
    ])}\n\n扫描 Git 已跟踪及未忽略文件，包含当前未提交的内容；已删除文件不读取。scan-coverage.csv 记录全部读取文件及 SHA-256；不读取 symlink、凭证、依赖、构建目录、自动生成的盘点工具及其测试/报告。Runtime source 与 docs/scripts/tests 的辅助证据分开：后者保留但不作为已确认运行时引用。外部 URL 单独输出，不用路径后缀将其误配到 R2。未请求任何其他桶，也未抓取外部 URL。\n\n### 具体发现与用途证据\n\n- src/config/site.ts 将 resourceBaseUrl 设为 res.227wiki.eu.org；已读取允许桶的 custom domains，确认此域名启用于 227wiki，227wiki-res 当前无自定义域名。相同 Key 不自动给两个桶都计入引用。\n- src/content/members/sally.md 的 officialPhotos 明确标出 photo/sally/13th.jpg 为「13单」，src/components/wiki/member/MemberInfobox.astro 将 photo.path 传入 resourceUrl。可确认该文件是成员公式照；最终目录层级待批准，proposed_new_key 暂留空。其他已引用成员照的用途也可从对应 officialPhotos 字段复核。\n- src/lib/member-avatars.ts 使用 photo/avatar/\${folder}/\${member.id}.jpg；src/config/member-avatars.ts 配置 activeSet=16th。动态表达式保留 REVIEW，不展开猜测成一个确定 Key。所有匹配该前缀的对象列为动态候选，不表示全部被运行时使用。\n- src/lib/assets.ts 是通用 URL helper，组件消费 cover、poster、image、logo、avatar 和 voice sample 数据。动态消费者全部保留在 dynamic-references.csv；无字面量前缀的运行时数据流不能由文本扫描证明已穷尽。\n- 签名由 src/lib/signatures.ts 的 import.meta.glob 读取本地 src/assets/members/*.svg。content 中 signature: xxx-sign.svg 不能作为 R2 assets/*-sig.svg 或 signature/** 的使用证据。\n- 主桶已有 ${objects.filter(o => o.bucket === '227wiki' && o.key.startsWith('members/mina/official-photos/')).length} 个 members/mina/official-photos/** 对象，本次未创建或修改；该前缀中 ${mapping.filter(m => m.bucket === '227wiki' && m.old_key.startsWith('members/mina/official-photos/') && !m.reference_count).length} 个对象未找到静态引用，因用途证据不足仍为 Unknown / REVIEW。不得因新旧目录并存自动删除或继续迁移。\n- external-references.csv 保留 files.227wiki.eu.org、nananiji.zzzhxxx.top 等域名线索，但没有证据将它们指向两个允许桶；未来可结合这些站点配置复核，不自动并入主桶。\n- referenced-key-not-found.csv 的 ${missing.length} 条记录表示静态 Key 在完整主桶清单中未找到；需要逐条核实拼写、旧引用或尚未上传，当前没有修改 URL 或上传文件。\n\n## Migration readiness\n\n所有 Archive 已明确 KEEP。已确认引用对象可以讨论目标目录方案，但没有批准的最终目录结构，因此本次 MOVE=0；没有机械替换目录或把示例当作全局规则。REVIEW=${stats.statuses.REVIEW}，Unknown=${stats.categories.Unknown}，UNUSED=${stats.statuses.UNUSED}。UNUSED 仅指当前仓库未发现静态引用，不能据此删除；archive 永不进入 UNUSED。重复组独立记录，不覆盖 Archive KEEP，也不自动合并跨桶对象。\n\n人工优先复核：referenced-key-not-found.csv；review-needed.csv；动态头像与通用数据流；Unknown 对象；Legacy 桶的历史站点使用情况；重复组（包括目录标记组）的真实内容关系；MIME 与异常扩展名。不得基于本报告直接执行任何对象迁移。\n\n## File types and capacities\n\n${table(['Bucket / extension', 'Objects', 'Bytes'], byType.map(r => [r.name, r.count, r.bytes]))}\n\n## Directory prefixes and capacities\n\n${table(['Bucket / prefix', 'Objects', 'Bytes'], byPrefix.map(r => [r.name, r.count, r.bytes]))}\n\n## Acceptance checklist\n\n- [x] 导出两个允许桶的全量 Object Inventory\n- [x] 完整分页及末尾边界验证，保存原始响应\n- [x] 识别桶内/跨桶重复候选（未验证内容）\n- [x] 识别空对象与目录标记\n- [x] 检查扩展名及 MIME\n- [x] 全部对象初步分类，Archive 强制 KEEP\n- [x] 扫描当前 Astro 仓库各类文件，记录静态与动态线索\n- [x] 逐对象生成 Mapping，汇总 Unknown / Review\n- [x] 生成全部 CSV、JSON 与总结\n- [x] 重新读取报告，验证 CSV/JSON 解析、逐对象映射与 Archive KEEP 不变量（见 validation.json）\n- [x] 本工具仅发起 GET 列举请求；本次 Cloudflare 工具仅 GET accounts、允许桶对象与允许桶域名\n- [ ] 人工复核动态引用、缺失 Key、Unknown、Legacy 用途与最终目录方案\n- [ ] 内容校验验证重复（本阶段未下载文件）\n\n报告解析与文件数量校验结果见 validation.json。本阶段没有 R2 写入；没有进入 Phase 2。未进行全账号审计，不能替其他操作者保证对象/Metadata 期间没有变化。\n`;
  outputs.set('reports/migration-summary.md', md);
  return { outputs, stats, mapping };
}
