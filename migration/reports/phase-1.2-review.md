# Phase 1.2 — Architecture & Human Review Resolution

状态：DESIGN_COMPLETE / APPROVAL_PENDING。生成 UTC：2026-11-08T03:40:01.263343+00:00。设计完成不等于证据问题已解决，更不等于 Phase 2 已获准。

## 推荐架构与关键理由

推荐按业务所有者组织：members、music、events、programs、site、media；archive 保持独立不可变。不新建桶，继续使用 227wiki canonical production + 227wiki-res legacy retention。只有真实、经批准的隔离需求出现才重新评估桶边界。

- **实体 ID 延续**：28 个成员 ID、19 个发行 ID、120 个活动完整相对 ID、三个节目 ID；显示名/毕业/语言标签不改变身份。当前 ID 来自文件路径，未来 CMS 锁定，不假装 schema 已强制 immutable ID。
- **头像由 manifest 选，不靠 URL 猜**：activeSet、明确 default、逐成员 override 和历史集合分开。16th 已有配置证据，3rd/graduated 不能自动当拍摄版本；21 元数据候选和七个独立旧版本都保留。
- **业务而非格式**：成员公式照/声音样本归 Members；实际发行 cover 归 Music；现实活动归 Events；持续栏目归 Programs。FREE TALK 不因旧目录命名就成为一个虚构 Program；未知项不塞 Media。
- **一份资产注册表**：先设计中央 manifest，未来视觉 CMS 接管编辑；如用 DB，则 manifest 仅为构建导出。独立 asset_id 与 revision，位置/许可/来源只维护一份，贡献者不手填 raw Key。现在不实施任何 schema、DB、manifest 或上传功能。
- **兼容优先**：六 SVG Key 和五 Mina 现有路径保留；Archive 原桶原 Key 不动；旧桶不退休。逻辑 alias 不代替物理旧地址，也不批准删除同字节资源。

完整替代方案比较在 storage-architecture.md；推荐 Domain-oriented，而非 images/audio/video 作为主要分类，理由是它对应已有内容模型与 CMS 的所有者选择。媒体类型索引可以在注册表派生，无需再复制资源。

## 完整规则树

```text
227wiki  (现有主桶；仅建议的未来目录，不表示已创建)
├── archive/                         原样；现有完整内部树不变
│   ├── x/                           原始所有子路径不变
│   ├── instagram/                   原始所有子路径不变
│   └── blog/                        原始所有子路径不变
├── members/
│   └── {existing-member-id}/
│       ├── profile/
│       │   ├── avatars/sets/{verified-set-id}/avatar.{ext}
│       │   └── signatures/{verified-asset-id}/{revision}/original.svg
│       ├── official-photos/
│       │   ├── singles/{existing-release-id}/{existing-photo-id}.{ext}
│       │   ├── albums/{existing-release-id}/{existing-photo-id}.{ext}
│       │   └── other/{existing-photo-id}.{ext}
│       ├── audio/voice-samples/{stable-set-id}/{stable-clip-id}.{ext}
│       └── videos/{verified-purpose-or-series}/{stable-clip-id}.{ext}
├── music/
│   ├── singles/{existing-release-id}/
│   │   ├── artwork/
│   │   │   ├── cover.{ext}
│   │   │   ├── editions/{existing-edition-id}/cover.{ext}
│   │   │   └── shared/{verified-source-artwork-id}.{ext}
│   │   ├── promotional/{verified-asset-id}/{revision}/original.{ext}
│   │   └── audio/{verified-asset-id}/{revision}/original.{ext}
│   └── albums/{existing-release-id}/  同上 artwork/promotional/audio
├── events/{existing-event-id-path}/  例如 2020/2020-anniversary-live
│   ├── key-visuals/poster.{ext}
│   ├── photos/{verified-asset-id}/{revision}/original.{ext}
│   ├── videos/{verified-asset-id}/{revision}/original.{ext}
│   ├── shows/{existing-show-id}/{verified-role}/{verified-asset-id}.{ext}
│   └── other/{documented-purpose}/{verified-asset-id}.{ext}
├── programs/{existing-program-id}/
│   ├── logos/{verified-asset-id}/{revision}/original.{ext}
│   ├── key-visuals/{verified-asset-id}/{revision}/original.{ext}
│   ├── thumbnails/{verified-asset-id}/{revision}/original.{ext}
│   ├── videos/{verified-asset-id}/{revision}/original.{ext}
│   ├── seasons/{existing-season-id}/episodes/{existing-episode-id}/{verified-role}/
│   └── other/{documented-purpose}/{verified-asset-id}.{ext}
├── site/
│   ├── branding/{verified-asset-id}/{revision}/original.{ext}
│   ├── icons/{verified-asset-id}/{revision}/original.{ext}
│   ├── illustrations/{verified-asset-id}/{revision}/original.{ext}
│   ├── home/{verified-asset-id}/{revision}/original.{ext}
│   └── contributors/
│       ├── badges/{verified-asset-id}/{revision}/original.{ext}
│       └── {verified-contributor-id}/{verified-asset-id}/{revision}/original.{ext}
├── media/                           仅证实为无特定领域所有者的通用媒体
│   ├── audio/{verified-asset-id}/{revision}/original.{ext}
│   ├── video/{verified-asset-id}/{revision}/original.{ext}
│   └── documents/{verified-asset-id}/{revision}/original.{ext}
└── [existing compatibility bindings] 六个指定 SVG、五个既有 Mina canonical 路径、零字节标记；不改名

227wiki-res  (现有旧桶；不新增目录、不自动复制到主桶)
├── archive/                         原桶/Key/Metadata/内容不变
└── [all existing non-Archive Keys]   286 对象保留，含 36 个非 Archive 空对象标记
```

