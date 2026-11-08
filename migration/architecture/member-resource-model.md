# Member Resource Model

建议使用既有成员身份，分离 profile 选择、资产版本、关联发行与物理位置。没有修改任何成员 Markdown 或 schema。

## 既有身份的检查

成员 ID 当前来自 src/content/members/{slug}.md 的路径，不是 nameJa/nameRomanized 或毕业状态。所有 28 个 slug 在可访问的本地 MkDocs docs/member 中也有同名记录，这支持继续使用现有 ID；不能由此保证过去从未改过名。schema 没有显式 immutable member_id，未来 CMS 应以这些实际 ID 初始化并锁定，不引入第二套猜测的成员编号。未来名字/艺名/翻译/别名都做可编辑显示字段，毕业只改变 status，不重命名资源。

| Existing member ID | Current status | Current avatar binding | Official photo IDs |
| --- | --- | --- | --- |
| aina | graduated | photo/avatar/graduated/aina.jpg | 8th, 1st-album, 7th, 6th, 5th, 4th, 3rd, 2nd, 1st |
| alice | active | photo/avatar/16th/alice.jpg | 16th, debut |
| chiharu | graduated | photo/avatar/graduated/chiharu.jpg | chiharu-era, 7th, 6th, 5th, 4th, 3rd, 2nd, 1st, debut |
| emma | active | photo/avatar/16th/emma.jpg | 16th, 3rd-album, 15th, 14th, 13th, 12th, 2nd-album, 11th, 10th, 9th-v2, 9th-v1 |
| haruka | active | photo/avatar/16th/haruka.jpg | 16th, debut |
| iko | active | photo/avatar/16th/iko.jpg | 16th, debut |
| julie | active | photo/avatar/16th/julie.jpg | 16th, debut |
| kanae | graduated | photo/avatar/graduated/kanae.jpg | 11th, 10th, 9th-v2, 9th-v1, 8th, 1st-album, 7th, 6th, 5th, 4th, 3rd, 2nd, 1st, debut |
| luna | graduated | photo/avatar/graduated/luna.jpg | 15th, 14th, 13th, 12th, 2nd-album, 11th, 10th, 9th-v2, 9th-v1 |
| mana | active | photo/avatar/16th/mana.jpg | 16th, debut |
| mao | active | photo/avatar/16th/mao.jpg | 16th, 3rd-album, 15th, 14th, 13th, 12th, 2nd-album, 11th, 10th, 9th-v2, 9th-v1 |
| mei | graduated | photo/avatar/graduated/mei.jpg | photo-1, yui-era, 4th, 3rd, 2nd, 1st, debut |
| mina | graduated | photo/avatar/graduated/mina.jpg | 2nd-album, 11th, 10th, 9th-v2, 9th-v1 |
| minami | active | photo/avatar/16th/minami.jpg | 16th, debut |
| mirei | active | photo/avatar/16th/mirei.jpg | 16th, debut |
| misaki | active | photo/avatar/16th/misaki.jpg | 16th, debut |
| mizuha | graduated | photo/avatar/graduated/mizuha.jpg | photo-1, 8th, 7th, 6th, 5th, 4th, 3rd, 2nd, 1st, debut |
| moe | graduated | photo/avatar/graduated/moe.jpg | 13th, 12th, 2nd-album, 11th, 10th, 9th-v2, 9th-v1, 8th, 1st-album, 7th, 6th, 5th, 4th, 3rd, 2nd, 1st |
| nagomi | graduated | photo/avatar/graduated/nagomi.jpg | 15th, 14th, 13th, 12th, 2nd-album, 11th, 10th, 9th-v2, 9th-v1, 8th, 1st-album, 7th, 6th, 5th, 4th, 3rd, 2nd, 1st, debut |
| nao | active | photo/avatar/16th/nao.jpg | 16th, 3rd-album, 15th, 14th, 13th, 12th, 2nd-album, 11th, 10th, 9th-v2, 9th-v1 |
| oto | graduated | photo/avatar/graduated/oto.jpg | photo-1, 11th, 10th, 9th-v2, 9th-v1 |
| reina | graduated | photo/avatar/graduated/reina.jpg | photo-1, 11th, 10th, 9th-v2, 9th-v1, 8th, 1st-album, 7th, 6th, 5th, 4th, 3rd, 2nd, 1st, debut |
| rino | active | photo/avatar/16th/rino.jpg | 16th, 3rd-album, 15th, 14th, 13th, 12th, 2nd-album, 11th, 10th, 9th-v2, 9th-v1 |
| ruri | graduated | photo/avatar/graduated/ruri.jpg | photo-1, 8th, 7th, 6th, 5th, 4th, 3rd, 2nd, 1st, debut |
| sally | active | photo/avatar/16th/sally.jpg | 16th, 3rd-album, 15th, 14th, 13th, 12th, 2nd-album, 11th, 10th, 9th-v2, 9th-v1, 8th, 1st-album, 7th, 6th, 5th, 4th, 3rd, 2nd, 1st, debut |
| satsuki | active | photo/avatar/16th/satsuki.jpg | 16th, 3rd-album, 15th, 14th, 13th, 12th, 2nd-album, 11th, 10th, 9th-v2, 9th-v1 |
| urara | graduated | photo/avatar/graduated/urara.jpg | photo-1, 8th, 7th, 6th, 5th, 4th, 3rd, 2nd, 1st |
| uta | active | photo/avatar/16th/uta.jpg | 16th, 3rd-album, 15th, 14th, 13th, 12th, 11th, 10th, photo-9, 9th, 8th, 1st-album, 7th, 6th, 5th |

