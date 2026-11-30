# R2 Resource Normalization — Keisanchu / Uta

检查时间 UTC：2026-11-08T07:08:35.603920+00:00。

状态：**Keisanchu 本地切换与海报接入完成；Uta 九单 v2 已在任务开始前规范化并验证；TS 播放兼容性阻塞，未启用 TS 运行时地址。** 本地验证与生产当前页面观察分开记录，没有把构建成功当作上线完成。

## 1. 修改文件与本轮实际结果

唯一改动的既有文件：`src/content/tv/programs/keisanchu.md`。

- 第 10 行 `logo: photo/tv/keisanchu/logo.svg` → `logo: programs/keisanchu/logo.svg`，实际替换 **1 处**。
- 新增第 11 行 `image: programs/keisanchu/poster.jpg`；原项目没有海报 image 字段，因此是 **新增 1 处**，不是宣称已经替换原旧 poster 引用。
- 沿用 ProgramHeader、ProgramInfobox、TVProgramCard、resourceUrl 和现有 res.227wiki.eu.org 配置。没有改图片尺寸、比例、样式、响应式布局或组件行为；新海报走既有可选 image 分支。
- `src/content/members/uta.md:63` 原本已是 `members/uta/official-photos/9th-single-v2.jpg`，本轮没有重复修改。id=photo-9 / label=九单v2 及独立的 id=9th / 9th-single.jpg 保留；不改其他成员或官方照。
- `src/content/members/uta.md:125` 原本使用 `members/uta/free-talk.mp4`，不是本轮指定的旧 `kawase_uta.ts`。它与 TS 是不同物理对象（42,181,027 vs 15,818,320 bytes），本任务没有证明二者是同一视频/可互换内容，因此没有擅自替换或假改扩展名。

新增交付文件仅本报告和 `r2-resource-normalization-mapping.csv`。保留当前 dev 分支与既有未提交修改；本轮没有提交、push 或部署。开始时记录的 857 个既有文件中，除上述节目数据外其余 856 个文件 SHA-256 均未改变。

## 2. 每个旧 Key 的确认映射

| Resource group | Old Key | Canonical Key |
| --- | --- | --- |
| Keisanchu Logo | photo/tv/keisanchu/keisanchu.svg | programs/keisanchu/logo.svg |
| Keisanchu Logo | photo/tv/keisanchu/logo.svg | programs/keisanchu/logo.svg |
| Keisanchu Poster | photo/tv/keisanchu/poster.jpg | programs/keisanchu/poster.jpg |
| Uta Freetalk MPEG-TS | video/freetalk/kawase_uta.ts | members/uta/free-talk.ts |
| Uta 9th Single v2 | photo/uta/9th-2.jpg | members/uta/official-photos/9th-single-v2.jpg |
| Uta 9th Single v2 | members/uta/official-photos/other/photo-9.jpg | members/uta/official-photos/9th-single-v2.jpg |
| Uta 9th Single v2 | members/uta/official-photos/photo-9.jpg | members/uta/official-photos/9th-single-v2.jpg |

路径完全采用用户确认值，没有重新设计目录。七个旧对象均暂时保留；本轮没有上传、复制、删除、改 Key、改 Metadata 或 Bucket 设置，也没有查询其他 Bucket。没有新增兼容 alias 服务或全局域名替换。

## 3. 修改前后引用数量

下面是当前工作区 source 文件中的精确出现次数，非生成 HTML 中因 hydration 重复序列化的次数；统计不把 docs、历史 migration、CSV 快照、测试或生成器示例当作 Web 消费者。

