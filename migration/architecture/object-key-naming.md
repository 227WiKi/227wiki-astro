# Object Key Naming Specification

状态：提议。只约束未来新位置与本草案 PROPOSED_REKEY，不对 Archive 或已存在兼容 Key 执行规范化。

## 1. 新 Key 的基本语法

- 小写 ASCII；每个语义 segment 使用字母数字和连字符，目录用 `/`；文件扩展名作为最后一个后缀。新对象不使用空段、`.` / `..`、开头 `/`、反斜杠、查询/fragment、控制字符、空格、括号或百分号编码冒充原始 Key。
- 业务顶层固定 members、music、events、programs、site、media；archive 只代表原已存在的受保护系统。
- 稳定实体 ID 使用现有成员/发行/节目 ID；活动现有 ID 含年份目录，逐段保留，不能截掉年份造成跨年碰撞。edition / photo / show 的局部 ID 必须连同 owner 的作用域使用。
- 目录名使用规范中固定复数：official-photos、singles、albums、avatars、sets、voice-samples、key-visuals、logos 等；不要求稳定实体 ID 机械改成复数。
- 不能用 new/final/latest/current/copy 作为新路径的持久版本。显示标签可以叫新版/当前；存储位置与版本须有固定含义。
- 文档占位符如 {verified-asset-id} 不是实际 ID，本次不实例化不存在的资源、UUID 或版本。

## 2. 文件类型与扩展名

保留现有实际扩展名，不通过改后缀伪装转码。Ruri 旧 .webp 缺失而 .jpg 存在，只是身份核查候选，不在映射中安排更改扩展名。真实格式检查、R2 Metadata MIME 与扩展名是不同证据：Meta 缺失或 generic 不能由推测填充，图片/音频容器只能在未来内容检查后更正。所有 PROPOSED_REKEY 保留原 extension，未转码或修 Metadata。

新上传资源应在发布前由 CMS 检测真实格式并生成匹配的标准扩展名与 MIME，识别合法别名、容器和编解码情况；这不是本阶段实施的服务。角色与存储路径不能靠 JPEG、SVG、MP4 推断。旧 Key 大写/空格等保持可寻址，只有明确设计迁移且来源身份已确证时才提出不同新位置。

## 3. 身份、版本和派生尺寸

| Concern | Representation | Constraint |
| --- | --- | --- |
| Member/release/event/program identity | 现有稳定 ID，独立于显示名 | 改名/毕业不改 ID；未来 CMS 导入锁定 |
| Logical asset identity | 未来 CMS 正式生成的 asset_id；当前使用已有字段定位符 | 不在库存行造 UUID，不用 ETag 做 identity |
| Official photo version | 现有 scoped photo.id，如 9th-v1、9th-v2 | 两版不同 Key，不能把 v2 当覆盖 v1 |
| Avatar set | 有来源的稳定 set_id，如已记录 16th | graduated 是状态，3rd 旧分组未证明拍摄版本 |
| Revised graphic | 同一 asset_id 下定义明确的 revision，如审稿发布的 r2 | 修订序号来自真实编辑记录，不是随意 suffix；旧 revision 保留 |
| Resolution/format variant | 原件与 variants/w{verified-width} 等派生记录 | 宽度必须来自检测或明确转换规格；不虚构当前对象尺寸 |
| Historical source ordinal | 已持久使用的片段/照片序号，可保留并解释作用域 | uta dialogue 的 1/2/3 来自 src 片段标识，不是新造随机编号 |
| Publication/recording date | 只有来源能证明时作为语义字段/ID | 不用上传当前时间戳冒充活动/版本身份 |

内容发生变化不复写旧不可变资源；将来发布新 revision 并改变应用选择关系。固定 activeSet 或 default 只存在于 manifest，不以覆写 avatar-latest.jpg 等方式实现。正式 CMS 的 asset_id 即使采用随机 UUID，也是有定义的系统身份，不是用户随意添加的随机文件名 suffix。

## 4. 来自真实资源的例子

