#!/usr/bin/env node
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { BUCKETS, createReader, listBucket } from './r2-inventory/api.mjs';
import { normalizeObject } from './r2-inventory/objects.mjs';
import { scanReferences } from './r2-inventory/references.mjs';
import { buildReports, referenceFields } from './r2-inventory/reports.mjs';
import { csv } from './r2-inventory/csv.mjs';
import { validateArtifacts } from './r2-inventory/validate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const hash = s => createHash('sha256').update(s).digest('hex');
const git = (...args) => execFileSync('git', args, { cwd: ROOT }).toString().trim();

async function freshOutput(requested) {
  const output = path.resolve(ROOT, requested ?? 'migration');
  // Never overwrite an existing directory, even a previously generated report.
  try { await mkdir(output); return output; } catch (error) {
    if (error.code !== 'EEXIST' || requested) throw error;
  }
  const runs = path.join(output, 'runs');
  await mkdir(runs, { recursive: true });
  const run = path.join(runs, `${new Date().toISOString().replaceAll(':', '-')}-${randomUUID().slice(0, 8)}`);
  await mkdir(run);
  return run;
}

export async function pageReplay(directory, bucket) {
  const names = (await readdir(directory)).filter(name => new RegExp(`^${bucket}-[0-9]{4,}\\.json$`).test(name))
    .sort((a, b) => Number(a.slice(bucket.length + 1, -5)) - Number(b.slice(bucket.length + 1, -5)));
  if (!names.length) throw new Error(`${bucket}: no captured pages`);
  let index = 0;
  const read = async (requestedBucket, query) => {
    if (requestedBucket !== bucket) throw new Error('Replay bucket mismatch');
    const isProbe = index >= names.length;
    if (isProbe && query.cursor) throw new Error(`${bucket}: truncated captured listing; more pages required`);
    const name = isProbe ? `${bucket}-end-probe.json` : names[index++];
    if (!isProbe && name !== `${bucket}-${String(index).padStart(4, '0')}.json`) throw new Error(`${bucket}: non-contiguous captured pages`);
    const raw = JSON.parse(await readFile(path.join(directory, name), 'utf8'));
    return raw;
  };
  const result = await listBucket(bucket, read, { log: () => {} });
  if (index !== names.length) throw new Error(`${bucket}: unused pages after alleged end`);
  return result;
}