## 需要审查的设计与证据决策

architecture-decisions.csv 有 19 条重大设计记录：推荐项待批准、证据阻塞项明确列出、Archive 为用户已明确的强约束。建议先审查 A01/A02/A04–A14/A16–A19 的原则；原则批准不绕过资源身份、来源、版本和消费者核实。

368 原工作项合并为以下 13 组：

| Decision | Original rows | Subject | State / migration scope |
| --- | --- | --- | --- |
| H01 | 5 | MISSING_REFERENCE | BLOCKED_MISSING_EVIDENCE / REFERENCE_REPAIR |
| H02 | 1 | MISSING_REFERENCE | BLOCKED_MISSING_EVIDENCE / REFERENCE_REPAIR |
| H03 | 23 | MISSING_REFERENCE | BLOCKED_MISSING_EVIDENCE / REFERENCE_REPAIR |
| H04 | 28 | MISSING_REFERENCE | BLOCKED_MISSING_EVIDENCE / REFERENCE_REPAIR |
| H05 | 9 | MISSING_REFERENCE | BLOCKED_MISSING_EVIDENCE / REFERENCE_REPAIR |
| H06 | 21 | HISTORICAL_AVATAR_PAIRS | BLOCKED_IDENTITY_AND_CONSUMERS / AVATAR_REKEY_OR_MERGE |
| H07 | 7 | SEVEN_HISTORICAL_AVATAR_VERSIONS | BLOCKED_VERSION_IDENTITY / AVATAR_VERSION_RELABEL |
| H08 | 1 | SVG_COMPATIBILITY | KEEP_MANDATED_ALIAS_RECOMMENDED / ALIAS_MODEL_ONLY |
| H09 | 1 | SVG_COMPATIBILITY | KEEP_MANDATED_ALIAS_RECOMMENDED / ALIAS_MODEL_ONLY |
| H10 | 1 | SVG_COMPATIBILITY | KEEP_MANDATED_ALIAS_RECOMMENDED / ALIAS_MODEL_ONLY |
| H11 | 217 | SAME_KEY_CROSS_BUCKET_POLICY | BLOCKED_CONTENT_AND_CONSUMERS / LEGACY_RETIREMENT_OR_MERGE |
| H12 | 53 | ARCHIVE_PRESERVATION | MANDATED_KEEP_NO_APPROVAL_REQUIRED / FALSE |
| H13 | 1 | ZERO_BYTE_PRESERVATION | MANDATED_KEEP_NO_APPROVAL_REQUIRED / FALSE |

H01–H07 与 H11 的缺失证据不能只靠一次政策批准变成已验证。H08–H10 的保留原 Key 已由用户要求；待审的是未来 logical alias 设计。H12/H13 无需再请求逐资源删除审批，当前结论固定 KEEP_ORIGINAL_KEY。13 组覆盖全部原 review IDs，CSV 保留逐组证据和问题，不要求人重复审查 217 个同样的保留政策。

## 不能安全指定目标的位置

| Disposition | Objects |
| --- | --- |
| KEEP_ARCHIVE | 12749 |
| KEEP_EXISTING | 18 |
| REVIEW_REQUIRED | 47 |
| PROPOSED_REKEY | 256 |
| DUPLICATE_CANDIDATE | 58 |
| LEGACY_PRESERVE | 286 |

原库存中 12,749 Archive 全部原位不变；256 个字段证据支持的新 Key 只是建议；18 个主桶既有路径保留；286 个旧桶资源保留。355 条目标为空，不强行机械重排。主桶 105 条空目标的具体角色分布：

| Observed subcategory | Primary blank targets |
| --- | --- |
| audio/voice-samples | 13 |
| audio/voice-samples/unidentified | 11 |
| logos/historical-candidate | 2 |
| other/unresolved-role | 1 |
| profile/avatars | 13 |
| profile/avatars/historical-unidentified | 8 |
| profile/signatures | 17 |
| unresolved | 1 |
| unresolved-member-media | 3 |
| unresolved-program-artwork | 1 |
| unresolved-site-asset | 28 |
| unresolved-video | 1 |
| videos/free-talk | 6 |

包括未证实的头像版本、Sally current 样本集合、未建立稳定 clip ID 的成员视频、R2 签名版本、未明确用途的站点图片与 box4.jpg、Ruri .jpg 身份候选、只凭文件名推测的节目 poster 等。旧桶 250 个非零对象均没有未来目标 Key，防止偷偷跨桶归并；36 个非 Archive 空标记和 archive/ 则保留原路径。

