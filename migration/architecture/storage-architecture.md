# 227Wiki R2 — Storage Architecture Proposal (Phase 1.2)

状态：PROPOSED / NOT APPROVED FOR MIGRATION。生成 UTC：2026-11-08T03:40:01.263343+00:00。本阶段 Cloudflare API 调用为零；只读取已有清单、报告、Astro 与可访问的本地 MkDocs 仓库。没有变更对象、配置、应用代码或 URL。

## 推荐结论与边界

推荐 Option A：Members / Music / Events / Programs / Site / Media 的业务所有权结构，Archive 独立且不可变。继续使用现有两个 Bucket：227wiki 是 canonical production，227wiki-res 是保留的 legacy，不批准退役。目录用于责任与检索，不等同于独立的访问控制或生命周期设置。

优先目标：保护历史地址、清楚的身份与版本、同一资源多处复用、未来 CMS 可视化编辑、最少额外基础设施。不是把 photo 改名 images；也不是把相同 ETag 的两个对象当作同一逻辑资产。此草案只有高证据的当前字段引用才提出新路径，未知对象保持空目标。

## 已验证的设计基线

两个完整快照：13,127 + 287 = 13,414 对象，7,755,164,399 bytes（7.2226 GiB）。Archive 12,749，仍占据原桶原 Key。非零重复 299 组 / 605 对象，排除 D0001 的 328 空对象；243 跨桶 = 217 同 Key + 26 异 Key；56 桶内 = 53 Archive + 2 Site + 1 Program。三组 SVG 字节相同是 Phase 1.1 的既有结论，本阶段未重新读取远程内容；其余 296 组仍只有元数据证据。

391 条静态运行时引用的位置与当前源码核对一致；既有 66 条缺失引用逐一使用 Phase 1.1 分类，不升级成已解决。全部 368 工作项已纳入 13 个决策组。28 个成员 slug 在当前 Astro 与本地 MkDocs 成员文件中都存在；19 个发行、120 个活动 Markdown、三个节目 ID 均从当前实际内容读取。

## 完整建议目录树

下面是规则树，不表示新文件夹或新 ID 已创建。verified/稳定 ID 占位符必须在后续证据齐全后才可实例化；没有 asset_id 的现有对象不会在映射中获得虚构 UUID。已存在 canonical/兼容路径可长期作为例外保留，不要求为了目录美观再迁一次。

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

## 领域模型

**Members**：成员是所有者。官方照与头像、签名、声音样本、成员特有视频属于该成员，关联发行只是关系，不改变所有权。照片的 release_id、photo.id、版本和用途分开。角色 Character 与真人 Member 不混用；本次没有足够证据建立独立 Character 资源路径，未来如有明确角色专属图应另作领域决策，不能塞进 Members。

**Music**：以现有 releases 的 1st-single、9th-single、3rd-album 等身份组织真实 artwork、发行宣传材料和发行级音频。9th-single 的 limited-a / limited-b / first-press / regular 对应不同封面；3rd-album 的四个 edition 引用同一 cover Key，保持一个 canonical 资源多引用，不复制四份。Song 的发行封面来自 release 关系，不另建一份 Song 图片。

**Events**：现实活动/巡演及具体 show。有 date、venue、show.id，沿用完整活动 ID，例如 2020/2020-anniversary-live。Program 是持续播出/发布的栏目，可有 seasons/episodes；节目专属 Logo 与宣传图归 Programs。一次真实活动中有节目推广不使活动照片变成节目品牌资源，反之一次特别播出仍可属于既有 Program。

**Site**：全局 Logo、站点 icon、通用插画、主页专用装饰、贡献者标识。成员签名不是全局 Site 品牌。home 专用与可跨页面复用 illustrations 分开。assets/contributor.svg 无已确认的个体 ID/使用方，不能编造 contributor 记录。

**Media**：只有确认不归属 Member、Release、Event、Program 或 Site 的通用音视频/文档。不是未分类垃圾桶；本次实际映射没有可确认的 Media 对象，Unknown 仍显式保留。

**Archive**：独立保存系统。原始对象位置、字节、Metadata 和分层本身就是历史证据，永远不进入普通去重、命名清洗或 CMS 公开上传操作。