| Exact Key | Local runtime before | Local runtime after | Known production exact-key consumer |
| --- | --- | --- | --- |
| photo/tv/keisanchu/keisanchu.svg | 0 | 0 | Not established; external unknown |
| photo/tv/keisanchu/logo.svg | 1 | 0 | Not established; external unknown |
| photo/tv/keisanchu/poster.jpg | 0 | 0 | Not established; external unknown |
| video/freetalk/kawase_uta.ts | 0 | 0 | Not established; external unknown |
| photo/uta/9th-2.jpg | 0 | 0 | 1: deployed Uta page |
| members/uta/official-photos/other/photo-9.jpg | 0 | 0 | Not established; external unknown |
| members/uta/official-photos/photo-9.jpg | 0 | 0 | Not established; external unknown |
| programs/keisanchu/logo.svg | 0 | 1 | Not established; external unknown |
| programs/keisanchu/poster.jpg | 0 | 1 | Not established; external unknown |
| members/uta/free-talk.ts | 0 | 0 | Not established; external unknown |
| members/uta/free-talk.mp4 | 1 | 1 | Not established; external unknown |
| members/uta/official-photos/9th-single-v2.jpg | 1 | 1 | Not established; external unknown |
| members/uta/official-photos/9th-single.jpg | 1 | 1 | Not established; external unknown |

本轮不建立伪消费者：旧 TS runtime 0→0，canonical TS runtime 0→0，表示尚未接入且无旧地址可直接替换；不是已经完成 TS 切换。canonical v2 1→1 是已有用户改动的保留，不报为本轮新增更新。

## 4. 完整消费者链路与分类

### ACTIVE_REFERENCE

- Keisanchu Content Collection（tvPrograms）：keisanchu.md 的 logo/image → `src/pages/tv/[program]/index.astro` 的 ProgramHeader/ProgramInfobox；Logo 与海报经 `src/lib/assets.ts:resourceUrl` 统一 origin。TV 索引的 TVProgramCard 也按 data.image 解析同一 canonical 海报，不创建第二份配置。
- Uta Content Collection（members）：uta.md 的 officialPhotos → MemberInfobox 将 photo.path 交给 resourceUrl → MemberPhotoViewer 按既有 photo.id 切换版本及 Lightbox。九单和九单 v2 是两个独立条目，不以 filename 模糊替换。
- Uta Freetalk：uta.md 正文原生 `<video>` → `src/pages/member/[slug].astro` 的 `render(member)` / `<Content />`；不是 VoiceSamplePlayer。后者是 @vidstack/react 音频样本 UI，即使依赖中存在 HLS provider，也不会自动处理成员正文的独立 `.ts` 文件。仓库没有 MPEG-TS 的 MSE 转封装适配器。
- 生产旧站 `https://227wiki.eu.org/member/uta/` 实际仍有 `photo/uta/9th-2.jpg`（图库链接/序列化路径）以及 `video/freetalk/uta.mp4`。这与当前本地 Astro 是不同发布状态，不能把旧照片 Key 视为生产无人使用。

### LEGACY_REFERENCE / UNUSED_REFERENCE / UNKNOWN

已覆盖 `.astro/.tsx/.jsx/.ts/.js/.mjs/.json/.yaml/.yml/.md/.mdx/.css/.scss/.html`，并检查 CSV/JSONL 证据和配置/脚本。浏览 `src/config`、`src/lib` 的 helper、动态头像、member 官方照组件与 TV 数据消费逻辑，没有发现本轮 Key 的其他动态拼接或运行时兼容别名。无任何全局机械替换；测试 fixture 若命中则归 UNUSED_REFERENCE（只表示不是 Web 消费者），迁移脚本/日志/架构材料归 LEGACY_REFERENCE。

外部第三方、旧 API、非本地 Markdown 或未观察到的历史消费者无法穷尽，统一 **UNKNOWN**；未将其记为已确认不存在。源代码无消费者与全球无消费者是两个结论。旧 MkDocs 本地仓库实际可访问：`docs/member/uta.md:46` 使用 `/assets/photo/uta/9th-2.jpg`（历史站内路径，不直接断言它指向 R2），该文档原视频配置使用 `res.227wiki.eu.org/video/freetalk/uta.mp4`。`docs/keisanchu/index.md:6` 的旧 Logo 是 `/assets/keisanchu.svg`，旧海报为外部 nananiji.zzzhxxx.top 地址。它们作为外部兼容风险保留，没有修改旧站或 assets/ 根目录。