缺失引用按证据分为 Mina 5、Ruri 1、本地 JPEG 23、旧外部 28、Urara 9。61 个两桶原 Key 均无的引用不是现有对象，不能填进 13,414 行物理对象映射；所有 66 条继续在原 triage 与 H01–H05 中跟踪。

## 未解决风险与范围

20 个未决事项见 unresolved-decisions.csv，列出影响范围、证据缺口、对应决策/原 review ID 和全部受影响物理对象。主要是：未证实的二进制关系、未知历史消费者、未访问的外部来源、Ruri/Mina/头像身份、片段/集合 ID、站点图用途、R2 与本地签名不同来源、发布依据和未来兼容交付。原快照不是本次实时 R2 状态，不宣称远程对象没有其他操作者同期变化。

Unknown 和未分类仅是审查状态；不是 UNUSED，更不是可删除资源。Archive 永久保护；旧桶已无本应用直接引用也不能推导退役安全。目标不碰撞与命名一致只是设计校验，不能证明内容、来源或迁移运行时安全。

## 完整性与保护校验

- 两个库存计数 13,127 / 287，容量 7,470,319,978 / 284,844,421 bytes；原 Mapping 与新草案 source_bucket+old_key 集合逐一对应。
- 新 Mapping 13,414 行，无重、无漏、无额外伪对象；全部 target_bucket=source_bucket，没有跨桶迁移提议。
- 12,749 个 Archive 全部 KEEP_ARCHIVE、原桶原 Key，Metadata/内容没有任何操作；同名/空文件都不改变结论。
- 256 个新 Key 设计候选全部有已有 schema 字段业务证据、保留原扩展名、符合新 Key ASCII/segment 约定；候选与现有对象及彼此之间无目标碰撞。
- 355 个目标留空：主桶 105、旧桶 250。uncertain resource 没有被强填路径或人为分配 asset_id。
- 主桶 18 个 KEEP_EXISTING（六个 SVG、五个 Mina、七个空标记）；旧桶 286 LEGACY_PRESERVE 包括 36 个原路径空标记；七个旧根头像各自独立保留且没有目标重定向。
- 368 个原 review IDs 被恰好分入 13 组，每个 ID 出现一次；53 Archive 组与零字节组是既定保护，不是审批队列。
- 23 个本地 JPEG 仍可访问且 SHA-256 与 Phase 1.1 一致；28 旧外部 URL 没有请求、状态未知；Ruri 身份未升级；Mina/头像未升级为字节相同。
- 217 同 Key 组逐项记录主桶/旧桶应用引用、本地历史提及、未知外部消费者和 binary-unverified 状态。
- 原 Phase 1/1.1、清单、原 Mapping 及应用/配置/脚本/测试的已有文件哈希保持不变；只新增本次 13 个设计文档/CSV。
- 全部新增 CSV 以 UTF-8 / RFC 4180 重读解析、检查列数/行数、JSON 字段可解析与决策交叉引用；没有可执行迁移脚本或命令。
- 本阶段 Cloudflare API 调用数 0，其他远程资源请求数 0；没有对象、Metadata、Bucket/CDN/域名、应用或 URL 变更。

## 验收清单

- [x] 两桶库存、容量、非零重复口径已重新对账。
- [x] 368 条审查行全覆盖且无重复归组。
- [x] 七个类别与 Unknown 审查状态有明确定义和排除规则。
- [x] Members/Music、Events/Programs 边界及 FREE TALK 所有权已说明。
- [x] 头像版本与集中选择模型、成员身份、公式照版本规则已设计。
- [x] 命名、CMS 元数据责任、桶边界和旧桶保留策略已记录。
- [x] Archive 原桶/Key/Metadata/内容约束保留，无去重或改名提议。
- [x] 至少两种架构方案比较并推荐业务所有权方案。
- [x] 13,414 行草案 Mapping 与全部未决问题已生成。
- [x] 原 Phase 1/1.1 材料未改；本阶段无 API、应用或 URL 变更。
- [ ] 用户批准架构与具体 Mapping；所有执行所需证据另行核实。
- [ ] 任何 Phase 2 执行授权（本阶段未请求、未获得）。

## 新增文件

```text
migration/
├── architecture/
│   ├── storage-architecture.md
│   ├── resource-taxonomy.md
│   ├── object-key-naming.md
│   ├── bucket-strategy.md
│   ├── member-resource-model.md
│   ├── cms-asset-model.md
│   ├── compatibility-strategy.md
│   └── architecture-decisions.csv
├── mapping/
│   ├── object-key-mapping.csv           原文件，未改
│   └── proposed-object-key-mapping.csv  13,414 行设计草案
└── reports/
    ├── phase-1.2-review.md
    ├── human-review-decisions.csv
    ├── unresolved-decisions.csv
    └── prefix-taxonomy-mapping.csv
```

到此停止。没有进入 Phase 2；候选路径只是供审查的设计，不是迁移操作。等待对架构、Mapping 及证据条件的明确审查批准。
