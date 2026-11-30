# Bucket Strategy

建议保持现有两桶，不新增、不变更配置。所有结论基于快照，不描述已经实施的分层权限或生命周期策略。

| Existing Bucket | Architectural responsibility | Protected content | Phase 1.2 disposition |
| --- | --- | --- | --- |
| 227wiki | canonical production；今后经批准的新业务资产的默认位置 | 所有 archive/** 及兼容入口 | 13,127 个既有对象逐一规划；没有写操作 |
| 227wiki-res | 历史物理资源位置，供身份和依赖继续核实 | archive/、七个旧头像及全部待核依赖 | 287 个对象保留；不自动跨桶归并，不批准退役 |

主桶 7,470,319,978 bytes；旧桶 284,844,421 bytes。两桶总 7,755,164,399 bytes。容量分布不是新桶的充分依据；当前没有经确认的独立安全、保留期限、私有交付或生命周期需求，故没有必要为了分类新增 Bucket。

## Archive 的位置不动

Archive 原桶分布：| Bucket | Archive objects |
| --- | --- |
| 227wiki | 12748 |
| 227wiki-res | 1 |

合计 12,749，禁止跨桶、改 Key、改 Metadata、内容修订或重复归并。archive 不是可以任意搬入某个新「档案桶」的标签。原根标记也在保护范围。

## 旧桶的实际构成

| Non-overlapping category | Legacy objects | Policy |
| --- | --- | --- |
| archive/ zero-byte root | 1 | KEEP_ARCHIVE，原桶原 Key |
| other zero-byte markers | 36 | LEGACY_PRESERVE / KEEP_ORIGINAL_KEY |
| same-Key cross-bucket metadata candidates | 217 | 原位保留；内容与使用方未知 |
| Mina different-Key candidates | 5 | 原位保留；H01 身份核查 |
| historical avatar path candidates | 21 | 原位保留；H06 真实版本核查 |
| seven independently represented old avatars | 7 | 原位保留；H07 禁止并入 16th |

总计 287。没有 direct Astro Legacy URL 不是删除依据。历史页面、独立存档系统、旧链接与站外消费者不在当前应用的静态引用闭包内。217 组的当前主桶引用/旧桶引用及本地历史提及逐组在 H11 的 evidence 中记录；外部调用方仍 UNKNOWN。

## 未来安全/访问要求的触发条件

目录只是逻辑命名，不是访问控制。建议未来 CMS 后端拒绝 Archive、Legacy 和兼容固定 Key 的写入，仅在批准的 canonical 新资产范围发布；同时使用实际服务能提供的最小权限方案，具体能力和配置须未来另行核实。此处没有假装 prefix 已有独立权限或自动生命周期。

未经审核的投稿不能因为放在 public Bucket 的 pending/ 前缀就视作私有。未来可先使用 CMS 自身受保护的临时文件区、验证后再发布；是否另需隔离 Bucket，只有在已确认的私有审稿、独立访问凭证、保留周期、交付域名/账务边界出现时才重新评估。没有具体需求前不新增基础设施，本阶段也不创建暂存区或配置服务。

## 退役与兼容决策

没有旧桶退休期限或清理规则。任何未来退休请求必须证明消费者范围、逐对象内容/Metadata/来源关系、兼容方案与回滚保留要求，并另外获得批准。Archive 永远不参与退役迁移；不能用「全桶搬完再删桶」绕过原桶保护。当前建议的唯一统一政策是保留，不是延期自动删除。
