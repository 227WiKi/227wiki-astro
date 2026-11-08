# R2 Copy Execution Summary

本次执行对象范围只有 `227wiki` 非 Archive；全局排除 `archive/**`。Legacy 与其他桶没有查询、写入或迁移；未创建 Bucket、未改域名/CDN、未增加 alias/Worker 服务。

| Metric | Actual result |
| --- | --- |
| Considered primary non-Archive objects | 379 |
| READY selected after source/reference/current-state checks | 256 |
| COMPLETED copies | 256 |
| READY remaining | 0 |
| KEEP_EXISTING | 18 |
| REVIEW_REQUIRED | 105 |
| BLOCKED | 0 |
| Failed operations | 0 |
| SHA-256 matches | 256 |
| Metadata matches | 256 |
| Source-preserved checks | 256 |
| Copied bytes | 51691303 |
| Runtime reference replacements | 291 |
| Dynamic avatar bindings | 15 |

256 次 GET→PUT 复制只写新 Key，分 B01–B26，先单对象试运行。每条在写入前实时读取源/目标 Metadata，读取源内容、计算 SHA-256、核实文件签名与后缀，再复制。目标内容回读 SHA-256、完整适用 HTTP/custom Metadata 与 storage class 均相符；完成后重查源 Metadata 未变。

当前连接只支持可靠传递 Content-Type；所有 256 个实际源实时 HTTP Metadata 均仅含 Content-Type，custom_metadata 为空，storage_class=Standard。因此无需丢失 Cache-Control/Disposition/Encoding/Language 或自定义字段来复制；若存在任何这类字段，执行器会阻止该对象。目标 Last Modified / version 属于新对象系统属性，不伪造为源 Last Modified；原值完整保留在日志源 Metadata 中。

没有遇到已有目标，不发生复用或覆盖。执行器测试覆盖已有相等目标复用、冲突不覆盖；全部实际目标在 fresh prefix check 和写入前精确查询中不存在。工具不提供 create-only 原子请求头，故写入前后状态检查不是与其他操作者并发写入的事务锁；本次没有观察到冲突或源漂移。

copy-log.csv 每次尝试都有记录；failed-objects.csv 只有表头，表示零失败而非未执行。batches/ 与 copy-journal.jsonl 保留完整 Metadata 与校验结果。primary-non-archive-mapping.csv 保留 READY 初始状态，final-object-key-mapping.csv 保存实际完成状态。原 Phase 1/1.1/1.2 清单、报告及草案未覆盖。

类型检查、89 项测试、476 页生产构建和代表页面浏览器检查通过。Git 仅提交本任务相关内容，push 按用户要求在发布两个既有无关提交前停止。旧 Key 仍在，所有未迁移对象原位保留。回滚见 rollback-plan.md。
