# R2 Legacy Key Deletion — Final Audit & Execution Report

审计与执行日期：2026-11-08  
Bucket：`227wiki`  
范围：Keisanchu 与 Uta 的 6 个已迁移旧 Key。Freetalk TS 排除。  
执行依据：用户明确批准清理全部已迁移重复对象；线上旧 URL 的兼容性风险由用户接受，后续线上内容更新另行处理。

## 1. 最终结果

**6 / 6 deleted and verified**

**六个旧 Key 均已成功删除；三个 canonical 对象全部保留并通过删除后复核。**

| 资源 | 删除旧 Key | 保留 canonical Key |
| --- | --- | --- |
| Keisanchu Logo | `photo/tv/keisanchu/keisanchu.svg`、`photo/tv/keisanchu/logo.svg` | `programs/keisanchu/logo.svg` |
| Keisanchu Poster | `photo/tv/keisanchu/poster.jpg` | `programs/keisanchu/poster.jpg` |
| Uta 9th Single v2 | `photo/uta/9th-2.jpg`、`members/uta/official-photos/other/photo-9.jpg`、`members/uta/official-photos/photo-9.jpg` | `members/uta/official-photos/9th-single-v2.jpg` |

本轮使用 Cloudflare R2 对象 API 对每一个完整 Key 单独执行 DELETE，没有使用目录前缀批量删除。

## 2. 删除前完整性检查

删除前先逐个核对 6 个旧对象与 3 个 canonical 对象：

- 每个旧 Key 与对应 canonical Key 均存在且 exact match count = 1。
- 对象内容通过 GET 实际读取并计算 SHA-256。
- 六个旧对象均与 canonical 对象字节完全一致，大小与 SHA-256 均匹配。
- 每组 ETag 也一致。

| 内容组 | 大小 | SHA-256 |
| --- | ---: | --- |
| Keisanchu Logo（三个 Key） | 9,178 B | `82abb33bc870a9996789cacea49eae0c7a1e8341d60f56fd66cd8b4878b47330` |
| Keisanchu Poster（两个 Key） | 454,085 B | `011bba7f27745e5aaf5615825fefccc08e33cbbc017ab78c43275d91a81be5f2` |
| Uta 9th Single v2（四个 Key） | 716,154 B | `c7476fc9e7fba82e81dd305d70e0f39044e32aeaa75563af6a870fc6afc44ca6` |

## 3. 删除执行与删除后验证

六次 DELETE API 调用全部返回成功，返回的 deleted key 与请求 Key 完全一致。

删除后再次对每个旧 Key 做 exact-prefix List Objects，并重新读取 canonical 对象：

- 六个旧 Key：exact match count 全部为 **0**。
- 三个 canonical Key：exact match count 全部为 **1**。
- canonical 对象重新 GET 后大小与预期一致，SHA-256 与删除前完全一致。

因此，本次不是仅依据 DELETE API 的成功响应判断完成，而是额外完成了对象不存在性和 canonical 内容保留验证。

逐 Key 的 ETag、SHA-256、DELETE 返回值及删除后核验结果见配套 CSV。

## 4. 代码与回滚文档

- 当前 `src/` 全量检索六个旧 Key：**0 处引用**。
- `docs/tv-data-model.md` 已更新为 Keisanchu 的 canonical Logo/Poster Key 和实际内容哈希。
- `migration/reorganization/rollback-plan.md` 已更新：历史 `source_key` / `previous_key` 不再是可恢复对象，回滚代码时必须继续使用 canonical Key。
- `migration/execution/rollback-plan.md` 已同步更新，明确旧源和中间对象已删除，不能再将应用引用回滚到旧 Key。
- 历史 mapping、copy logs、source-before 快照保留为迁移审计证据；其中的旧 Key 仅是历史记录，不代表 R2 对象仍存在。

## 5. 请求历史与兼容性说明

此前没有获得可用的 R2 Data Access Logs 访问事件，故无法用请求日志证明旧 Key 无外部访问。本次删除是基于迁移完成、逐对象字节一致性验证以及用户对旧 URL 兼容性风险的明确接受，而不是基于“日志证明无人访问”。

旧 URL 现在不再提供兼容性保证；任何仍引用这些 URL 的外部页面，在更新前可能出现资源加载失败。canonical URL 不受影响。

## 6. 本轮边界

- 已删除：6 个旧 Key。
- 保留：3 个 canonical Key。
- Freetalk TS：未检查、未修改、未删除。
- Astro：未部署。
- Archive、`227wiki-res`、Legacy 与其他 Bucket：未触碰。
- Bucket CORS、缓存、域名、Lifecycle、Data Access Logs 配置：均未修改。
