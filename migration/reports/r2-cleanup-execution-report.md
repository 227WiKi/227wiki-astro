# 227wiki 全桶遗留资源清理执行报告

状态：**已实际执行，最终完整性检查通过**。范围仅为候选 CSV 的 312 个精确旧 Key；没有使用通配符、前缀批量删除或清单外推断删除。

初始实时盘点：`2026-11-08T08:22:34.308Z`。删除窗口：`2026-11-08T08:33:17.683Z` 至 `2026-11-08T08:50:15.661Z`。最终全桶盘点：`2026-11-08T08:51:36.710Z`，最终验收记录：`2026-11-08T08:55:00.898349+00:00`。

## 执行统计

| 项目 | 实际结果 |
| --- | ---: |
| 初始实时对象数量 | 13,432 |
| 原始候选数量（历史快照） | 312 |
| 本轮实时仍存在的候选 | 312 |
| 成功删除并完成删除后核验 | 312 |
| 已经不存在 | 0 |
| 跳过 | 0 |
| 删除失败 | 0 |
| 未解决操作 | 0 |
| 实际释放存储 | 279,896,073 bytes（266.93 MiB） |
| 最终实时对象数量 | 13,120 |
| 初始对象大小合计 | 7,766,025,193 bytes |
| 最终对象大小合计 | 7,486,129,120 bytes |

释放空间按成功删除对象的实时原始 size 求和，同时验证初始/最终全桶大小差额相同；不推断账单立即变化。

## 实际删除的资源

完整 312 项见 [r2-cleanup-execution-log.csv](r2-cleanup-execution-log.csv)。每行记录精确 old_key、canonical_key、实际源/目标 SHA-256、历史 SHA-256、原始大小、删除前 ETag、验证结果、完整 DELETE 返回值、删除后目标哈希、时间和原始日志位置。

| 原始前缀 | 已删除对象 | 实际释放 bytes |
| --- | ---: | ---: |
| `assets/` | 16 | 291,143 |
| `audio/` | 29 | 10,680,334 |
| `events/` | 8 | 4,706,678 |
| `members/` | 202 | 39,304,092 |
| `music/` | 50 | 8,803,469 |
| `signature/` | 1 | 2,194 |
| `video/` | 6 | 216,108,163 |

这些对象包括旧成员签名、旧语音文件、成员照片/头像/语音中间副本、音乐封面中间副本、活动海报中间副本及 6 份旧 Freetalk MP4。对应规范对象全部保留。两份延期处理的 TS 不在删除范围。

## 删除前验证

已读取用户列出的全部 8 份审计及映射文件。两次独立全桶列举均为 13,432 个对象，全部 Key 与完整 Metadata 一致，未发现其他会话改动；列举没有 delimiter，按 start_after 逐页推进至空终止页，原始响应全部保存。

312 对候选均通过实际 R2 GET 获取完整二进制内容，分别计算 SHA-256、逐字节比较，并与所有可用已完成迁移记录的哈希交叉检查。全部一致；没有仅凭 ETag、大小或路径批准删除。MIME、所有 HTTP/custom Metadata、storage class 全部匹配。五个 Mina 中间文件也完成完整 GET 和 SHA-256；不把第一阶段日志缺项视作哈希证明。

当前 333 个 flattened canonical target 全部存在，312 个 old_key 无一与当前规范目标冲突。260 条历史目标记录已逐项核对为 COMPLETED 扁平映射取代的中间 Key，证据见 `historical-target-review.json`；历史映射没有重写。所有 hash evidence 均无冲突。

全仓库扫描覆盖 src/public/docs/scripts/tests、存在的配置文件及隐藏项目文件，排除迁移审计记录、依赖、构建产物、VCS 和凭证目录。只发现 `tests/r2-migrate.test.mjs` 两处内存模拟桶测试夹具，不发出真实 R2 请求，不属于活动资源依赖；保持原样。没有活动旧 Key 引用，也没有更新应用内容。另对旧前缀的动态使用线索复核，当前 URL helper/头像配置不依赖待删对象。

源代码和其他既有文件均与任务开始的 SHA-256 快照一致。66 个缺失照片引用未修改，未用于规避删除验证；它们仍属于独立媒体恢复工作。本轮没有活动引用切换，因此未触发相应测试/生产构建条件，也未重复构建。

## 版本、保留与锁定检查

实时 `GET bucket/lock` 返回 `rules: []`。生命周期仅有默认中止过期未完成分段上传的规则，没有完整对象删除/保留规则；删除前后配置完全相同。没有更改任何配置。

