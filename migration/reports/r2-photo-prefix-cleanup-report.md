# 227wiki/photo/ 旧对象清理完成

截图所示为单数 `photo/chiharu/`。此前复数 `photos/` 为空的结论不能证明单数前缀已清空。本轮按用户随后明确回复“批准”的范围，逐个删除清单中 275 个已验证的旧对象，保留全部规范对象。

**最终 live 验证：`photo/` 剩余 0 对象，`photo/chiharu/` 剩余 0 对象。** 时间：`2026-11-08T08:13:22.149Z`。

## 执行统计

| 项目 | 数量 |
| --- | ---: |
| 初始 live 对象 | 275 |
| A 类已迁移重复对象 | 275 |
| 本轮新增迁移 / 上传 | 0 |
| 已逐 Key 删除并完成删除后核验 | 275 |
| 保留对象 | 0 |
| 未解决资源或操作 | 0 |
| 最终前缀剩余对象 | 0 |
| 剩余空目录 marker | 0 |
| 删除 Key 的当前源码引用 | 0 |

删除前总大小 50,728,443 字节；Members 216，Music 50，Events 9。规范目标原已存在，均在 `members/`、`music/` 或 `events/` 下，本轮没有复制、覆盖或新增对象。

## 核验与删除结果

275 项均关联 `flattened-object-key-mapping.csv` 的 COMPLETED 记录。初步核验实际下载源和规范对象，逐字节比较，分别计算 SHA-256，并核对历史哈希和大小；全部匹配。完整 HTTP Metadata（含 Content-Type）、custom Metadata 和 storage class 均一致。

本轮获批准后，每项删除前再次实际下载两个对象、逐字节比较并重新计算 SHA-256；读取前后再次核对每个对象自己的完整 Metadata、ETag 和 Last-Modified，确保无漂移。随后只请求删除该精确旧 Key，检查 API success 与 result.key。每项删除后确认源 Key 不再存在，重新下载规范对象并验证 SHA-256、大小及 Metadata 未变。275 项最终均为 `DELETED_VERIFIED`，保留完整删除 API 响应。

最后不使用 delimiter 完整列举 `photo/`，返回 0；再次独立列举仍为 0；另单独列举截图中的 `photo/chiharu/`，同样为 0。前缀自身 marker、嵌套目录 marker 如存在也会包括在完整前缀列举中，因此最终 marker 为 0。

删除前及删除后扫描 src/public/config 的 625 个可读取文件，对全部 275 个已删除旧 Key 的引用均为 0。未修改 Astro 源码，不重复构建。先前单独记录的 66 个其他 photo/ 引用不在本次实际对象清单中，本轮未修改或扩展调查，也不据此宣称它们在两个桶均缺失。

## 截图中的 Chiharu 对象

| 已删除旧 Key | 保留规范 Key | 结果 |
| --- | --- | --- |
| `photo/chiharu/1st.jpg` | `members/chiharu/official-photos/1st-single.jpg` | DELETED_VERIFIED |
| `photo/chiharu/2nd.jpg` | `members/chiharu/official-photos/2nd-single.jpg` | DELETED_VERIFIED |
| `photo/chiharu/3rd.jpg` | `members/chiharu/official-photos/3rd-single.jpg` | DELETED_VERIFIED |
| `photo/chiharu/4th.webp` | `members/chiharu/official-photos/4th-single.webp` | DELETED_VERIFIED |
| `photo/chiharu/5th.webp` | `members/chiharu/official-photos/5th-single.webp` | DELETED_VERIFIED |
| `photo/chiharu/6th.webp` | `members/chiharu/official-photos/6th-single.webp` | DELETED_VERIFIED |
| `photo/chiharu/7th.webp` | `members/chiharu/official-photos/7th-single.webp` | DELETED_VERIFIED |
| `photo/chiharu/ChiharuWhiteDress.webp` | `members/chiharu/official-photos/debut.webp` | DELETED_VERIFIED |
| `photo/chiharu/chiharu.jpg` | `members/chiharu/official-photos/chiharu-era.jpg` | DELETED_VERIFIED |

## 授权与限流记录

首次删除请求因授权范围未明确而被自动审批拒绝，当时执行删除 0。用户随后明确回复“批准”，授权删除本 CSV 的 275 个单数 photo/ 旧对象；记录见 `explicit-user-approval.json`。原始阻止记录保留为历史，当前阻止已解决。

第 15 批有 3 项在删除前的 GET 核验阶段遇到 HTTP 429，未发出这 3 项的 DELETE。批次落盘后暂停、等待并改用小批次串行处理；只恢复未完成的对象。三项均重新完整核验并成功删除，没有重删已成功对象，也没有不明删除响应。最终 275 个不同 Key 各有一个成功删除记录，未解决操作 0。

## 审计文件与恢复边界

- `r2-photo-prefix-cleanup-mapping.csv`：275 项原始 Metadata、规范映射、源/目标/删除后 SHA-256、精确删除响应和证据路径。
- `migration/execution/photo-prefix-cleanup/initial-inventory.json`、`verify-01.json` 至 `verify-19.json`：初始真实对象清单与内容验证。
- `delete-01.json` 至 `delete-15.json`、`resume-delete-01.json` 至 `resume-delete-11.json`：执行与恢复记录。
- `post-delete-inventory.json`、`post-delete-source-audit.json`、`report-validation.json`：最终验收结果。
- `pre-approval-*`：先前待授权报告的历史快照，不能作为当前状态。

回滚文档已追加完成状态。已删除旧 Key 不可作为恢复源；应用继续使用规范路径，内容恢复须使用独立备份或核验过的权威原件。历史映射和日志保留。

仅清理批准的 `227wiki/photo/` 精确旧 Key。未触及 Archive、227wiki-res、其他桶、Freetalk TS/播放或 Bucket 设置；没有部署、提交或推送。现有无关工作区内容保持不变。