同一 ID 的 profile avatar、official photo、voice sample、signature 是不同角色。photo.id 只在一个成员内唯一（src/content.config.ts 有 refine），所以 registry 引用必须包含 member ID；release edition.id 同理作用域属于 release，不能把两个成员的 13th 当成同一逻辑照片。

## Avatar manifest 的推荐模型

建议维护一份选择 manifest，而非在所有内容 URL 中嵌入当前版本：

| Concept | Fields / meaning | Existing evidence |
| --- | --- | --- |
| Known sets | set_id、来源、角色、member→asset binding | activeSet=16th 是现有显式 set 标识，但 3rd/graduated 未确证拍摄集合 |
| Active selection | role→active_set_id | 保留集中配置的优点，不让 active/current 成为物理文件名 |
| Per-member overrides | member_id→explicit asset reference | 当前 overrides={}；将来是选择关系，不复制文件 |
| Historical membership | 每个 set 与 member 的绑定，附 provenance / availability | 无对应图的成员不能生成猜测 URL |
| Default selections | 每个成员对 profile/list 等角色的已确认默认资源 | 毕业时选择已有资源，不把毕业状态当资源版本 |
| Legacy unresolved versions | 原桶、原 Key、元数据、未知 set、后续身份线索 | 七个旧根路径头像保持独立；不造 set ID |

未来选择顺序建议：该角色的显式 member override → 已确认的成员固定 default（如毕业后选择）→ 当前 active set 中确实存在的 member binding → 最近明确确认的 default 或无图状态。毕业状态只影响编辑默认选择策略，不创建一个叫 graduated 的新拍摄版本。各角色策略都在 manifest 中，不在多个组件里各自拼 URL。

当前 helper 根据 activeSet / status 拼路径；MemberHeader/MemberInfobox 直接使用 data.avatar，MemberCard 还有 officialPhotos fallback，而 live 页面使用 memberAvatarPath。这些现有不同入口说明未来适配时需要共享选择来源并保留各角色差异；本阶段不重构组件，也不把官方纵向照片强行当方形头像。