const README = `# 227Wiki R2 — Phase 1\n\n只读资产盘点与映射；不执行迁移。允许桶固定为 227wiki、227wiki-res。Archive 全部 KEEP 原始 Key。\n\n## 运行\n\n要求项目现有 Node >=22.12；只使用内置 API，不安装 SDK 或 Wrangler。\n\n在项目根目录执行：\n\n\`\`\`sh\nnode scripts/r2-inventory.mjs\n\`\`\`\n\n通过进程环境提供 CLOUDFLARE_ACCOUNT_ID 与 CLOUDFLARE_API_TOKEN（R2 Read；无需 Write）。脚本不读取 .env、不输出 Token、不将其写入文件。请由受保护的环境注入，不要把值写进 shell 历史或代码。只有固定 api.cloudflare.com origin、两个允许桶的 GET objects 与 GET domains/custom；禁止重定向。不会枚举 Bucket。\n\n无凭证时仍生成本地扫描与 BLOCKED 总结，退出码 2；不会创建看似完整的空 Inventory。网络/权限/分页失败时远程报告保持 BLOCKED，退出码 1；原始部分响应保留但绝不作为全量结果。\n\n离线复核已捕获的 REST 响应（不访问网络）：\n\n\`\`\`sh\nnode scripts/r2-inventory.mjs --from-pages migration/inventory/raw\nnode scripts/r2-inventory.mjs --local-only\nnode --test tests/r2-inventory.test.mjs\n\`\`\`\n\n--from-pages 读取 {bucket}-0001.json、连续的下一页及必要的 {bucket}-end-probe.json；重新验证全部分页。支持 --output <全新目录>。现有 migration/ 及所有人工维护文件永不覆盖；后续运行自动进入 migration/runs/<UTC时间-随机ID>/。显式 output 已存在则拒绝运行。每次运行的 manifest、raw、coverage 与 validation 在同一个结果目录。\n\n## 报告\n\n- inventory/227wiki.csv、227wiki-res.csv：原始 Key 与 Metadata、初步类别、分类状态。\n- inventory/raw/：原始 REST JSON；requests.json 记录只读请求与输入 cursor，支持审计/重放；domains.json 为两个允许桶的域名证据。\n- mapping/object-key-mapping.csv：每个对象一行；引用位置以 JSON 数组保留全部文件、行与列；目标结构未批准则留空。\n- reports/duplicates.csv：ETag + Size 候选，全部 UNVERIFIED。目录标记可能构成很大的候选组；不据此删除。\n- reports/empty-objects.csv、mime-mismatches.csv、extension-anomalies.csv：独立异常报告。\n- reports/astro-references.csv：静态、数据、动态线索；bucket 与 scope 防止跨桶/开发文档误计数。\n- reports/dynamic-references.csv、external-references.csv、referenced-key-not-found.csv：必须人工复核的运行时表达式、外部域名和找不到对象的静态引用。\n- reports/review-needed.csv：REVIEW 及 Unknown；未引用但已知类别的 UNUSED 仍见全量 Mapping。\n- reports/scan-coverage.csv：源码扫描范围及 SHA-256；reports/by-extension.csv、by-prefix.csv：完整容量分布。\n- reports/migration-summary.md、statistics.json：总结、统计、具体发现和验收清单。\n- project-inspection.json、manifest.json、validation.json：项目环境、数据来源、文件哈希与解析校验。\n\n## 判读限制\n\nUNUSED 只代表此仓库没有发现静态引用，不代表失效或允许删除。动态表达式不展开猜测；匹配前缀仅表示候选，通用变量还需人工追踪。文本扫描不声称能证明所有运行时引用穷尽。非运行时代码/文档证据保留 REVIEW。相同 Key 在不同桶分别判断，不自动合并。\n\nR2 实际末页可能省略 result_info。脚本不会按页长认定结束：缺少 info 时额外以最后 Key 的 start_after 读取空边界，保存该证据；截断=true 且无 cursor 时无条件失败，不回退猜测。显式 false 则按服务端完成标记结束。盘点非事务快照，不能保证其他操作者同期未写入。\n\nCSV 为 UTF-8 / RFC 4180，正确引用逗号、双引号、CR/LF；对象 Key 原样输出，不为表格公式转义而修改 Key。用脚本或 CSV 导入器按文本读取。\n\n当前 Phase 1 到此停止。未来迁移必须先审查 Inventory、Mapping、动态引用与目录方案，并另行明确批准。\n\nAPI 依据：https://developers.cloudflare.com/r2/api/ 与 Cloudflare OpenAPI 的 List Objects 定义。\n`;

async function inspection() {
  const files = git('ls-files', '--cached', '--others', '--exclude-standard').split('\n');
  const packageJson = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8'));
  const ignoreProbe = ['.env', '.env.local', '.env.production', '.dev.vars', '.dev.vars.local'].map(file => {
    let ignored = false;
    try { execFileSync('git', ['check-ignore', '-q', file], { cwd: ROOT }); ignored = true; } catch {}
    return { file, ignored };
  });
  return {
    repository_root: git('rev-parse', '--show-toplevel'), branch: git('branch', '--show-current'), head: git('rev-parse', 'HEAD'),
    node: process.version, package_manager: packageJson.packageManager, lockfiles: files.filter(f => /(?:^|\/)(?:package-lock.json|pnpm-lock.yaml|yarn.lock|bun.lockb?)$/.test(f)),
    astro: { version_range: packageJson.dependencies.astro, directories: (await readdir(path.join(ROOT, 'src'), { withFileTypes: true })).filter(d => d.isDirectory()).map(d => `src/${d.name}`), output: 'static (astro.config.mjs)' },
    cloudflare_config_files: files.filter(f => /(?:^|\/)(?:wrangler\.(?:jsonc?|toml)|cloudflare\.config\.ts)$/.test(f)),
    r2_related_scripts: files.filter(f => f.startsWith('scripts/') && /r2|inventory/i.test(f)),
    worktree_changes_at_run_start: git('status', '--short'), local_credentials_ignored: ignoreProbe,
    credentials_in_environment: { account_id: Boolean(process.env.CLOUDFLARE_ACCOUNT_ID), api_token: Boolean(process.env.CLOUDFLARE_API_TOKEN) },
  };
}

