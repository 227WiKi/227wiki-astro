# R2 Resource Reorganization — Rollback Plan

所有源 Key 保持原位，回滚只涉及应用引用。永远不删除源或新目标，不变更 Archive、Legacy、其他桶或 Bucket 配置。

## 当前证据

final-object-key-mapping.csv 是唯一执行映射；COMPLETED 必须有一致的 source/target SHA-256 与 VERIFIED_MATCH Metadata。copy-journal.jsonl 和 batches/*.json 保存每次对象的完整源/目标 Metadata、时间、格式检查结果与内容哈希。source-before/ 保存应用改动前精确字节；reference-changes.csv 记录 291 处引用，reference-validation.json 记录文件哈希和 15 个动态头像绑定。

## 构建/部署失败时

1. 停止应用发布，不继续切换新的引用。不要删除任何 R2 对象。
2. 使用最终映射将本次相关应用引用恢复到 old_key；动态头像恢复本次变更前配置/选择 helper。可参考 source-before/，但先对比当前文件，不能直接覆盖后来或用户已有的改动。
3. 若迁移提交已经共享，创建仅撤销本次迁移应用改动的新提交；不 reset、不 force-push、不重写已有历史。审核有未提交内容时的冲突，保留无关工作。
4. 新 R2 对象继续留存供调查，原对象继续服务旧 URL；没有任何自动 delete 或反向 move。
5. 重新运行类型检查、测试、生产构建和代表页面检查，记录恢复原因与结果。

## 目标内容异常时

标记该对象 BLOCKED/待调查，不覆盖已有不同内容，不自动删除错误目标。保留 source_sha256、target_sha256 与 Metadata 证据；仅回退对应应用使用方。旧 Key 的对象不能被本工具写入。

## 重试与恢复

每批输出先保存 batches JSON，再更新 final Mapping 和 copy-journal.jsonl。生成连接器执行代码只选最终 Mapping 中 READY 的行，COMPLETED 不重复复制。若工具在写入后断开而最终状态未知，先只读查询目标，获取 SHA-256 与 Metadata；等价则 REUSE_VERIFIED，冲突则 BLOCKED，绝不直接覆写。Metadata 无法通过当前连接可靠保留的对象必须跳过，不使用默认值凑完成状态。执行脚本的 prepare 不覆盖既有映射，以防重新启动丢失状态。

## 发布边界

本次 dev 含两个既有、与本任务无关的领先提交，按用户 §9 在 push 前停止。没有自动部署或修改线上应用代码；R2 新资源已在生产主桶可读取，旧地址保持兼容。未来明确批准推送历史后，再按项目发布流程验证。