**旧版本处理**：8 个 3rd 分组 + 13 个 graduated 分组是 21 个元数据匹配路径对，不宣称是 21 个已确认同一逻辑 asset；需确认版本、二进制等价及消费方才可讨论关系。建议头像模板 members/{member-id}/profile/avatars/sets/{verified-set-id}/avatar.ext。现有 16th 的显式静态引用可提出设计候选；未确认的 3rd / graduated 集合不直接套模板，目标保持空。

七个未配对旧头像逐一保留（不并入 16th）：

| Legacy Key | Legacy bytes | Legacy ETag | Primary same-member comparator |
| --- | --- | --- | --- |
| photo/avatar/emma.jpg | 261435 | 031b41a035eb74cff6a832306cec4652 | [{"key":"photo/avatar/16th/emma.jpg","size":"173979","etag":"bd815dd42459a61dcba27488724d7c8c","etag_match":false,"size_match":false,"runtime_static_references":["src/content/members/emma.md:31"]}] |
| photo/avatar/mao.jpg | 223512 | 7cd56c59e871a95f40f4bf09ba265e8e | [{"key":"photo/avatar/16th/mao.jpg","size":"173894","etag":"64b447e620d76a4b911c87ae21a39124","etag_match":false,"size_match":false,"runtime_static_references":["src/content/members/mao.md:35"]}] |
| photo/avatar/nao.jpg | 235291 | 4725447aedd1d50db1c7252bc0ce1c96 | [{"key":"photo/avatar/16th/nao.jpg","size":"175641","etag":"b1448801be935c46d636bfe6b12b8e45","etag_match":false,"size_match":false,"runtime_static_references":["src/content/members/nao.md:31"]}] |
| photo/avatar/rino.jpg | 237011 | edf7662c12a4a359378ad6201c6fafda | [{"key":"photo/avatar/16th/rino.jpg","size":"175563","etag":"56648dc2e531e4aedd5fbce3a9e1bae9","etag_match":false,"size_match":false,"runtime_static_references":["src/content/members/rino.md:35"]}] |
| photo/avatar/sally.jpg | 207211 | c46169d57931e0dd3cacb34456f292e8 | [{"key":"photo/avatar/16th/sally.jpg","size":"174790","etag":"e617588f7b2abd30a1280daf9f4d67b0","etag_match":false,"size_match":false,"runtime_static_references":["src/content/members/sally.md:37"]}] |
| photo/avatar/satsuki.jpg | 236524 | 9e9426e09c25068733025c8f5297d859 | [{"key":"photo/avatar/16th/satsuki.jpg","size":"176927","etag":"848394a0a58af0cf7c0e614a25592274","etag_match":false,"size_match":false,"runtime_static_references":["src/content/members/satsuki.md:31"]}] |
| photo/avatar/uta.jpg | 229000 | 3ec88f605beef2b9007e15ab54aa421d | [{"key":"photo/avatar/16th/uta.jpg","size":"164982","etag":"75c45172ff2ab2273e7ccfd42643da91","etag_match":false,"size_match":false,"runtime_static_references":["src/content/members/uta.md:34"]}] |

## Official photos

单曲制服照与专辑公式照都归成员，分别关联真实 release ID；其他初次亮相/白裙/特定宣传照归 other，只有官方照字段及明确 photo.id 支持时才提出目标。路径模板见 naming 文档。9th-v1 和 9th-v2 是实际字段 ID，不改成同一个 9th.jpg；3rd_album.webp 的下划线可在有明确 photo.id=3rd-album 的新目标用连字符表达，但扩展名原样保留。

未来 registry 记录 member_id、photo_id、release_id（如已确认）、role、revision 和 usage。原内容中没有直接 release 外键的关系仍是设计推导：基于实际 officialPhotos.id/label 与已存在发行记录匹配，需审查确认，不只靠原 filename。跨成员/跨期照片不互作缺图替代；用于多个页面仍引用同一个资源。

### Mina 五条