## 身份、选择、位置三层

沿用当前实体 ID 并在未来 CMS 中锁定；显示名、成员毕业、翻译和标签可以改变而不改变 ID。新增 asset_id 将由 CMS 正式导入时生成，独立于 bucket/key；修订号 revision 与渲染 variant 也独立。一个逻辑资产可被多条业务记录引用，但当前跨桶元数据候选仍保留独立身份，不能提前统一 asset_id。

头像选择由 manifest 负责，存储 Key 不放 active/latest 这种可变选择器。当前 activeSet=16th 是选择配置，graduated 是成员状态，3rd 是旧分组，后两者都不自动证明拍摄集合。七个旧根路径版本单独留存。Sally 的 voiceSampleSets.id=current 也是可变标签，不能直接进入长期版本路径。

## CMS 与 Astro

建议一个逻辑资产注册表。初期版本化 manifest 足以支撑静态构建，未来 CMS 代写注册表，普通贡献者只选择实体/用途并上传文件。若将来使用数据库做编辑权威，则 manifest 是构建导出，不再允许双写。来源、授权、格式、文件位置在注册表维护一次，usage/上下文 alt 从内容关系派生；没有更改现在的 schema 或 resourceUrl。

未来经过独立实现批准，适配层才可把资产引用解析为当前 resourceUrl 所需相对路径；渐进兼容原始字符串与显式 asset_ref 的判别模型，不能让两者优先级含糊。当前成员 signature 继续由 src/lib/signatures.ts 导入本地 SVG，不能把本地 asset 名称当作 R2 Key。

## 兼容与旧桶

物理绑定使用 (bucket, exact Key)，逻辑 alias 只是额外元数据，不会自动让旧 URL 生效。六个指定 SVG 全部保留；既有五个 Mina 主桶路径保留，是否可供旧引用使用由 H01 的身份审查决定。旧桶 286 非 Archive 对象仍保留，绝无自动汇入主桶；其中 36 个空标记维持原路径，其他 250 个没有未来目标 Key。

217 同 Key 跨桶组：200 组在当前 Astro 直接引用主桶，17 组没有已发现主桶静态引用；217 组都没有本应用的直接旧桶引用。逐组主桶/旧桶应用引用与本地历史提及记录在 H11 的 evidence 中，外部调用者一律 UNKNOWN；没有旧桶应用引用不等于旧桶无人使用。无退休期限或删除许可。

## 替代方案比较

| Criterion | A: business ownership | B: physical media type |
| --- | --- | --- |
| CMS usability | 选成员/发行/活动即确定上下文；格式由系统识别 | 必须额外依赖 owner 元数据才能避免混放 |
| Contributor comprehension | 对应“谁的、哪张发行、哪场活动” | 图片/声音容易理解，但同一目的的图片视频分散 |
| Ownership | 路径表达主要所有者；注册表可表达多个使用方 | 所有权完全依赖注册表，文件夹不能辅助审阅 |
| Reusability | 单一资产、多 usage；路径不要求复制 | 同样可复用，仍需逻辑 asset_id |
| Scalability | 新成员/发行沿既有 ID 扩展；角色目录受控 | 类型数量少，但 images 目录无业务分区会很大 |
| Astro integration | 现有 members/releases/liveEvents/tvPrograms 自然对应 | 需要额外 owner→asset 查询；技术上可实现 |
| Maintenance | 文件夹能帮助定位责任；主要所有者变更不强制搬文件 | 批处理同类转码简单，人工审阅上下文弱 |
| Preservation | archive 是独立例外，绝不归入业务新目录 | 也可保护 archive；不能因为媒体类型而拆 Archive |
| Duplicate prevention | 注册表检查已有同一资源，多个记录引用；不靠目录去重 | 也需要注册表/内容证据，images 目录本身不去重 |
| Trade-off | 路径更长、需要可靠 entity ID；所有权不是访问权限 | 存储工具按类型管理更直观；业务分类复杂度移到元数据 |