所有实际搜索到的非运行时精确 Key 引用如下（报告自身新增说明和本 CSV 不参加自我递归统计；原历史文件保持原样）：

| File | Key | Classification | Lines | Occurrences |
| --- | --- | --- | --- | --- |
| docs/tv-data-model.md | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 200 | 1 |
| migration/architecture/compatibility-strategy.md | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 11 | 1 |
| migration/architecture/compatibility-strategy.md | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 11 | 1 |
| migration/architecture/compatibility-strategy.md | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 243 | 1 |
| migration/architecture/object-key-naming.md | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 52 | 1 |
| migration/architecture/resource-taxonomy.md | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 25 | 1 |
| migration/architecture/resource-taxonomy.md | photo/tv/keisanchu/poster.jpg | LEGACY_REFERENCE | 26 | 1 |
| migration/architecture/resource-taxonomy.md | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 28 | 1 |
| migration/execution/batches/1794113847709-db0f80.json | members/uta/official-photos/other/photo-9.jpg | LEGACY_REFERENCE | 206,231 | 2 |
| migration/execution/batches/1794113847709-db0f80.json | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 205,220 | 2 |
| migration/execution/browser-validation.json | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 76 | 1 |
| migration/execution/copy-journal.jsonl | members/uta/official-photos/other/photo-9.jpg | LEGACY_REFERENCE | 256 | 2 |
| migration/execution/copy-journal.jsonl | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 256 | 2 |
| migration/execution/copy-log.csv | members/uta/official-photos/other/photo-9.jpg | LEGACY_REFERENCE | 257 | 1 |
| migration/execution/copy-log.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 257 | 1 |
| migration/execution/current-state/prefix-checks.json | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 1 | 2 |
| migration/execution/current-state/prefix-checks.json | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 1 | 2 |
| migration/execution/current-state/prefix-checks.json | photo/tv/keisanchu/poster.jpg | LEGACY_REFERENCE | 1 | 2 |
| migration/execution/current-state/prefix-checks.json | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 1 | 2 |
| migration/execution/current-state/prefix-checks.json | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 1 | 2 |
| migration/execution/ready-objects.json | members/uta/official-photos/other/photo-9.jpg | LEGACY_REFERENCE | 8642 | 1 |
| migration/execution/ready-objects.json | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 8640,8661 | 2 |
| migration/execution/reference-changes.csv | members/uta/official-photos/other/photo-9.jpg | LEGACY_REFERENCE | 198 | 1 |
| migration/execution/reference-changes.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 198 | 1 |
| migration/execution/source-before/src/content/members/uta.md | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 63 | 1 |
| migration/inventory/227wiki-res.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 283 | 1 |
| migration/inventory/227wiki.csv | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 13103 | 1 |
| migration/inventory/227wiki.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 13104 | 1 |
| migration/inventory/227wiki.csv | photo/tv/keisanchu/poster.jpg | LEGACY_REFERENCE | 13105 | 1 |
| migration/inventory/227wiki.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 13119 | 1 |
| migration/inventory/227wiki.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 13123 | 1 |
| migration/inventory/raw/227wiki-0014.json | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 1 | 1 |
| migration/inventory/raw/227wiki-0014.json | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 1 | 1 |
| migration/inventory/raw/227wiki-0014.json | photo/tv/keisanchu/poster.jpg | LEGACY_REFERENCE | 1 | 1 |
| migration/inventory/raw/227wiki-0014.json | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 1 | 1 |
| migration/inventory/raw/227wiki-0014.json | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 1 | 1 |
| migration/inventory/raw/227wiki-res-0001.json | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 1 | 1 |
| migration/mapping/final-object-key-mapping.csv | members/uta/official-photos/other/photo-9.jpg | LEGACY_REFERENCE | 371 | 1 |
| migration/mapping/final-object-key-mapping.csv | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 355 | 2 |
| migration/mapping/final-object-key-mapping.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 356 | 2 |
| migration/mapping/final-object-key-mapping.csv | photo/tv/keisanchu/poster.jpg | LEGACY_REFERENCE | 357 | 1 |
| migration/mapping/final-object-key-mapping.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 371 | 1 |
| migration/mapping/final-object-key-mapping.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 375 | 1 |
| migration/mapping/object-key-mapping.csv | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 13103 | 1 |
| migration/mapping/object-key-mapping.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 13104 | 1 |
| migration/mapping/object-key-mapping.csv | photo/tv/keisanchu/poster.jpg | LEGACY_REFERENCE | 13105 | 1 |
| migration/mapping/object-key-mapping.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 13119 | 1 |
| migration/mapping/object-key-mapping.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 13123,13410 | 2 |
| migration/mapping/primary-non-archive-mapping.csv | members/uta/official-photos/other/photo-9.jpg | LEGACY_REFERENCE | 371 | 1 |
| migration/mapping/primary-non-archive-mapping.csv | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 355 | 2 |
| migration/mapping/primary-non-archive-mapping.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 356 | 2 |
| migration/mapping/primary-non-archive-mapping.csv | photo/tv/keisanchu/poster.jpg | LEGACY_REFERENCE | 357 | 1 |
| migration/mapping/primary-non-archive-mapping.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 371 | 1 |
| migration/mapping/primary-non-archive-mapping.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 375 | 1 |
| migration/mapping/proposed-object-key-mapping.csv | members/uta/official-photos/other/photo-9.jpg | LEGACY_REFERENCE | 13119 | 1 |
| migration/mapping/proposed-object-key-mapping.csv | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 13103 | 2 |
| migration/mapping/proposed-object-key-mapping.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 13104 | 2 |
| migration/mapping/proposed-object-key-mapping.csv | photo/tv/keisanchu/poster.jpg | LEGACY_REFERENCE | 13105 | 1 |
| migration/mapping/proposed-object-key-mapping.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 13119 | 2 |
| migration/mapping/proposed-object-key-mapping.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 13123,13410 | 2 |
| migration/reorganization/copy-log.csv | members/uta/free-talk.mp4 | LEGACY_REFERENCE | 334 | 1 |
| migration/reorganization/copy-log.csv | members/uta/official-photos/9th-single-v2.jpg | LEGACY_REFERENCE | 335 | 1 |
| migration/reorganization/copy-log.csv | members/uta/official-photos/photo-9.jpg | LEGACY_REFERENCE | 326,335 | 2 |
| migration/reorganization/copy-log.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 326 | 1 |
| migration/reorganization/copy-log.jsonl | members/uta/free-talk.mp4 | LEGACY_REFERENCE | 333 | 1 |
| migration/reorganization/copy-log.jsonl | members/uta/official-photos/9th-single-v2.jpg | LEGACY_REFERENCE | 334 | 1 |
| migration/reorganization/copy-log.jsonl | members/uta/official-photos/photo-9.jpg | LEGACY_REFERENCE | 325,334 | 2 |
| migration/reorganization/copy-log.jsonl | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 325 | 1 |
| migration/reorganization/flattened-object-key-mapping.csv | members/uta/free-talk.mp4 | LEGACY_REFERENCE | 334 | 1 |
| migration/reorganization/flattened-object-key-mapping.csv | members/uta/official-photos/9th-single-v2.jpg | LEGACY_REFERENCE | 326 | 1 |
| migration/reorganization/flattened-object-key-mapping.csv | members/uta/official-photos/photo-9.jpg | LEGACY_REFERENCE | 326 | 1 |
| migration/reorganization/flattened-object-key-mapping.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 326 | 1 |
| migration/reports/astro-references.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 7,420 | 4 |
| migration/reports/astro-references.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 324 | 2 |
| migration/reports/duplicate-audit.md | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 81 | 1 |
| migration/reports/duplicate-audit.md | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 82,94 | 2 |
| migration/reports/duplicate-candidates.csv | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 577 | 1 |
| migration/reports/duplicate-candidates.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 578 | 1 |
| migration/reports/duplicate-candidates.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 595,596 | 2 |
| migration/reports/duplicates.csv | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 905 | 1 |
| migration/reports/duplicates.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 906 | 1 |
| migration/reports/duplicates.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 923,924 | 2 |
| migration/reports/human-review-decisions.csv | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 11 | 1 |
| migration/reports/human-review-decisions.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 11 | 1 |
| migration/reports/human-review-decisions.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 12 | 1 |
| migration/reports/human-review-worklist.csv | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 98 | 1 |
| migration/reports/human-review-worklist.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 98 | 1 |
| migration/reports/human-review-worklist.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 310 | 2 |
| migration/reports/legacy-bucket-comparison.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 283 | 3 |
| migration/reports/prefix-taxonomy-mapping.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 128 | 1 |
| migration/reports/review-needed.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 305 | 1 |
| migration/reports/review-needed.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 319 | 1 |
| migration/reports/unresolved-decisions.csv | photo/tv/keisanchu/keisanchu.svg | LEGACY_REFERENCE | 11 | 1 |
| migration/reports/unresolved-decisions.csv | photo/tv/keisanchu/logo.svg | LEGACY_REFERENCE | 11 | 1 |
| migration/reports/unresolved-decisions.csv | photo/tv/keisanchu/poster.jpg | LEGACY_REFERENCE | 18 | 1 |
| migration/reports/unresolved-decisions.csv | photo/uta/9th-2.jpg | LEGACY_REFERENCE | 17,20 | 2 |
| migration/reports/unresolved-decisions.csv | video/freetalk/kawase_uta.ts | LEGACY_REFERENCE | 12,15,18 | 6 |