| Old reference | Existing primary candidate | Current source | Verification |
| --- | --- | --- | --- |
| photo/mina/2nd-album.jpg | members/mina/official-photos/albums/2nd-album.jpg | src/content/members/mina.md:38 | METADATA_MATCH_ONLY_BINARY_UNVERIFIED |
| photo/mina/11th.jpg | members/mina/official-photos/singles/11th.jpg | src/content/members/mina.md:41 | METADATA_MATCH_ONLY_BINARY_UNVERIFIED |
| photo/mina/10th.webp | members/mina/official-photos/singles/10th.webp | src/content/members/mina.md:44 | METADATA_MATCH_ONLY_BINARY_UNVERIFIED |
| photo/mina/9th-2.jpg | members/mina/official-photos/singles/9th-v2.jpg | src/content/members/mina.md:47 | METADATA_MATCH_ONLY_BINARY_UNVERIFIED |
| photo/mina/9th.jpg | members/mina/official-photos/singles/9th.jpg | src/content/members/mina.md:50 | METADATA_MATCH_ONLY_BINARY_UNVERIFIED |

这些现有主桶路径已经是候选 canonical 绑定，KEEP_EXISTING；不为统一新模板再次改 Key。未来身份确认后推荐让引用复用既有 canonical 路径，但本阶段不修改 Markdown。Mina 旧桶原 Key 仍是 LEGACY_PRESERVE，不能把元数据相符当作已经迁移完成或可删旧文件。

## 声音样本和成员视频

Chiharu 的 hibiki、Uta 的 dialogue、Moe 的 general、Sally 的 current 都是现有 voiceSampleSets.id，而不是本次新造的名字。归属归 Members；其中 current/new 明显是可变选择标签，不能自动成为长期历史版本。Sally 13 个样本在本次映射留空新 Key，等待来源、稳定集合与片段身份确认；没有把 ENG1 机械改名后当成完成版本设计。

sample.id 当前未定义，只有 title/src/duration；CMS 应在真实导入时生成 asset_id，保留原标题、原 src、显示序号、语言与 source attribution。已有 field locator 可以追踪当前条目，但不冒称已存在 UUID。Chiharu hibiki、Uta dialogue 等明确 src 的设计候选保留来源片段标识；将来如果有不同内容修订，建立 revision，不覆盖旧样本。

Nagomi 当前 voice sample 直接指向 files.zzzhxxx.top；R2 的同名路径未必就是当前资产，不猜映射。FREE TALK 六个有成员正文精确引用，归属可先归 Members/videos，但没有稳定 clip ID 或确认的 Program/series，目标留空；无明确引用的 kawase_uta.ts 不能仅凭名字配给 Uta，继续 Unknown。

## 签名

