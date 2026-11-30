# 227wiki/photo/ 清理核验报告：等待明确删除授权

截图所示为单数 `photo/chiharu/`。先前 `r2-photos-prefix-cleanup-report.md` 检查的是复数 `photos/`，其 0 对象结论不能用于证明 `photo/` 已清空。本报告单独记录纠正后的实际核验；目前 **photo/ 仍有 275 个对象，尚未清空**。

## 实际结果

| 项目 | 数量 |
| --- | ---: |
| 初始 live 对象 | 275 |
| 已存在且通过核验的规范替代对象 | 275 |
| A 类已迁移重复对象 | 275 |
| 本轮新增迁移 / 上传 | 0 |
| 已删除 | 0 |
| 保留待明确授权 | 275 |
| 资源映射或内容核验不明确 | 0 |
| 最终 live 剩余对象 | 275 |
| 空目录 marker / 零字节对象 | 0 |
| 这 275 个旧 Key 的当前源码引用 | 0 |

最后一次 live 读取时间：`2026-11-08T07:59:08.399Z`。初始与最终全部 Key、大小、ETag、Last-Modified、HTTP/custom Metadata 和 storage class 完全相同。列举未使用 delimiter，包含嵌套对象；游标分页后额外使用最大 Key 的 `start_after` 查询，终止页为 0。

## 核验方法与证据

每项均关联 `flattened-object-key-mapping.csv` 的 COMPLETED 记录。对源和规范对象实际下载，逐字节比较，并分别计算 SHA-256；275 对均相同，且与历史 SHA-256、预期大小一致。HTTP Metadata（含 Content-Type）、custom Metadata、storage class 均匹配。每个对象在下载前后再次检查其自身 ETag、Last-Modified 与 Metadata，无漂移。源和目标不同的上传时间不被当成内容差异。

分类分布：Members 216，Music 50，Events 9。规范对象均位于 `members/`、`music/` 或 `events/`，不需要新增迁移或覆盖。当前源码已使用规范路径，所以本轮未修改 Astro 内容。

逐项清单：`r2-photo-prefix-cleanup-mapping.csv`；原始 live 列举、275 项验证（`verify-01.json` 至 `verify-19.json`）、删除前源码扫描、最终只读列举及扫描均保存在 `migration/execution/photo-prefix-cleanup/`。

源码核验覆盖 625 个可读取的 src/public/config 文件，对本次 275 个旧 Key 的引用为 0。另发现 66 条 `photo/` 字面引用（66 个不同 Key）不属于本次实际对象清单，详情见 `final-source-audit.json`。这些既有引用未因本轮变化，也未被据此宣称在两个桶均缺失；本轮不扩展为缺失引用修复。

## 截图中的 Chiharu 对象

以下 9 项均已验证内容和 Metadata 相同，但旧 Key 仍保留：

| 旧 Key | 已存在的规范 Key |
| --- | --- |
| `photo/chiharu/1st.jpg` | `members/chiharu/official-photos/1st-single.jpg` |
| `photo/chiharu/2nd.jpg` | `members/chiharu/official-photos/2nd-single.jpg` |
| `photo/chiharu/3rd.jpg` | `members/chiharu/official-photos/3rd-single.jpg` |
| `photo/chiharu/4th.webp` | `members/chiharu/official-photos/4th-single.webp` |
| `photo/chiharu/5th.webp` | `members/chiharu/official-photos/5th-single.webp` |
| `photo/chiharu/6th.webp` | `members/chiharu/official-photos/6th-single.webp` |
| `photo/chiharu/7th.webp` | `members/chiharu/official-photos/7th-single.webp` |
| `photo/chiharu/ChiharuWhiteDress.webp` | `members/chiharu/official-photos/debut.webp` |
| `photo/chiharu/chiharu.jpg` | `members/chiharu/official-photos/chiharu-era.jpg` |

## 为什么尚未删除

工具自动审批拒绝了第一批 15 个精确 Key 的永久删除请求，理由为：当前可信用户消息仅指出路径仍存在，尚未明确授权删除单数 `photo/` 下的这些对象。该请求未执行；没有删除 API 成功响应，也没有后续删除请求。`approval-block.json` 记录该阻止。

待确认动作：仅删除本报告 CSV 中 275 个 VERIFIED_ELIGIBLE 的 `227wiki/photo/` 旧 Key。用户明确批准后，应再次核验元数据及实际内容，再逐 Key 删除、保留响应，并重新下载规范对象验证 SHA-256 和 Metadata，最后重新完整列举前缀。不能把本次只读核验写成删除后验证。

未触及 Archive、227wiki-res、其他桶、Freetalk TS/播放、任何 Bucket 设置；没有部署、提交或推送。仅新增审计报告、证据及回滚补充。由于没有应用代码改动，本轮未重复构建；实际资源验证和源码扫描已完成。