| Existing Key | Proposed location / preserve | Evidence |
| --- | --- | --- |
| photo/sally/13th.jpg | members/sally/official-photos/singles/13th-single/13th.jpg | sally officialPhotos.id=13th；13th-single 已存在 |
| photo/sally/9th-2.webp | members/sally/official-photos/singles/9th-single/9th-v2.webp | sally officialPhotos.id=9th-v2，和 v1 区分 |
| photo/sally/9th.webp | members/sally/official-photos/singles/9th-single/9th-v1.webp | sally officialPhotos.id=9th-v1 |
| photo/emma/3rd_album.webp | members/emma/official-photos/albums/3rd-album/3rd-album.webp | emma 官方照属于成员，关联 3rd-album |
| photo/sally/WhiteDress.webp | members/sally/official-photos/other/debut.webp | 使用已有 photo.id=debut，不照搬大写显示文件名 |
| photo/avatar/16th/sally.jpg | members/sally/profile/avatars/sets/16th/avatar.jpg | 实际 avatar 字段与 activeSet=16th；仅设计候选 |
| photo/songs/single/9th-1.webp | music/singles/9th-single/artwork/editions/limited-a/cover.webp | edition.id=limited-a 精确绑定 |
| photo/songs/single/9th-4.webp | music/singles/9th-single/artwork/cover.webp | release.cover 与 regular edition 共享 |
| photo/songs/album/3rd-1.webp | music/albums/3rd-album/artwork/cover.webp | release 与四 edition 引用同一个物理资源 |
| photo/live/a2020/1.png | events/2020/2020-anniversary-live/key-visuals/poster.png | 实际 poster 字段、完整 event ID |
| audio/voicesample/chiharu/chiharu.mp3 | members/chiharu/audio/voice-samples/hibiki/chiharu.mp3 | 实际 voiceSampleSets.id=hibiki 与 src |
| audio/voicesample/uta/1.mp4 | members/uta/audio/voice-samples/dialogue/1.mp4 | dialogue set 和原片段序号；格式不决定所有权 |
| members/mina/official-photos/singles/9th-v2.jpg | same existing Key | 既有 canonical 例外，优先保留，不为目录模板再迁 |
| photo/tv/keisanchu/logo.svg | same existing Key | 六个固定兼容 SVG 之一，保持真实入口 |
| archive/x/@oto_amaya227/… | same existing Bucket and exact Key | Archive 不受 ASCII/改名规则影响 |

这些例子是设计，不是批量替换规则。Shared artwork 优先使用 release.cover 的 cover 文件；某 edition 单独引用时用实际 edition.id。若多个 edition 共享非主封面而没有独立 asset_id，可保留被文档明确标识的原 artwork 标识在 shared/ 中，不能猜它是哪一个 edition。

## 5. Grandfathered bindings

以下例外优先于新路径规范：所有 Archive、全部零字节保护标记、六个指定 SVG（含 topics_frame (1).svg）、五个既有 Mina canonical Key，以及 Legacy 保留位置。它们不是需要命名清洗的待办；proposed_new_key 为原 Key 表示已确认保留。像 Mina singles/9th-v2.jpg 既有布局不含 release 子目录也可以长期服务；CMS 使用显式业务关系，不要求每个物理位置符合模板。

## 6. 规划验收门槛

逐个 (source_bucket,old_key) 唯一；目标 Key 不能碰撞既有对象或其他候选；保留源后缀；来源字段可定位；有不确定身份/目标则留空。共享资源不以两个源对象指向同一新 Key 的方式偷偷合并；真正的 logical dedup 必须经过内容、许可、用途审查并另行批准。本草案已检查所有非空目标无碰撞。

Mapping 的 confidence 表示分类与业务字段定位的证据程度，不是二进制相等的置信度。HIGH 可表示明确的当前字段引用，但版本仍可能未确认，因此目标仍须留空；Legacy 对象不会仅凭主桶同 Key 字段引用获得 HIGH 身份结论。跨桶元数据关系仍为 UNVERIFIED，只有 Phase 1.1 指定的三个 SVG 对具有已记录的字节相等证据。decision_id 既可链接主要设计决策，也可链接相关旧版本审查；是否阻塞具体动作以 blocking_questions 和 unresolved 的 scope 为准。