src/lib/signatures.ts 读取本地 src/assets/members/*.svg；例如 sally-sign.svg 与 R2 assets/sally-sig.svg 是不同来源和位置。R2 版本若在旧成员文档中有对应上下文，可分类 Members/profile/signatures，但仍缺版本/来源对应关系，保持空目标。不自动上传本地签名，不合并字节未证实的签名；Uta 的 -sig 与 -sig2 也不是同一个 revision 的已证明关系。

## 本地缺图来源的重新确认

下列 23 个真实旧站 JPEG 在本阶段重新检查可访问性并复核 SHA-256；不是从旧绝对路径假设存在。当前仍不上传，也不改引用；还需 H03 的身份、来源与恢复方案审查。

| Triage ID | Old Key | Existing local source | Bytes | Verified SHA-256 |
| --- | --- | --- | --- | --- |
| M004 | photo/emma/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/emma/9th-2.jpg | 671411 | 5db27118538f5e5e73937269ba02155bfd2fd271f3d7872279447539f83ce197 |
| M005 | photo/emma/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/emma/9th.jpg | 574789 | 27d1e32c596afe5c9f2b6efebe841ee79bc3ed7d00196cf892d0719378efc093 |
| M009 | photo/luna/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/luna/9th-2.jpg | 773798 | 673924228712f448f0fe3ab0806b7fcecf278663a687a9aa242dc5e8abb53a22 |
| M010 | photo/luna/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/luna/9th.jpg | 677512 | efd5d5b02b38e582ccd02fc705cc06a7af010199695e8d79e386c5b5d6582d3b |
| M014 | photo/mao/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/mao/9th-2.jpg | 691476 | 2eed3e4787aa895893214306ec3d6d4aad9b3fb110695d2dc73abe1297236f82 |
| M015 | photo/mao/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/mao/9th.jpg | 699673 | e0bc637d46f84ea714661a28e8b3a5369c96ab4ed42f5a1362f88e943b83204f |
| M031 | photo/moe/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/9th-2.jpg | 685121 | 6da3a08f8477303ae65b141f6d9e166a8154e47e1a078e1400fea28fde1969a4 |
| M032 | photo/moe/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/9th.jpg | 622828 | f78a6db1f3eace57cdfb50adda30abde911f0604cf78cdb8635533e969f4baa4 |
| M033 | photo/moe/8th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/8th.jpg | 494276 | feb47d4c7ebdc6b20606bc3cf9da0c6e1b74ea8522d6559f3fda4fc3e747b00c |
| M034 | photo/moe/1st-album.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/1st-album.jpg | 373621 | 7d1ea09f9d251046109059d4f90b0daa3c2e676f40dc26f3d4ac576126569455 |
| M035 | photo/moe/7th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/7th.jpg | 586483 | dff34e2175f827867daeed31c3d5be6c70fe5566069c093d6ff85958d1a1e74d |
| M036 | photo/moe/6th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/6th.jpg | 119454 | 6d3eb55e459d304ae517e2155c62ebd8cf9f03f6be38758952564622d65e2d59 |
| M037 | photo/moe/5th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/5th.jpg | 254670 | 479838fa15a2284e6961d35edb686ce6b112889315511ed99cb9222c2e27b039 |
| M038 | photo/moe/4th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/4th.jpg | 64529 | 26faad58b1dfc337185614e69dd12c5390dcb50476b9e3005d53862c32d0c60a |
| M039 | photo/moe/3rd.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/3rd.jpg | 94871 | 85e178d783891895be9f18d36769918ba4a61ca67d5cf449b467d678a02894eb |
| M040 | photo/moe/2nd.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/2nd.jpg | 86228 | 2af9625d653e8d9c8dd3cb30516e423c1691f74e035579585eef8cbd0b65abc0 |
| M041 | photo/moe/1st.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/1st.jpg | 232684 | a0b6e6f880460f814d4537732edd30fc3f7475f2d4c860a031211952efe9c432 |
| M045 | photo/nao/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/nao/9th-2.jpg | 693833 | 8d80f242a5ae7dcf023ff98ff5fd4c7abd644949ef2c1caa736203a4091bd42f |
| M046 | photo/nao/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/nao/9th.jpg | 638353 | 16c5dc03a4069d43be24540e97030cc7e6833c0b5f54332591445636704b93c9 |
| M050 | photo/rino/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/rino/9th-2.jpg | 764142 | 3c6eb9e2e748293cd7ee9f6a870912a3db099868c7b0d2d78a8399224f6f47bd |
| M051 | photo/rino/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/rino/9th.jpg | 640378 | b54ca9eea775636d5e913381a52b02ca81eea538e145ac720dc15738c814f9d6 |
| M056 | photo/satsuki/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/satsuki/9th-2.jpg | 633133 | a64cd0037be371042c67eadf333f3f76008363e093dd2da2b6e1d209a1853018 |
| M057 | photo/satsuki/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/satsuki/9th.jpg | 655035 | 7b4fd1ff34ba117d0d8a1df758b001c2c55944e5cdefb97bd99b1960c2427a28 |
