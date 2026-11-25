# 两个 Wiki 仓库的 R2 路径同步结果

已扫描两个仓库的活动内容、模板、脚本、样式、配置和当前使用说明，并应用所有可由现有迁移证据、当前内容语义或本地媒体哈希确认的 R2 路径替换。所有新增 R2 地址均在实时对象清单中存在。**已确认映射的活动旧路径剩余 0；缺失媒体未通过伪造新路径掩盖。**

本次 R2 只读核验时间：`2026-11-08T09:04:31.451Z`；记录完成时间：`2026-11-08T09:19:30.647932+00:00`。实时检查 members/music/events/assets/programs/video/audio/photo/signature/css 前缀和 box4.jpg，共 372 个非 Archive 对象。确认 res.227wiki.eu.org 已启用、SSL/所有权 active；与上轮实际内容哈希验证后的 Metadata 一致。Archive 未重新盘点、改名或写入；其存量路径不受本轮替换影响。

## 实际修改

| 仓库 | 修改的既有文件 | 引用替换 | 扫描的活动文本文件 |
| --- | ---: | ---: | ---: |
| 227WiKi | 145 | 570 | 362 |
| 227wiki-astro | 2 | 6 | 627 |

旧站覆盖成员公式照、签名、语音与 Freetalk MP4、单曲/专辑封面及卡片、Live 海报、計算中 Logo/正式海报。Python member 宏、客户端 avatar-map.js 和 README 的头像规则统一为 `members/{slug}/profile/avatars/{set}.jpg`。28 名成员的服务端与客户端生成 URL 一致且全部存在；显式头像 override 继续生效。

Astro 修改仅限 `src/content/members/mina.md` 五张照片和 `src/content/members/ruri.md` 一张照片；Ruri 的 .webp 错误已改为实际存在的 .jpg。当前头像配置与其他已规范资源引用本来正确，核查后复用。

Ruri/Reina 的旧站旧格式名称通过相同成员、相同公式照标签与当前 Astro 内容逐项关联；另有 37 个本地媒体文件的 SHA-256 与先前实际读取的当前 R2 对象一致。計算中当前正式海报替换旧失效海报地址，并移除旧图床专用 !compress / !preview 后缀。

原 R2 `css/gis.css` 不存在，而旧站已有 `docs/_static/css/gis.css`。两个评论模板的 data-theme 改为该站点实际输出路径 `https://227wiki.eu.org/_static/css/gis.css`；没有上传或虚构 R2 对象。

字节快照确认只修改清单中的既有文件；两个仓库原有未提交内容均保留。CRLF/LF 格式保持原样。历史迁移 mapping、执行日志、OUTDATED_LINKS_REPORT、审计文档中的历史旧 Key 和离线测试夹具保留；不将历史事实批量改写成当前规范路径。没有新增页面迁移说明。

## 验证

- Astro：89 项测试通过；astro check 为 0 errors / 0 warnings / 4 hints；生产构建成功，476 个 HTML 页面。
- MkDocs：标准构建尝试被原有 git-committers 插件访问 api.github.com 的 DNS 错误阻断。保持 mkdocs.yml 不变，仅在临时配置中排除该联网贡献者信息插件后，完整离线构建通过，生成 313 个 HTML 页面。该结果不宣称联网插件或生产发布已验证。
- 生成的两站 HTML 再次扫描：已知映射旧 URL 为 0；新 Mina/Ruri 图片地址、計算中海报实际输出及本地评论 CSS 输出均通过检查。
- Python/JavaScript 两端的 28 个头像地址逐项通过实时清单验证，explicit override 行为保持。
- 本轮 R2 写入、删除、复制、配置改动均为 0；没有部署、提交或推送。

## 尚无可靠 R2 目标的引用

此前 Astro 的 66 个缺失照片 Key 中已修正 6 个，其余 **60 个**在当前主桶无可确认对应资源，保留原值待恢复媒体。旧站另有 10 个这样的 R2 引用（9 个 Urara 与 Astro 重叠，另 1 个 LunaJujo.webp）。两个仓库合计 **61 个不同的缺失 R2 Key**，并不表示可以从其他照片中任取替换。

另外，旧图床的游戏图片、未迁移媒体、包装图等外部 URL 没有已确认的当前 R2 映射，保持原地址。本轮没有声称这些外部资源在所有 Bucket 都缺失，也没有将它们错误切换到主桶。仍可用的本地资产在无法确认 R2 对应时继续使用本地路径。未开展独立媒体上传/恢复或延期的 TS 播放器整合。

以下统计是引用出现次数，重复页面引用分别计数：

| 仓库 | 状态 | 引用次数 |
| --- | --- | ---: |
| 227wiki | EXTERNAL_MEDIA_NO_VERIFIED_R2_MAPPING | 243 |
| 227wiki | R2_KEY_NOT_FOUND_NO_VERIFIED_TARGET | 10 |
| 227wiki-astro | EXTERNAL_MEDIA_NO_VERIFIED_R2_MAPPING | 8 |
| 227wiki-astro | R2_KEY_NOT_FOUND_NO_VERIFIED_TARGET | 60 |

因此，本轮完成的是**全部可验证的现有 R2 路径同步**，并非所有媒体均已恢复。剩余每条引用的位置、原地址和原因见 [unresolved-references.csv](r2-resource-path-sync/unresolved-references.csv)。

## 文件

- [逐项修改清单](r2-resource-path-sync/changed-references.csv)：路径变更、仓库、文件、次数与依据。
- [完整验证记录](r2-resource-path-sync/validation.json)：测试、构建、扫描结果与限制。
- `r2-resource-path-sync/source-before/`：本轮改动前的精确文件快照，仅供审计；恢复代码时仍需保持资源地址有效。
- `r2-resource-path-sync/live-r2-paths.json`、`resolved-path-mapping.json`、`local-hash-evidence.json`：实时对象、映射和本地哈希证据。
- `r2-resource-path-sync/` 中保存标准/离线构建日志、测试日志、生成输出扫描、两端头像检查和基线文件摘要。
