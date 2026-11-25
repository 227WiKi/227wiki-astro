# R2 Reorganization Rollback Plan — Post-cleanup

状态：迁移完成；2026-11-08 已批准并执行旧 Key 重复对象清理。canonical targets 是唯一保留的线上资源路径。

1. `flattened-object-key-mapping.csv` 仍是历史映射记录。`source_key` 与 `previous_key` 仅供追溯，不再代表可读取的 R2 对象。
2. 不得将应用引用回滚到 `previous_key` 或 `source_key`。如需回滚 Astro 代码，必须保留或改写为 `target_key` canonical 路径，再执行构建与页面验证。
3. 原始源对象和中间对象已删除；不得依赖 `source-before/` 中的旧路径恢复线上资源。该快照只用于审计历史内容与差异。
4. canonical target objects 保留。不得在应用回滚过程中删除或覆盖任何 R2 对象。
5. 不触碰 `archive/**`、`227wiki-res`、Legacy 或任何其他 Bucket。
6. 若 canonical 对象异常，先标记 BLOCKED 并查找独立备份；不得尝试引用已删除的旧 Key。
7. 回滚代码后重新运行 Astro checks，并验证 canonical 资源 URL。

本次旧 Key 清理是单向边界：旧 URL 不再提供兼容性保证。历史 mapping、copy logs 与 SHA-256 证据继续保留。

## photos/ 前缀核查补充（2026-11-08）

仅针对 `227wiki/photos/`：2026-11-08T07:48:07.541Z 的最终 live 列举结果为 0 对象（含 photos/ marker 为 0），初始也是 0。本轮没有复制、迁移或删除对象，不存在可依赖的 photos/ 恢复源；不得在回滚时生成指向该空前缀的地址。它与单数 `photo/`、成员 `official-photos/` 不同，不能扩大清理/恢复范围。原 source/previous Key 仍只作历史证据；恢复应用时继续使用已验证 canonical。完整证据见 `migration/reports/r2-photos-prefix-cleanup-report.md` 和 `migration/execution/photos-prefix-cleanup/live-evidence.json`。

## 单数 photo/ 实际状态更正（2026-11-08）

截图确认待清理前缀为 `227wiki/photo/`。截至 `2026-11-08T07:59:08.399Z`，该前缀仍有 275 个对象（含 marker 0）；均有经过实际字节、SHA-256 和 Metadata 验证的 canonical 替代对象。本轮删除请求被自动审批阻止，实际删除 0；旧文档“所有旧源对象已删除”的笼统表述不能作为 photo/ 已清空的证据。详见 `migration/reports/r2-photo-prefix-cleanup-report.md`、逐项 CSV 和 `migration/execution/photo-prefix-cleanup/`。

恢复应用仍应使用已验证的 canonical Key，不应新增对旧 photo/ Key 的依赖。275 个旧对象目前保留待明确删除授权；未来经批准删除后必须另记录删除响应和删除后验证，不能复用本次只读结果冒充清理完成。历史 mapping、日志与 source-before 快照继续只用于追溯，禁止覆盖不同内容的 canonical 对象。

## 单数 photo/ 清理已完成（用户明确批准后，2026-11-08）

本节更新上一节“待明确授权”的历史状态。用户随后回复“批准”，本轮已逐个删除 CSV 中 275 个 `227wiki/photo/` 旧 Key（275 项 DELETED_VERIFIED，新增迁移 0、保留 0、未解决 0）。`2026-11-08T08:13:22.149Z` 的完整 live 列举及重复检查均为 0，截图 `photo/chiharu/` 亦为 0。每项删除前重新验证实际内容，删除后确认规范 SHA-256、大小和完整 Metadata 不变。删除响应和限流后恢复证据见 `migration/execution/photo-prefix-cleanup/`，最终清单见 `migration/reports/r2-photo-prefix-cleanup-mapping.csv`。

不得依赖已删除的 photo/ 旧 Key 回滚；source/previous Key 和 source-before 仅作历史证据。恢复 Astro 代码必须保留 canonical 引用；恢复内容只能从独立备份或经验证的权威原件取得，禁止删除或覆盖不同内容的 canonical 对象。

## 全桶限定清单清理完成（2026-11-08）

用户明确授权后，仅删除 `r2-full-bucket-cleanup-candidates.csv` 中 312 个旧/中间 Key，释放 279,896,073 bytes。初始实时 13,432 个对象，最终 `2026-11-08T08:51:36.710Z` 完整盘点 13,120 个；已不存在/跳过/失败均为 0。312 项均通过实际 GET、源/规范/历史 SHA-256、Metadata 和无活动引用验证，逐 Key 删除后复核规范内容。333 个 canonical 与其余 39 个非 Archive 保留对象实际哈希不变；Archive 12,748 个对象全量 Key/Metadata 不变。

所有本轮 old_key 均已不存在，历史 final mapping 中被扁平映射取代的中间目标也不可作为恢复源。不得恢复引用到这些已删除 Key；规范路径继续保留。没有可承诺的版本回滚能力，内容恢复必须依赖独立备份或核验过的权威原件。未处理 66 个缺失照片引用、两份 Freetalk TS 或其他保护资源。完整执行证据见 `migration/reports/r2-cleanup-execution-report.md`、`r2-cleanup-execution-log.csv` 和 `migration/execution/full-bucket-cleanup/`。