当前 [Cloudflare 官方 R2 S3 兼容表](https://developers.cloudflare.com/r2/api/s3/api/) 将 GetBucketVersioning 和 S3 Object Lock API 标为未实现；REST bucket API 也未暴露可读取的版本控制状态。本轮不声称存在可恢复版本或软删除能力，按永久删除处理，保留规范对象不等于提供独立备份。

## 删除执行

全部预检查和 `r2-cleanup-preflight-manifest.csv` 落盘后才开始 DELETE。每项删除前重新读取源/规范对象实时完整 Metadata，并与已通过实际内容验证的稳定快照比较；发现漂移将停止该批并重新盘点。本轮没有漂移、HTTP 错误、重试或失败。

每次 DELETE 都使用候选 CSV 中完整且经过保护集合检查的单个 old_key。验证 API success 及 result.key 后，再确认源对象不存在，完整 GET 规范对象，重新计算 SHA-256、核对大小与 Metadata。312 项最终均为 `DELETED_VERIFIED`。删除调用没有指向 canonical、archive、programs、保护对象或其他桶。

## 最终完整性结果

最终再次完整列举全部 13,120 个对象，新增 Key 为 0，减少的 Key 集合**恰好等于 312 个成功删除 old_key**；没有额外减少。全部保留对象的完整 Metadata 与初始逐项一致。

| 保护项 | 验收方法及结果 |
| --- | --- |
| 333 个 canonical | 全部存在；实际 GET SHA-256、大小不变；完整 Metadata 不变 |
| 39 个其他非 Archive 保留对象 | 全部存在；逐项实际 GET 的删除前后 SHA-256 一致；Metadata 不变 |
| `assets/` 未列入候选的 34 个对象 | 全部保留；包括指定四个 SVG；全部实际哈希不变 |
| `programs/` 2 个对象 | 全部保留，实际哈希与 Metadata 不变 |
| Freetalk TS 两份 | 两份均存在，实际哈希、大小和 Metadata 不变 |
| `box4.jpg` | 存在，实际哈希和 Metadata 不变 |
| Archive | 初始/最终均 12,748 个；逐 Key、大小、ETag、Last-Modified 和完整 Metadata 全量一致 |
| Archive 零字节媒体 | 283 个全部保留 |
| Archive 目录 marker | 1 个全部保留 |
| 活动源码旧 Key 引用 | 0 |
| 可以删除但仍残留的本轮候选 | 0 |
| Bucket 配置 | 删除前后相同 |

**验证边界：** Archive 未进行约 7.17 GB 媒体的全量下载/SHA-256；其完整性结论基于所有 12,748 个对象的全量对象身份与 Metadata（包括 ETag、大小和 Last-Modified）比较，以及本轮无任何 Archive 写入。`archive_inventory_sha256_*` 是完整清单的摘要，不能当作所有媒体内容的 SHA-256。所有保留非 Archive 对象（共 372 个）则均有删除前后的实际内容 SHA-256。

## 保留的其他资源和独立问题

本轮没有因核验不足而跳过的候选，`r2-cleanup-skipped-objects.csv` 仅有表头（0 条）。清单外对象全部保留。

保留下列 3 组非 Archive 内容重复资源，它们已有实际 SHA-256 相等证据，但用途/延期约束仍要求保留：

- `assets/home/logo.svg` / `assets/logo.svg`
- `assets/home/topics_frame (1).svg` / `assets/home/topics_frame.svg`
- `members/uta/free-talk.ts` / `video/freetalk/kawase_uta.ts`

Archive 另有 53 组非零 size+ETag 重复签名，全部保留；未依据签名认定可删除。283 个零字节媒体、目录 marker、未知用途 box4.jpg 均未清理。66 个缺失照片引用仍需单独恢复，不属于本轮删除失败或跳过项。

## 证据与恢复边界

- [预检查清单](r2-cleanup-preflight-manifest.csv)：312 项实际内容/历史哈希与映射门禁。
- [执行清单](r2-cleanup-execution-log.csv)：312 项成功删除和删除后核验。
- [跳过清单](r2-cleanup-skipped-objects.csv)：0 项。
- `migration/execution/full-bucket-cleanup/`：三轮完整 live 分页、原始预检查与执行 JSON、配置检查、仓库扫描、372 个保留对象实际 SHA-256 CSV、完整性验证 JSON。

没有重新设计或迁移目录，没有修改 Astro 内容、域名、缓存、Bucket 配置或其他 Bucket，没有部署、提交或推送。历史映射/复制日志保持原样；回滚文档仅追加本次已删除精确 Key 的完成状态。已删除旧路径不可用于恢复，应用必须继续使用规范路径；需要内容恢复时查找独立备份或核验过的权威原件。
