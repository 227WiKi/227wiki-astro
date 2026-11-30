# R2 Resource Reorganization — Rollback Plan (Post-cleanup)

截至 2026-11-08，资源迁移已完成，用户已批准删除所有已迁移的旧 Key 重复对象。canonical Key 是唯一保留的线上资源路径；本次清理不涉及 Archive、Legacy、其他桶或 Bucket 配置。

## 当前证据

`final-object-key-mapping.csv` 是迁移执行映射；`copy-journal.jsonl`、`batches/*.json` 和 SHA-256 记录保留历史源/目标 Metadata、内容哈希与复制验证结果。`source-before/` 保存应用变更前快照，仅供历史审计，不代表旧 R2 Key 仍存在。

## 构建/部署失败时

1. 停止应用发布，不继续切换新的引用。
2. 若需要回滚应用代码，禁止把引用恢复到 `old_key`、`source_key` 或 `previous_key`。必须将回滚代码中的资源引用保留或改写为最终 canonical target key；动态头像配置也必须保持 canonical 路径。
3. 若迁移提交已经共享，创建仅撤销本次应用代码变更的新提交；不 reset、不 force-push、不重写已有历史。审核未提交内容冲突并保留无关工作。
4. canonical R2 对象继续提供服务。所有旧源对象与中间对象已删除，旧 URL 不再兼容；不得依赖旧 URL 或 source-before 快照恢复线上资源。
5. 重新运行类型检查、测试、构建和代表页面检查，记录恢复原因与结果。

## 目标内容异常时

标记对象 BLOCKED/待调查，不覆盖已有不同内容。先核实 canonical object 的 SHA-256 与 Metadata；如需恢复内容，只能使用独立备份或重新验证过的权威原件，不能引用已删除的旧 Key。仅回退对应应用使用方，并保持可用的 canonical URL。

## 重试与恢复

历史 mapping 中的 `source_key` / `previous_key` 只用于审计，不再是可执行的恢复目标。任何资源恢复都必须先只读检查 canonical key；内容与 Metadata 匹配则复用，冲突则 BLOCKED，绝不直接覆盖。不得以默认 Metadata 凑完成状态。

## 发布边界

本次 dev 含两个与任务无关的领先提交；没有自动部署或修改线上应用代码。R2 资源迁移已完成，旧 Key 清理不会部署 Astro。未来发布仍按项目发布流程单独验证。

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