## 5. MPEG-TS 兼容性结论与最小方案

公开 canonical TS 返回 HTTP 200、`video/mp2t`、15,818,320 bytes；内容与源相同的 SHA-256 结论由用户提供，本轮未重新上传或重做全文件哈希。浏览器 Chromium 实测：

- `video.canPlayType('video/mp2t')` 返回空字符串。
- 将 canonical `.ts` 放入独立原生 video 探针实际加载，得到 `MediaError.code=4`、readyState=0，不能直接播放；不是用扩展名推断失败。
- 当前 local origin `http://127.0.0.1:4331` 对 canonical TS 的浏览器跨域 HEAD fetch 返回 `Failed to fetch`；公开 HEAD 未返回 Access-Control-Allow-Origin。此结论限于本次实际测试 Origin，不能代替所有生产 CORS 配置审计。
- 现有 MP4 返回 200、video/mp4、42,181,027 bytes；本地真实播放器 readyState=4、无 error，播放后 currentTime 实际前进到约 0.38s，随后暂停，时长约 55.808s。

因此没有将当前可播放 MP4 替换为失败的 TS，也没有把 `.ts` 改叫 `.mp4`。这符合任务中「不支持则先分析链路、提出最小方案」的分支；TS 集成仍明确待处理，不能报为完成。

