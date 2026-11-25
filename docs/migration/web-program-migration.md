# Web 节目迁移与验收

2026-11-17，`227wiki-astro` 的 `dev` 分支。

旧 Wiki 的 `bangumi/index.md` 和 `personal-bangumi/index.md` 都为空。节目目录和资料来自 `../227WiKi/docs/personal-bangumi/KawaseUta/`，两张封面来自旧 Wiki 的 `docs/assets/`。

| 旧资料 | 录入 | 外部媒体链接 | 注释链接 |
| --- | --- | ---: | ---: |
| sitakke-utakke.md | 诗家 12 回、改版后 32 回、无编号特别篇 1 条 | 45 | 19 |
| utakata-radio.md | 53 回 | 53 | 3 |
| uta-matsuri.md | 2022 至 2026 年的 5 个档案 | 9 | 0 |

`node --experimental-strip-types scripts/migrate-web.mjs` 从相邻旧仓库读取 Markdown 表格和生日档案，输出实际计数。显式加 `--write` 会重新生成 `src/content/web/` 的三个 JSON 数据文件。离线测试用原文快照比对全部有效编号、日期、精确媒体 URL、生日档案与注释排除。注释链接保留在旧 Wiki 和测试快照。

节目在 `webPrograms` 建立成员引用，并可内嵌时期列表。连续分期在 `webEpisodes` 引用节目与时期，两个时期各自可有第 1 回，重复编号只在同一时期内拒绝。生日资料在 `webArchives` 使用实际年份，2024 年条目额外链接至改版首回的固定锚点。节目时期起点来自对应记录，旧表的末条回数用于索引的收录年份，不作为正式停播日。节目名称、译名、原文播出状态、平台和有记载的播出时间来自节目资料框。

相川奈央、宫濑玲奈、西条和、凉花萌、麻丘真央、天城莎莉、望月りの、椎名樱月和月城咲舞使用现有 Member ID。麻仓桃、鹫崎健、HANNA 保留原文。第 16 回的望月りの标为代演，特别篇名单标为出演。集体嘉宾「3期生全员（桧山依子缺席）」保留原文，也不链接到被注明缺席的成员。原表没有逐集标题列、常规节目简介、制作名单、主持职称或官方频道 URL，这些都留空。节目描述只出现在旧 Wiki 有相应描述的地方。

媒体将平台、URL、版本、可选标题分别保存，保留分 P 参数、CC中字、CC机翻、中字、机翻、生肉等原始值。生日档案采用原有观看页 URL。同平台多入口呈现可区别的版本或片段名。正式分期和档案的外链均来自 Bilibili，节目级播出平台名称独立保存。隔离样板验证多平台链接，其中 OPENREC 使用 Lucide 外链图标。

两张封面以原尺寸 WebP 写入本站 `res.227wiki.eu.org` 所绑定的 `227wiki` R2 桶。公开下载的字节与上传文件一致。

| 资源键 | 尺寸 |
| --- | --- |
| `programs/web/kawase-uta-utakke.webp` | 1280 × 720 |
| `programs/web/kawase-uta-utakata-radio.webp` | 1920 × 1080 |

生日档案在旧 Wiki 无封面，索引与资料框使用无图布局。

TV 和 Web 共用 ProgramIndex、ProgramCard、EpisodeBrowser、EpisodeGrid、EpisodeCard、MediaLinks，以及已有的节目标题、文章布局、资料框和参考资料组件。WebEpisodeList 负责提供时期与年份选项、Guest/代演/出演的展示和本地搜索字段。生日档案页使用年份区块。Web 节目详情预览前四期，完整列表和筛选位于 `/web/[program]/episodes/`。分期固定锚点随索引迁移，有 JavaScript 时旧详情地址中的分期锚点和筛选条件会跳到新索引。生日档案继续使用详情页的年份锚点。

Ego Lite 实测四条 Web 路由，覆盖 1512、1280、768、390px 和明暗主题，合计 32 个状态。验证时期切换、日期和嘉宾搜索、年份交集、空结果、前进后退、刷新、深链接聚焦、已知人物链接、生日影片和 R2 封面。键盘方向键切换时期有可见焦点；减少动态效果时停用滑块动画；无 JavaScript 时诗家和改版时期合计 45 条分期及其外链仍可浏览。开发环境出现一次 Vite 依赖缓存 504，最终静态预览回归无相关控制台错误。TV 索引与计算中剧集页在 1512px、390px 的卡片、标题、图标和切换控件尺寸与改造前一致，季/类型筛选及旧番外锚点通过。临时媒体样板路由已移除。

`npm run check` 为 0 错误、0 警告、4 个既有提示，106 项测试通过，构建输出 491 页。`npm run check:links` 检查 9,967 条内部链接，无失败。`git diff --check` 通过。