export async function run(args = process.argv.slice(2)) {
  let fromPages, requested, localOnly = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--from-pages' && args[i + 1]) fromPages = path.resolve(args[++i]);
    else if (args[i] === '--output' && args[i + 1]) requested = args[++i];
    else if (args[i] === '--local-only') localOnly = true;
    else throw new Error('Usage: r2-inventory.mjs [--from-pages directory | --local-only] [--output new-directory]');
  }
  if (fromPages && localOnly) throw new Error('Choose replay or local-only');
  const project = await inspection();
  const output = await freshOutput(requested);
  const files = new Map();
  const put = async (name, content) => {
    await mkdir(path.dirname(path.join(output, name)), { recursive: true });
    await writeFile(path.join(output, name), content, { encoding: 'utf8', flag: 'wx' });
    files.set(name, { sha256: hash(content), bytes: Buffer.byteLength(content) });
  };
  await put('README.md', README);
  await put('project-inspection.json', JSON.stringify(project, null, 2) + '\n');
  let failure = '', blocked = localOnly || (!fromPages && (!process.env.CLOUDFLARE_ACCOUNT_ID || !process.env.CLOUDFLARE_API_TOKEN));
  const buckets = [], requests = [], domains = {};
  const generatedAt = new Date().toISOString();
  if (!blocked) {
    try {
      for (const bucket of BUCKETS) {
        if (fromPages) {
          const replay = await pageReplay(fromPages, bucket);
          // Retain exact JSON responses, including absent terminal pagination metadata.
          const names = (await readdir(fromPages)).filter(n => new RegExp(`^${bucket}-(?:[0-9]+|end-probe)\\.json$`).test(n)).sort();
          for (const name of names) await put(`inventory/raw/${name}`, await readFile(path.join(fromPages, name), 'utf8'));
          requests.push(...replay.pages.map(p => ({ bucket, method: 'GET', endpoint: 'objects', query: p.query, page: p.number })));
          if (replay.probe) requests.push({ bucket, method: 'GET', endpoint: 'objects', query: replay.probe.query, page: 'end-probe' });
          buckets.push(replay);
        } else {
          const read = createReader({ accountId: process.env.CLOUDFLARE_ACCOUNT_ID, token: process.env.CLOUDFLARE_API_TOKEN });
          buckets.push(await listBucket(bucket, read, { onPage: async ({ number, query, response }) => {
            requests.push({ bucket, method: 'GET', endpoint: 'objects', query, page: number });
            await put(`inventory/raw/${bucket}-${typeof number === 'number' ? String(number).padStart(4, '0') : number}.json`, JSON.stringify(response) + '\n');
          } }));
        }
      }
      if (fromPages) Object.assign(domains, JSON.parse(await readFile(path.join(fromPages, 'domains.json'), 'utf8')));
      else {
        const readDomains = createReader({ accountId: process.env.CLOUDFLARE_ACCOUNT_ID, token: process.env.CLOUDFLARE_API_TOKEN, endpoint: 'domains/custom' });
        for (const bucket of BUCKETS) domains[bucket] = await readDomains(bucket);
      }
      for (const bucket of BUCKETS) {
        if (domains[bucket]?.success !== true || !Array.isArray(domains[bucket]?.result?.domains)) throw new Error('Domain evidence missing/invalid');
      }
      await put('inventory/raw/domains.json', JSON.stringify(domains, null, 2) + '\n');
    } catch (error) {
      blocked = true;
      // Transport errors are deliberately constructed without response bodies; redact defensively too.
      const token = process.env.CLOUDFLARE_API_TOKEN;
      const detail = token ? String(error.message).replaceAll(token, '[REDACTED]') : String(error.message);
      failure = `${fromPages ? 'Captured page/domain validation failed' : 'Cloudflare read failed'}: ${detail}`;
      console.error(failure);
    }
  }
  const originBuckets = {};
  for (const bucket of BUCKETS) for (const d of domains[bucket]?.result?.domains ?? []) if (d.enabled) originBuckets[d.domain] = bucket;
  if (!blocked && originBuckets['res.227wiki.eu.org'] !== '227wiki') {
    blocked = true; failure = 'Current resource origin no longer maps to primary bucket; manual configuration review required';
  }
  const scan = await scanReferences(ROOT, { originBuckets: blocked ? { 'res.227wiki.eu.org': '227wiki' } : originBuckets });
  const remote = { generated_at: generatedAt, transport: fromPages ? 'Cloudflare plugin GET captures, validated offline replay' : 'Node native fetch / Cloudflare REST GET', buckets: buckets.map(b => ({ bucket: b.bucket, count: b.objects.length, pages: b.pages, termination: b.termination })) };
  let statistics;
  if (blocked) {
    await put('reports/astro-references.csv', csv(scan.references, referenceFields));
    await put('reports/external-references.csv', csv(scan.external, [...referenceFields, 'hostname']));
    await put('reports/scan-coverage.csv', csv(scan.coverage, ['source_file', 'extension', 'scope', 'sha256']));
    await put('reports/migration-summary.md', `# Phase 1 — BLOCKED\n\nRemote inventory: BLOCKED. ${failure || 'No environment credentials, or local-only explicitly requested.'}\n\nLocal source scan: ${scan.coverage.length} files, ${scan.references.length} reference rows. Domain-to-bucket assignment is provisional until remote verification.\n\nNo complete inventory/mapping/anomaly CSVs were emitted. Captured partial JSON, if any, is NOT a complete inventory.\n\nUnfinished: both complete inventories, pagination verification, object classification/duplicates/MIME checks, per-object mapping and capacity statistics. Archive policy remains KEEP; no remote writes or URL edits.\n`);
  } else {
    const objects = buckets.flatMap(b => b.objects.map(o => normalizeObject(b.bucket, o, scan.memberIds)));
    const reports = buildReports(objects, scan, remote);
    statistics = reports.stats;
    for (const [name, content] of reports.outputs) await put(name, content);
  }
  await put('inventory/raw/requests.json', JSON.stringify({ transport: remote.transport, method: 'GET', requests, domain_reads: blocked ? 'see available evidence' : BUCKETS }, null, 2) + '\n');
  const validation = await validateArtifacts(output, [...files.keys()], statistics);
  await put('validation.json', JSON.stringify(validation, null, 2) + '\n');
  const toolFiles = ['scripts/r2-inventory.mjs', ...(await readdir(path.join(ROOT, 'scripts/r2-inventory'))).filter(f => f.endsWith('.mjs')).sort().map(f => `scripts/r2-inventory/${f}`)];
  const toolHashes = Object.fromEntries(await Promise.all(toolFiles.map(async name => [name, hash(await readFile(path.join(ROOT, name)))])));
  await put('manifest.json', JSON.stringify({ phase: 1, status: blocked ? 'BLOCKED' : 'COMPLETE_WITH_REVIEW', ...remote, repository: project, tool_sha256: toolHashes, statistics, files: Object.fromEntries(files) }, null, 2) + '\n');
  console.log(JSON.stringify({ output, status: blocked ? 'BLOCKED' : 'COMPLETE_WITH_REVIEW', statistics }, null, 2));
  return blocked ? failure ? 1 : 2 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  run().then(code => { process.exitCode = code; }).catch(() => {
    console.error('Inventory failed; no result should be treated as complete. Existing files preserved.');
    process.exitCode = 1;
  });
}
