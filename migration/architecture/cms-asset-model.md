# Future CMS Asset Model

仅提出模型，不创建数据库、content collection、manifest、上传端点或 schema。目标是让贡献者回答「谁的、什么用途、来源是什么」，而不是学习 R2、Astro、Git 或原始 Object Key。

## 一个逻辑注册表，单一权威来源

推荐逻辑 asset registry，与 business content 分离。初期采用版本化中央 manifest：项目当前为静态 Astro，资产体量可在构建时解析，不需要立刻引入运行时数据库。视觉 CMS 可通过后台编辑注册表并生成受审内容变更，贡献者不直接操作 Git。后续若需要并发编辑、审核流程和权限而采用 DB，则 DB 成为唯一编辑权威，manifest 作为不可手工双写的构建快照输出；不能同时把 DB 与 Markdown 副本当权威。

Astro content collection 可作为未来读取/校验适配层，不推荐再手写另一份同等资产事实。当前 Content Collections 继续是成员/发行/节目/活动业务数据；未来 content 只引用 asset_id 或明确定义的旧路径分支，标题/许可/物理位置只维护一次。本阶段没有创建 collection 或替换任何 path。

## 建议字段的责任矩阵

| Field | Required / conditional | Editable / managed by | Rule |
| --- | --- | --- | --- |
| asset_id | 逻辑资产；正式导入时必需 | CMS 生成并管理，不可手动改 | opaque UUID 或等效稳定 ID；本次不分配 |
| title | 新资产必需；旧档案可待补 | 编辑可改，默认取已知标题 | 显示名不是 identity/Key |
| category / subcategory | 新资产必需 | 编辑选受控业务分类；系统校验 | Unknown 只为待审状态，不自动选 Media |
| owner_type / owner_id | Members/Release/Event/Program 必需；Site/Media 条件必需 | 用户选已存在实体，ID 由 CMS 管 | owner_id 不存在则阻止发布，不从人名猜 ID |
| bucket / object_key | R2 location 必需；local/external 不适用 | CMS 管理、后台生成；普通用户不填 | 保留 exact 原 Key；Archive/Legacy 只读 |
| storage_provider / locations | 建议必需 | CMS 管理 | r2 / local / external；多绑定需证据、不可自动归并 |
| mime_type | 新发布必需；旧 Metadata 缺失允许 null | 系统探测/核验，人工管理员复核 | metadata MIME 与 detected format 分列，不能推断填旧值 |
| file_extension | 新发布必需；旧 Key 无后缀可 null | 从实际位置提取并和真实格式核验 | 不因期望 MIME 改现有扩展名 |
| alt_text | 按用途必需；装饰图可显式 empty | 编辑可改，按语言保存默认值 | 上下文 alt 可由 usage 覆盖；装饰性规则由页面角色决定 |
| source | 新发布必需；可处于 unknown draft 状态 | 贡献者填写，编辑审核 | URL/作者/出处/采集说明/核验状态，不能当 token 储存 |
| license / permission_status | 发布门槛；草稿可 unknown | 贡献者提交，审核者确认 | 公开可访问不等于有权再发布；限制证明留受限后台 |
| created_at / updated_at | registry 记录必需 | 系统生成 | 指注册表记录时间，不把旧对象 uploaded/last_modified 改写成现在 |
| version / revision_id | 内容修订必需 | 系统按真实审核修订生成 | 不可变修订；选择器/显示标签独立 |
| tags | 可选 | 编辑可改受控标签 | 检索用途，不代替 owner 或版本 |
| usage_references | 派生、只读 | CMS/构建从内容关联计算 | 不能既手工维护 usage 又在 Markdown 复制一套 |
| sha256 / size / dimensions / duration | 可获得时系统生成；新文件需内容核验 | 系统探测，不猜尺寸和 hash | ETag 单独原样保存，不宣称就是 MD5 |
| availability / review_state | 建议必需 | CMS 审核与观测管理 | 未知外部 URL 不标 available；草稿/待核/可发布分开 |
| protection / legacy_bindings | Archive/兼容/Legacy 条件必需 | 受限管理员；强约束锁定 | Archive不可写；未核 alias 不合并资产身份 |

## 身份与可追踪关系

asset_id 是新 CMS 在真实导入时分配的逻辑身份，不使用 filename、ETag 或当前 URL 作为唯一 ID。实体 owner_id 沿用已存在成员/发行/活动/节目 ID；同一字段如成员 officialPhotos.id 的唯一性只在该成员作用域内。

本次 draft Mapping 的 resource_id 是从已存在 schema 字段推导的**业务定位符**，例如 collection=members、id=sally、field=officialPhotos、item_id=13th；不是新建资产 ID，既不宣称该字符串是数据库主键，也不保证未来该条目始终绑定同一 revision。无法建立可靠字段关系时 resource_id 留空。未来导入时应保留这些定位符作为 provenance/usage，再分配稳定 asset_id；候选重复仍有独立导入记录，不能提前统一 ID。

一个 canonical 资源可以被多个 edition/page 引用（3rd-album 的现有例子），属于多 usage，不生成副本。相同字节但不同来源/许可/历史入口可保留不同逻辑记录，通过 equivalent_to 记录关系；只有内容、Metadata、用途、许可都已审查且额外批准时才可能关联同一逻辑资产的多个 location。Archive不进入这个合并流程。

## 不需要懂 Key 的贡献流程（未来设计）

1. 用户选择已存在的成员、发行、活动、节目或 Site，选择头像/公式照/封面等用途。
2. 系统显示适用的已存在资产，让用户优先选择复用；上传只在没有合适资产时发生，不要求手填路径。
3. 用户填显示标题、上下文 alt、来源/作者与授权说明；新版本要求说明真实版本身份。
4. 后台检测实际格式、尺寸/时长、SHA-256、权限与内容风险，向审核者展示候选重复，但不自动删/合并。
5. 审核者确认业务角色、来源、可公开发布条件和现有消费者；批准后系统生成稳定 asset_id/Key/revision 与构建快照。未通过的内容留在受保护的 CMS 临时区，不能把 public Bucket 的 pending 前缀当成私有存储。

这是模型流程，没有实现或执行上传/迁移。对 Archive、Legacy、六个兼容 SVG 和已冻结 binding，CMS 普通贡献工作流只读。未来任何受限写访问需单独设计与批准，不更改当前 Bucket 策略。

## Astro 的渐进集成建议

未来经批准，可增加一个解析层：显式 asset_ref → registry location → 当前 resourceUrl 所需相对路径；旧字段继续按明确旧路径分支处理。推荐判别型引用，不能让同一个裸字符串既被当 asset_id 又被当 Key。外部 URL、local import、R2 path 的解析也分别声明，不能根据扩展名或域名相似性混合。

registry 中的引用解析不意味着重定向旧 URL：HTML 中新资源选择与外部旧链接是否还可访问是两个问题。构建导出应该整体一致，含选择 manifest 与资产 revision 引用，避免页面读取一半新 metadata/一半旧位置。失败时保留上一份可用快照和物理旧路径；本阶段没有实现构建任务或回滚命令。

## 来源、许可与 Metadata 的不重复原则

source/license 在资产层维护，单个 usage 可增加必要署名或 alt 上下文；不在每个 Markdown 复制相同许可。usage_references 自动派生，且保留 owning entity/字段定位符；源码文件行号仅为本次审查 provenance，不是 CMS 长期唯一身份。created_at 为记录创建时间，last_modified/ETag 为原始位置快照字段，两者不混淆。真实文件格式与 HTTP Metadata 分开，缺失数据保留 unknown，不用推测补齐。
