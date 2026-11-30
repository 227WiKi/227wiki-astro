# Phase 1.1 — Evidence-Based Reconciliation Review

状态：READ_ONLY_RECONCILIATION_COMPLETE / HUMAN_REVIEW_PENDING。生成 UTC：2026-11-08T03:05:47.564510+00:00。

## 修正范围

本 Addendum 以实际 duplicates.csv 与 referenced-key-not-found.csv 为输入，关联原始两个完整 Inventory。原 Phase 1 报告、统计、清单和 Mapping 原样保留；本目录新增七个报告，旧统计仍可作为历史结果查阅，以本 Addendum 的普通重复口径为准。

| Invariant | Verified value |
| --- | --- |
| Primary snapshot | 13,127 objects / 7,470,319,978 bytes |
| Legacy snapshot | 287 objects / 284,844,421 bytes |
| Total snapshot | 13,414 objects / 7,755,164,399 bytes |
| Archive | 12,749 objects; KEEP; original Keys retained |
| Raw duplicate report | 300 groups / 933 objects |
| Excluded D0001 | 328 zero-byte objects; 291 primary / 37 legacy |
| Ordinary non-zero duplicates | 299 groups / 605 objects |
| Cross-bucket | 243 = 217 identical Key + 26 different Key |
| Different Key | 26 = 5 Mina + 8 third-generation avatars + 13 graduated avatars |
| Within-bucket | 56 = 53 Archive + 2 Site Asset + 1 Program |
| Content verification | 3 within-bucket SVG pairs byte-identical; other 296 groups metadata-only |
| Missing references | 66 individually joined; 0 primary exact / 5 legacy exact / 61 absent exact Keys in both snapshots |
| Legacy comparison | 287 rows = 37 zero-byte + 217 same-Key candidates + 5 Mina + 21 avatars + 7 unmatched avatar versions |

## 缺失引用重新判读

| Category | Reference rows |
| --- | --- |
| EXTERNAL_SOURCE_UNVERIFIED | 28 |
| LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | 23 |
| LIKELY_STALE_REFERENCE | 5 |
| LIKELY_EXTENSION_MISMATCH | 1 |
| PRIMARY_ORIGIN_REFERENCE_UNRESOLVED | 9 |

原总结中「主桶未找到」不能表述为「两桶均缺失」；只有查过两个完整清单的 61 条能说快照均无原 Key。61 条又分为 Ruri 扩展名候选 1、本地真实 JPEG 23、外部来源未确认 28、Urara 历史主域名引用未解决 9。Mina 五个主桶新路径现有元数据与旧桶旧路径匹配，结合对应 officialPhotos 数据，可从先前 Unknown 调整审查结论为 LIKELY_STALE_REFERENCE；这是附加证据结论，不修改原 Inventory/Mapping 或成员 Markdown。

## 已完成

- [x] 对原始两个清单计数、容量、Key 唯一性，以及 duplicates.csv 每行元数据逐项对账。
- [x] 从普通重复统计排除 D0001，明确保留所有零字节对象。
- [x] 对 26 个不同 Key 跨桶组逐一列出路径与证据，5/8/13 分类准确。
- [x] 对七个未配对旧头像逐一查完整主桶 ETag+Size，比较各自 16th 版本且记录差异。
- [x] 对 66 条运行时成员数据引用逐一查两桶、同成员替代 Key、本地旧站资源与原文来源。
- [x] 对三组指定 SVG 共六个 R2 对象定点只读 GET，逐字节比较并记录 SHA-256。
- [x] 检查当前 Astro 与本地旧站代码，区分内容相同、逻辑入口不同和兼容意图未证实。
- [x] 四个新增 CSV 重新解析与行数/分类统计对账；所有原文件哈希保持不变。

## 待人工审查

- Mina 五条是否引用正确的现有 canonical 对象（内容身份仍需确认）。
- Ruri 同 stem .jpg 是否确为该「一单」照片。
- 23 个本地 JPEG 的来源、身份及将来的恢复方案；28 个外部来源的可用性；9 个 Urara 原图的历史来源。
- 21 个配对历史头像的路径依赖与版本；另七个不同元数据头像的历史用途。
- 三组已证实字节相同 SVG 的兼容依赖，以及其他元数据重复候选的内容关系和旧桶使用方。
- Archive 不进入删除、重命名或归并讨论，始终保留原 Key。

Human worklist 共 368 行：66 个逐引用任务、21 个头像路径对、7 个独立头像版本、3 个 SVG 组、217 个同 Key 跨桶组、53 个 Archive KEEP 组与 1 个零字节保留组。Mina 组已并入对应 5 个引用任务，没有额外重复计入。KEEP 行用于防止被误操作，不是删除批准项。

## 新增文件

| File | Rows / role |
| --- | --- |
| duplicate-audit.md | 统计、26 组对照、七个头像和三个 SVG 结论 |
| duplicate-candidates.csv | 605 |
| legacy-bucket-comparison.csv | 287 |
| missing-key-triage.csv | 66 |
| missing-key-triage.md | 66 条逐项调查及来源 |
| human-review-worklist.csv | 368 |
| phase-1.1-review.md | 本审查总结及验收 |

## 证据与只读边界

| Input | SHA-256 |
| --- | --- |
| migration/reports/duplicates.csv | 0b7928411f7be3938c0dcb858ae81323ec1cedf17e2334286b14a4204084b21d |
| migration/reports/referenced-key-not-found.csv | 5a54a46d91c809d86f73a7e9458aee7505b3354092dd2b676550a399cc710e41 |
| migration/inventory/227wiki.csv | d234b140dab444bfc2de78ca774e3e68f34d07d1c8782f7652a68b607e913467 |
| migration/inventory/227wiki-res.csv | 7b8819f6f32c465f63d912480012e9000950f01add186502208d9161cb475e75 |
| migration/reports/astro-references.csv | ee03ad88812f23c999debf9e0a459596f55a9e585d59bf363b9d65cee7996509 |

Inventory 信息来自 Phase 1 保存快照，不代表这次重新检查了全部远程对象。新增远程操作恰为主桶六次对象 GET，时间 2026-11-08T03:01:07.158Z，用于三组 SVG 内容验证。没有 Bucket Listing、其他 Bucket 查询、HEAD 扫描、PUT、POST、DELETE、COPY、重命名、Metadata 或设置变更。外部旧 URL 未访问。旧站仓库仅本地只读检索。没有修改任何 Astro 内容、现有审计文件、工具源码或测试。

本阶段到此停止；没有生成或执行迁移操作。报告中的候选路径及 Suggested Resolution 是供人审查的证据，不是批准或执行指令。
