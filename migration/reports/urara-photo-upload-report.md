# Urara 公式照上传与三个仓库资源同步报告

Urara 本地 9 张图片已实际上传至 `227wiki` 并逐张 GET 验证，三个仓库的相关资源依赖已检查/更新。**本地构建通过；suzuhana.moe 线上仍是旧部署，未执行发布。**

## 执行统计

| 项目 | 结果 |
| --- | ---: |
| 原始图片 / 规范副本 / 成功上传 | 9 / 9 / 9 |
| 已存在一致跳过 / 冲突 / 失败 | 0 / 0 / 0 |
| 新增存储 | 748,874 bytes（731.32 KiB） |
| 全桶初始 / 最终对象数 | 13,146 / 13,155 |
| 覆盖 / 删除 | 0 / 0 |
| Astro / 旧站单曲照路径替换 | 各 8 |
| Astro / 旧站新增一专公式照 | 各 1 |
| suzuhana.moe 本轮额外统一签名引用 | 3 |
| suzuhana.moe 上轮已修复但未提交的引用 | 9，保留 |

最终完整盘点时间：`2026-11-09T04:38:05.204Z`，本报告记录时间：`2026-11-09T04:39:46.569819+00:00`。

## 图片规范化与上传

原始目录 `/Users/astral/Desktop/Projects/Res/Urara/` 包含一专及一至八单共9张。逐张预览与服装/背景、既有时期内容交叉核对，未只凭文件名推断。实际全部为 WebP，9个SHA-256互不相同。保持原格式，不为旧内容中错误的.jpg后缀重编码；所有规范副本与原件逐字节相同，分辨率和ICC/EXIF等完整元数据随文件保留。原件未覆盖或删除。

副本：`Res/normalized/urara/official-photos/`。目标严格使用扁平的 `members/urara/official-photos/`，未创建 singles/albums/sets 子目录。

| 原件 | 目标 Key | 尺寸 | bytes | 验证 |
| --- | --- | --- | ---: | --- |
| `1st-album.webp` | `members/urara/official-photos/1st-album.webp` | 750×1080 | 51458 | VERIFIED |
| `1st.webp` | `members/urara/official-photos/1st-single.webp` | 640×640 | 30920 | VERIFIED |
| `2nd.webp` | `members/urara/official-photos/2nd-single.webp` | 800×1200 | 107912 | VERIFIED |
| `3rd.webp` | `members/urara/official-photos/3rd-single.webp` | 880×1267 | 70346 | VERIFIED |
| `4th.webp` | `members/urara/official-photos/4th-single.webp` | 750×1080 | 59166 | VERIFIED |
| `5th.webp` | `members/urara/official-photos/5th-single.webp` | 750×1080 | 148650 | VERIFIED |
| `6th.webp` | `members/urara/official-photos/6th-single.webp` | 1000×1500 | 102150 | VERIFIED |
| `7th.webp` | `members/urara/official-photos/7th-single.webp` | 750×1080 | 112810 | VERIFIED |
| `8th.webp` | `members/urara/official-photos/8th-single.webp` | 750×1080 | 65462 | VERIFIED |

上传前重新完整列举全桶，9个目标都不存在。每个PUT前再次精确检查目标；成功后实际GET完整二进制并计算SHA-256，核对Key、大小和image/webp。9项全部通过。使用邻近资源的Content-Type-only、空custom Metadata、Standard约定，不设置新缓存策略，不改Bucket配置或其他桶。

最终完整盘点的新增Key集合恰好等于9个目标；旧对象Key和所有Metadata逐项不变，减少Key为0。目录复查为9个精确文件，无额外名称或层级。原图SHA-256与规范副本/远端SHA-256一致。完整CSV见[urara-photo-upload-mapping.csv](urara-photo-upload-mapping.csv)，逐项API响应和读取验证在 `migration/execution/urara-photo-upload/upload-*.json`。

## 仓库同步

- `227wiki-astro/src/content/members/urara.md`：8张单曲照由旧.jpg路径切换为真实WebP规范路径，新增一专项。
- `227WiKi/docs/member/urara.md`：同样切换8张并新增一专。**未将一专当作“日永廲时期”肖像**，缺失的 `photo/urara/urara.jpg` 继续保留为待恢复项。
- `suzuhana.moe` 当前仅收录Kanae/Moe/Oto，没有Urara内容或图片依赖；没有擅自新增成员。保留上轮9处规范资源修复，另外将Moe/Kanae两份profile签名及README示例共3处本地signature路径统一为R2 canonical。两份签名实际GET所得SHA-256与本地SVG完全一致，本地文件保留。

所有先前用户未提交改动保留。当前执行日志以外的既有文件变更范围经过基线摘要核验；Next生成的next-env.d.ts已恢复到任务前精确内容。没有修改无关UI或成员资料。

原unresolved表已先保存快照，再精确解决两个Wiki的16条单曲照记录，解决行另存。现有路径映射补充8条old→canonical；历史全桶审计仅追加恢复说明。原66条Astro缺失照片先前解决32条、本轮解决8条，尚有26条；Urara所缺的是后毕业时期肖像，与此次9张完全不同。

## suzuhana.moe 旧路径问题的证据

已只读请求线上 `/`、`/moe`、`/kanae`、`/oto` 的实际HTML，确认都仍输出旧头像路径，成员页还输出旧公式照和Oto旧签名地址，未发现canonical成员地址。首页公开构建号为 `571b417`，与本地HEAD相同，而资源修复仍是未提交工作区修改。**这说明修复尚未进入线上构建，不能把本地更新或重新构建称为线上已修复。** 具体HTML中提取的旧URL保存在 `production-readonly-observation.json`。

本地扫描覆盖90份活动源码/数据文本，共 2,756 个不同R2 Key，包括大型JSON里的存档图片。已无photo/audio/video/signature旧资源地址。33个实际Archive媒体Key在最新全桶清单中不存在，也未找到同名现存资源；它们是独立媒体恢复问题，不将任意同目录文件当作替代。另4个README/生成器中的目录示例不当成缺失图片。逐项见[suzuhana-missing-archive-media.csv](suzuhana-missing-archive-media.csv)。

Archive数据与路径本轮未改写，也未删除Archive对象。所有现存非Archive资料资源均能对应现有规范Key；剩余33个存档媒体不虚报已恢复。

## 构建验证与发布状态

- Astro：Schema/TypeScript检查0 errors、0 warnings，4 hints；生产构建成功，476页。生成Urara页面包含全部9个新Key。
- 旧站：临时内存配置仅排除git-committers联网贡献者插件后离线构建成功；仓库mkdocs.yml不变，生成Urara页面包含全部9张。未声称标准联网插件已验证。
- suzuhana.moe：TypeScript检查及Next.js生产构建成功，生成首页实际含3个规范头像URL且无旧头像URL。不是线上发布。

本轮没有提交、推送或部署任何站点，没有修改域名、缓存、Bucket策略或其他Bucket。要使suzuhana.moe线上生效，仍需把已完成的资源修复提交并通过现有生产发布流程部署；本地构建通过不能代替该步骤。

上传日志、三仓库变更清单、缺失引用原快照、完整盘点、联系表和构建日志均保存在 `migration/execution/urara-photo-upload/`。未处理范围内图片为0；唯一未恢复的Urara肖像没有提供原件，故未猜测或替换。