选择 A 的主要理由是项目已有业务实体和未来 CMS 编辑语义。B 并非不可实现：转码基础设施按类型扫描更简单；但其所有权/上下文仍需注册表维护，并没有减少内容管理需求。A 的较长路径与所有权变动问题通过稳定身份、多 usage 与既有位置可保留解决；不把路径作为唯一数据库。

## 设计映射的边界

| Disposition | Objects |
| --- | --- |
| KEEP_ARCHIVE | 12749 |
| KEEP_EXISTING | 18 |
| REVIEW_REQUIRED | 47 |
| PROPOSED_REKEY | 256 |
| DUPLICATE_CANDIDATE | 58 |
| LEGACY_PRESERVE | 286 |

全量逐对象映射仍是 13,414 行，无新增伪对象、跨桶目标变更或目标碰撞。256 个 PROPOSED_REKEY 是字段证据支持的设计候选，不是执行批准；355 个目标留空，其中主桶 105、旧桶 250。18 个 KEEP_EXISTING 包含六个 SVG、五个 Mina 既有路径与七个主桶空标记；另 36 个旧桶空标记为 LEGACY_PRESERVE 且保留原 Key。

缺失引用的 61 个 absent original Keys 不是库存对象，不能为了标 MISSING_REFERENCE 而插入 61 条伪 Mapping。66 条引用全部由 H01–H05 及原 missing-key-triage.csv 追踪，5 条 Mina 的旧对象已作为旧桶库存真实行存在。此草案不使用 MISSING_REFERENCE disposition；该枚举只适用于单独的引用视图。

## 审查与材料

| Quality criterion | Design response | Remaining gate |
| --- | --- | --- |
| Scalability | 稳定实体 ID、受控用途和明确版本可扩展到未来成员/发行/媒体 | 新实体和版本必须来自真实记录 |
| Maintainability | 新 Key 规范化、已有入口显式保留，单一选择与资产注册表 | 审批规范和未来实现方案 |
| CMS compatibility | 用户选所有者/用途，系统管理位置与格式 | CMS 未实现，权限和审核需后续设计批准 |
| Reusability | 一个 canonical 资产对应多 usage，已有共享专辑封面可直接表达 | 不自动合并未验证候选 |
| Compatibility | 六个 SVG 与旧桶物理入口继续保留，逻辑 alias 和 HTTP 兼容分开 | 历史/站外消费者尚未核实 |
| Preservation | 12,749 Archive 原桶原 Key，内容/Metadata 不动 | 永久约束，无迁移或删除例外 |
| Consistency | 256 个新目标通过命名、原扩展名和无碰撞检查，例外明确登记 | 真实格式、来源和版本仍须在实施前验证 |
| Traceability | 全库存逐行证据、现有业务字段定位符、13 组覆盖 368 原 review IDs | 20 个未决问题仍单独保留 |

详细边界见 resource-taxonomy.md，命名见 object-key-naming.md，成员/声音与头像见 member-resource-model.md，未来编辑模型见 cms-asset-model.md，保留入口见 compatibility-strategy.md。architecture-decisions.csv 区分推荐、证据阻塞、用户强制保护；human-review-decisions.csv 的 13 组完整链接所有 368 个原 review IDs。

| Existing evidence | SHA-256 |
| --- | --- |
| migration/inventory/227wiki.csv | d234b140dab444bfc2de78ca774e3e68f34d07d1c8782f7652a68b607e913467 |
| migration/inventory/227wiki-res.csv | 7b8819f6f32c465f63d912480012e9000950f01add186502208d9161cb475e75 |
| migration/mapping/object-key-mapping.csv | f4485b583e02fd7b13fd672315686d8965f5a3bfb3f3dfe23b5413d84951e365 |
| migration/reports/duplicates.csv | 0b7928411f7be3938c0dcb858ae81323ec1cedf17e2334286b14a4204084b21d |
| migration/reports/duplicate-candidates.csv | e4340b9b9e8b2f09c4220dfb848532e865183308d2cc7fdec4f61b895581fdd7 |
| migration/reports/missing-key-triage.csv | b116542e28a641b6286011cdcd6d1063a44aadaee28609793dbfc16280eaf22a |
| migration/reports/human-review-worklist.csv | 0947ef0fbc55ff0773d6262479a3786e02182c521a09a3d0a86707891150e1b9 |
