# 227Wiki R2 — Phase 1

只读资产盘点与映射；不执行迁移。允许桶固定为 227wiki、227wiki-res。Archive 全部 KEEP 原始 Key。

## 运行

要求项目现有 Node >=22.12；只使用内置 API，不安装 SDK 或 Wrangler。

在项目根目录执行：

```sh
node scripts/r2-inventory.mjs
```

通过进程环境提供 CLOUDFLARE_ACCOUNT_ID 与 CLOUDFLARE_API_TOKEN（R2 Read；无需 Write）。脚本不读取 .env、不输出 Token、不将其写入文件。请由受保护的环境注入，不要把值写进 shell 历史或代码。只有固定 api.cloudflare.com origin、两个允许桶的 GET objects 与 GET domains/custom；禁止重定向。不会枚举 Bucket。

无凭证时仍生成本地扫描与 BLOCKED 总结，退出码 2；不会创建看似完整的空 Inventory。网络/权限/分页失败时远程报告保持 BLOCKED，退出码 1；原始部分响应保留但绝不作为全量结果。

离线复核已捕获的 REST 响应（不访问网络）：

```sh
node scripts/r2-inventory.mjs --from-pages migration/inventory/raw
node scripts/r2-inventory.mjs --local-only
node --test tests/r2-inventory.test.mjs
```

--from-pages 读取 {bucket}-0001.json、连续的下一页及必要的 {bucket}-end-probe.json；重新验证全部分页。支持 --output <全新目录>。现有 migration/ 及所有人工维护文件永不覆盖；后续运行自动进入 migration/runs/<UTC时间-随机ID>/。显式 output 已存在则拒绝运行。每次运行的 manifest、raw、coverage 与 validation 在同一个结果目录。

## 报告

- inventory/227wiki.csv、227wiki-res.csv：原始 Key 与 Metadata、初步类别、分类状态。
- inventory/raw/：原始 REST JSON；requests.json 记录只读请求与输入 cursor，支持审计/重放；domains.json 为两个允许桶的域名证据。
- mapping/object-key-mapping.csv：每个对象一行；引用位置以 JSON 数组保留全部文件、行与列；目标结构未批准则留空。
- reports/duplicates.csv：ETag + Size 候选，全部 UNVERIFIED。目录标记可能构成很大的候选组；不据此删除。
- reports/empty-objects.csv、mime-mismatches.csv、extension-anomalies.csv：独立异常报告。
- reports/astro-references.csv：静态、数据、动态线索；bucket 与 scope 防止跨桶/开发文档误计数。
- reports/dynamic-references.csv、external-references.csv、referenced-key-not-found.csv：必须人工复核的运行时表达式、外部域名和找不到对象的静态引用。
- reports/review-needed.csv：REVIEW 及 Unknown；未引用但已知类别的 UNUSED 仍见全量 Mapping。
- reports/scan-coverage.csv：源码扫描范围及 SHA-256；reports/by-extension.csv、by-prefix.csv：完整容量分布。
- reports/migration-summary.md、statistics.json：总结、统计、具体发现和验收清单。
- project-inspection.json、manifest.json、validation.json：项目环境、数据来源、文件哈希与解析校验。

## 判读限制

UNUSED 只代表此仓库没有发现静态引用，不代表失效或允许删除。动态表达式不展开猜测；匹配前缀仅表示候选，通用变量还需人工追踪。文本扫描不声称能证明所有运行时引用穷尽。非运行时代码/文档证据保留 REVIEW。相同 Key 在不同桶分别判断，不自动合并。

R2 实际末页可能省略 result_info。脚本不会按页长认定结束：缺少 info 时额外以最后 Key 的 start_after 读取空边界，保存该证据；截断=true 且无 cursor 时无条件失败，不回退猜测。显式 false 则按服务端完成标记结束。盘点非事务快照，不能保证其他操作者同期未写入。

CSV 为 UTF-8 / RFC 4180，正确引用逗号、双引号、CR/LF；对象 Key 原样输出，不为表格公式转义而修改 Key。用脚本或 CSV 导入器按文本读取。

当前 Phase 1 到此停止。未来迁移必须先审查 Inventory、Mapping、动态引用与目录方案，并另行明确批准。

API 依据：https://developers.cloudflare.com/r2/api/ 与 Cloudflare OpenAPI 的 List Objects 定义。
