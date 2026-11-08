# Resource Taxonomy & Category Boundaries

状态：建议规范，未获迁移批准。分类根据所有者、用途和生命周期；扩展名和原顶层目录只能作为线索。

| Category | Inclusion | Exclusion | Owner / lifecycle | Minimum evidence before new path |
| --- | --- | --- | --- | --- |
| Archive | 原 archive/** 的全部对象、标记、空文件 | 不接收普通资产重新分类；不重新组织历史内容 | 历史保存；原桶/Key/Metadata/内容不变 | exact snapshot Key；保护已由用户强制 |
| Members | 本人头像、公式照、签名、声音样本、成员特有视频 | 整张发行 artwork、全局站点品牌、角色不明内容 | 现有 member ID；毕业不改变身份 | 对应成员数据字段或可靠源记录；版本可说明 |
| Music | 真实发行封面、edition artwork、发行宣传/发行级音频 | 成员穿单曲制服照、仅因文件名叫 13th 的图片 | 现有 release ID；edition 与版本保持 | release.cover / edition.cover 或可靠发行级用途来源 |
| Events | 可定位现实活动/巡演、具体 show 的视觉/照片/视频 | 一次播出不是自动 Event，常设节目品牌也不是活动 | 完整 event ID，show.id 在 event 内作用域 | 事件 poster / date+venue+上下文 /明确作品记录 |
| Programs | 已确认电视/广播/网络栏目及季/集资产、宣传图 | 不能把全部 video/freetalk 当节目；成员个人片段优先 Members | 现有 program ID；节目/季/集分层 | program.logo/image、season/episode 身份或节目来源 |
| Site | 全局品牌、UI icon、通用插画、主页专用材料、贡献标识 | 成员签名、未知电视 Logo、不明图片 | 站点/页面或已验证 contributor 身份 | 使用组件、旧站配置、明确设计用途；不是 assets 前缀即证明 |
| Media | 确认无以上特定业务所有者的通用音视频/文档 | 不存放未知项，不复制成员 voice samples | 已验证通用集合/资产 | 解释为何不归任一业务实体 |
| Unknown (review state) | 未确认用途、所有者、版本的已有对象 | 不是建议的新 Bucket 或新目录 | 原地保留 | 目标 Key 留空，列出证据缺口 |

## 分类决策表

| Concrete resource | Category | Reason / action |
| --- | --- | --- |
| photo/sally/13th.jpg | Members / official-photos/singles | sally.md 的 officialPhotos.id=13th、label=13单；关联 13th-single，非封面 |
| photo/songs/single/9th-1.webp | Music / release-artwork | 9th-single 的 limited-a.cover 精确字段 |
| photo/songs/album/3rd-1.webp | Music / shared release artwork | 四个 edition 与 release.cover 指向同 Key；单资产多 usage |
| photo/live/a2020/1.png | Events / key-visuals | 2020-anniversary-live 的 poster；活动含实际 date/venue |
| photo/live/a2020/2.png | Events / unresolved-role | 活动正文引用，能定 owner，不能仅凭数字命名猜视觉角色 |
| photo/tv/keisanchu/logo.svg | Programs / logos | keisanchu.md logo + ProgramHeader 渲染；原路径固定保留 |
| photo/tv/keisanchu/poster.jpg | Programs / role unresolved | 目录/文件名提示，当前 image 字段没有精确确证；不填新 Key |
| video/freetalk/sally.mp4 | Members / videos/free-talk | 成员正文精确引用；没有 freetalk Program ID，不发明栏目 |
| video/freetalk/kawase_uta.ts | Unknown / video | 无确证的当前消费记录；不能仅凭 basename 认定和 uta.mp4 同一内容 |
| audio/voicesample/uta/1.mp4 | Members / voice-samples | uta.md 的 dialogue set 精确 src；MP4 不是分类依据 |
| audio/voicesample/sally/new/ENG1.m4a | Members / voice-samples, version unresolved | 归属可确认，但 set=current / path=new 不能作为稳定历史版本 |
| assets/sally-sig.svg | Members / profile/signatures (retain pending version review) | 旧站成员文档明确引用；Astro sally-sign.svg 为独立本地来源 |
| assets/home/logo.svg / assets/logo.svg | Site / branding | 旧站主页/全站 Logo 两个逻辑入口；保持两 Key，不做归并 |
| assets/contributor.svg | Site candidate, owner unresolved | 无已确认使用/个人 contributor ID；不能猜个人所有者或新 Key |
| assets/home/topics_frame.svg | Site / home | 旧站主页 CSS 用途；与通用 UI illustration 分开，保持现有 Key |
| assets/obj_01.svg | Site candidate / unresolved illustration | 仅名称不足，目标留空，不能机械重排 |
| assets/kensanchu.svg / assets/keisanchu.svg | Programs / historical Logo candidates | 旧站对应节目 index.md:6 明确引用；旧「检算中」标题与现有 kenzanchu 相对应，不是仅靠相近拼写。旧 R2 Logo 的版本/来源/兼容消费者仍未确认，目标留空 |
| box4.jpg | Unknown | 格式与无引用不说明用途；不会归入 Media 来隐藏未知 |
| archive/x/… | Archive | 强制原桶、原 Key、内容与 Metadata；即使重复/零字节也保留 |

## 七个边界问题的明确答案

1. **Members vs Music**：视觉主要表现特定成员的一张公式照，归 Members，release_id 是关联；发行整体或某 edition 的 cover，归 Music。文件名、单曲序号和扩展名不能代替字段证据。多个上下文需要同一经证实资产时复用一个记录，多条 usage 关系，不上传副本。
2. **声音样本**：所属成员的声线/表演样本归 Members/audio/voice-samples；样本集合、片段身份、显示顺序、容器和语言分别记录。不因 .mp4 就改为泛用 Video 或 Media。Nagomi 当前外部 files.zzzhxxx.top 来源与 R2 同名音频没有身份桥梁，不臆造对应关系。
3. **Program vs Event**：有持续栏目身份、季/集体系的归 Program；现实发生且有举办实例/场地的归 Event。演唱会录像归该 Event；节目播出一个现场片段可以 usage 引用 Event 资产，不复制文件。只有明确独立节目身份时才把成员视频从 Members 的关系扩展到 Program。
4. **节目宣传图**：节目级 key visual、Logo、缩略图归 Programs，具体 episode 归对应 episode。Filename=poster 不够；未证实的 keisanchu poster 继续留空目标。
5. **贡献者图**：通用贡献者徽章归 site/contributors/badges；个人相关图必须有真实稳定 contributor_id，再用个人子层级。assets/contributor.svg 目前没有这样的身份，不能生成 ID。
6. **本地 vs R2 SVG**：同属一种业务角色也不意味着同一字节或来源。构建内 UI/签名留在 Git，CMS 如展示则记录 storage_provider=local 的受管引用；R2 签名保留各自来源和 Key，不自动把本地 SVG 上传覆盖。
7. **通用 vs 主页插画**：多个页面复用的归 site/illustrations；只有首页布局意义的装饰归 site/home。尺寸相同、文件名 icon_* 都不足以推断可复用性；不确定时保留位置、角色待定。

## 所有权、共享与格式

resource_owner 是主要业务责任；其他页面/实体可通过 usage 引用同一资产。相同字节不必强制同一个逻辑资产（来源/许可/用途可不同），同一逻辑资产的不同 revision/variant 也不必同字节。路径不是权威所有权数据库，也不构成安全边界。上传分类采用「选择实体 → 选择用途 → 系统检测格式」，Unknown 必须进入编辑审查而非默认 Media。

prefix-taxonomy-mapping.csv 对现有实际前缀与证据子集做分区，计数总计 13,414；不是旧前缀到新前缀的一条替换规则。Archive 永远绕过普通分类与命名流程。