**建议的最小后续方案（本轮未实施）**：仅对这个确认的 TS 资产增加按需加载的 `mpegts.js` 适配器，在保留原 `<video controls>`、尺寸/classes 与 native UI 的情况下，使用 MPEG-TS→fMP4 的 MSE 转封装；仅非原生支持时启用，按 VOD 生命周期 attach/load/destroy，Astro 页面切换时释放实例，避免改动其他成员播放器。它不是改扩展名，也不是上传新 MP4。

实施前还需满足：确认这个 TS 是要展示的具体内容、批准替换哪个现有使用方或作为独立视频接入；检测源编码是否适合 MSE 转封装；核实 canonical TS 对实际站点 Origin 的 CORS 与 Range/seek 能力，并验证播放、暂停、跳转、全屏和导航清理。本轮不改 Bucket CORS、不引入代理、不安装依赖、不生成新视频。若需要远程 CORS 或派生文件，属于额外服务/资源变更，不能在此次引用切换中默默实施。

参考：[mpegts.js 官方说明](https://github.com/xqq/mpegts.js/blob/master/README.md)、[官方 API](https://github.com/xqq/mpegts.js/blob/master/docs/api.md)。这些支持适配方向，不代表已对本文件验证可成功解码。

## 6. 公开资源验证（只读）

| Canonical/existing resource | HTTP | Content-Type | Content-Length |
| --- | --- | --- | --- |
| programs/keisanchu/logo.svg | 200 | image/svg+xml | not supplied (SVG response) |
| programs/keisanchu/poster.jpg | 200 | image/jpeg | 454085 |
| members/uta/free-talk.ts | 200 | video/mp2t | 15818320 |
| members/uta/free-talk.mp4 | 200 | video/mp4 | 42181027 |
| members/uta/official-photos/9th-single-v2.jpg | 200 | image/jpeg | 716154 |
| members/uta/official-photos/9th-single.jpg | 200 | image/jpeg | 656569 |

新 Logo 本地浏览器自然尺寸 300×146；新海报 1200×674；均正常加载。九单 v2 图片 716,154 bytes，九单第一版 656,569 bytes，分别点击两 tab 后命中正确 URL，未混用。ETag 不作为本轮二进制相等证明，已有复制/哈希结论按用户输入和原执行日志引用，不伪造新的验证。

## 7. Build、TypeScript、Lint、Content Collections

| Check | Actual result |
| --- | --- |
| npm run build | PASS，476 页；Content Collections 校验随构建执行 |
| npm run check | PASS，0 errors / 0 warnings；两个既有 inventory 测试 unused 参数 hints |
| npm test | PASS，89/89，含项目既有 UI/静态规则测试 |
| Standalone lint | package.json 没有 lint script，未安装/升级 linter；不声称执行了不存在的脚本 |
| Changed data | 仅 Keisanchu frontmatter，未修改组件、播放器 UI 或样式 |

## 8. Local preview 与生产状态

本地检查使用本次生产构建静态目录（localhost:4331）：

- `/tv/keisanchu/`：新 Logo 和 Poster 加载成功，保持既有 logo 尺寸/长宽比规则及 image 的 object-contain 槽位。
- `/member/uta/`：九单 v2 tab 命中 `9th-single-v2.jpg`，九单 tab 命中独立 `9th-single.jpg`，两张实际加载成功；现有 Freetalk MP4 真实播放/暂停成功。
- canonical TS 的原生播放失败已如实记录，未把“资源 HTTP 200”当成播放器兼容通过。

生产域名可访问，HTTP 200，但 Uta 页面仍是 MkDocs（title=成员 - 河濑诗 - 22/7 WiKi），Keisanchu 是 `/keisanchu/` 的旧站页面；不能据此声称本地 Astro 更新已部署。生产旧 Uta 图库仍引用 `photo/uta/9th-2.jpg`，Freetalk 仍引用旧 MP4；生产 Keisanchu 仍引用 assets/keisanchu.svg。本轮没有发布，生产引用切换与上线后验证仍待后续发布流程。

## 9. 旧 Key 清理候选与删除门槛

CSV 的 `consumer_count` = 已确认的本地运行时加已确认生产精确 Key 使用方数量（按被确认的位置计数，不把 hydration 副本计为多个逻辑消费者）；不含历史 CSV/文档出现次数，也不能证明未知外部使用者为零。原旧照片在生产已确认至少一个使用方，必须继续保留。

| Old Key | Canonical Key | Local switch state | Known active consumers | External compatibility risk | Future deletion recommended now | Required evidence before deletion |
| --- | --- | --- | --- | --- | --- | --- |
| photo/tv/keisanchu/keisanchu.svg | programs/keisanchu/logo.svg | 本地无 runtime | 本地 0；未建立生产 exact-Key 消费者，外部未知 | YES / UNKNOWN | NO | Astro 发布与回读；旧站/外部 Markdown/第三方/旧 API/访问记录与缓存调查；完整回滚保留；明确删除授权 |
| photo/tv/keisanchu/logo.svg | programs/keisanchu/logo.svg | 已切换 1 处 | 本地 0；未建立生产 exact-Key 消费者，外部未知 | YES / UNKNOWN | NO | Astro 发布与回读；旧站/外部 Markdown/第三方/旧 API/访问记录与缓存调查；完整回滚保留；明确删除授权 |
| photo/tv/keisanchu/poster.jpg | programs/keisanchu/poster.jpg | 原本无 runtime；新增 canonical 海报 | 本地 0；未建立生产 exact-Key 消费者，外部未知 | YES / UNKNOWN | NO | Astro 发布与回读；旧站/外部 Markdown/第三方/旧 API/访问记录与缓存调查；完整回滚保留；明确删除授权 |
| video/freetalk/kawase_uta.ts | members/uta/free-talk.ts | TS 未启用，兼容性阻塞 | 本地 0；未建立生产 exact-Key 消费者，外部未知 | YES / UNKNOWN | NO | Astro 发布与回读；旧站/外部 Markdown/第三方/旧 API/访问记录与缓存调查；完整回滚保留；明确删除授权 |
| photo/uta/9th-2.jpg | members/uta/official-photos/9th-single-v2.jpg | 本地已是 canonical，原旧 Key 为 0 | 至少 1 个生产图库消费者 | YES / UNKNOWN | NO | Astro 发布与回读；旧站/外部 Markdown/第三方/旧 API/访问记录与缓存调查；完整回滚保留；明确删除授权 |
| members/uta/official-photos/other/photo-9.jpg | members/uta/official-photos/9th-single-v2.jpg | 本地已是 canonical，原旧 Key 为 0 | 本地 0；未建立生产 exact-Key 消费者，外部未知 | YES / UNKNOWN | NO | Astro 发布与回读；旧站/外部 Markdown/第三方/旧 API/访问记录与缓存调查；完整回滚保留；明确删除授权 |
| members/uta/official-photos/photo-9.jpg | members/uta/official-photos/9th-single-v2.jpg | 本地已是 canonical，原旧 Key 为 0 | 本地 0；未建立生产 exact-Key 消费者，外部未知 | YES / UNKNOWN | NO | Astro 发布与回读；旧站/外部 Markdown/第三方/旧 API/访问记录与缓存调查；完整回滚保留；明确删除授权 |

以上七对象只标为 **Legacy Cleanup Candidate / BLOCKED**，没有任何对象被认定「现在安全可删」。字节已备份不自动解除兼容契约。旧照片生产消费者消除前不能进入删除审批；TS 还需解决播放器/内容身份；所有项都需独立明确的删除授权。本轮删除操作为 0。

## 10. 保留边界和剩余事项

- TS 的最小播放适配方案已给出但未实施；没有旧 TS 的实际 Astro 消费者可直接改，当前 MP4 是另一个对象，不能猜测等价后替换。
- 本轮只有 1 处旧 Logo 替换 + 1 处海报字段新增；Uta v2 既有规范化保持，不能把原工作算成本轮新增。
- 不触碰 box4.jpg、assets/ 根目录资源、Archive、其他成员、其他 Bucket；没有远程写、删除、复制、配置修改或全桶重组。
- 没有更改、提交或覆盖其他既有工作。历史审计、原映射、脚本与旧站源文件保持原样。
- 未部署到生产，不能批准旧 Key 清理；外部兼容未知项继续 UNKNOWN，不猜消费者不存在。
