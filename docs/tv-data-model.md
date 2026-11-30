# TV 节目、季与剧集

## 文件与实体

| Collection | 目录 | 内容 | 页面 |
| --- | --- | --- | --- |
| tvPrograms | src/content/tv/programs/*.md | 独立节目 | /tv/{program}/ |
| tvSeasons | src/content/tv/seasons/*.md | 节目内有依据的正式分期 | /tv/{program}/episodes/?season={season} |
| tvEpisodes | src/content/tv/episodes/*.md | 单集内容 | /tv/{program}/episodes/#episode-{episode} |
| tvPeople | src/content/tv/people/*.yaml | 共享外部人物姓名 | 无详情页 |

文件名即稳定 ID，只接受小写字母、数字和连字符。发布后不因标题、播出日期或集数修正而更改 ID。Season 与 Episode 通过显式 program 字段归属节目，Episode 可另填 season；Program 不重复维护子实体 ID 列表。

分别存储方便静态构建和未来 CMS 单独编辑一集，也避免每次修改分集都重写整个节目文件。代价是需要跨文件校验，统一由 `src/lib/tv.ts` 的 `assertTVReferences` 处理；`tv-content.ts` 在每类 TV 路由生成时加载资料并执行校验。没有数据库或额外依赖。

`tv-schema.ts` 定义字段，`tv.ts` 负责纯数据校验、排序、标题降级、身份展示、精简搜索索引与浏览状态。没有改动其他模块的数据模型或资料。

## Program

必填：`titleJa`、`summary`、`startDate`、`status`、`format`。

可选：`titleZh`、`endDate`、`defaultPresentation`、`broadcasters`、`officialUrl`、`image`、`logo`、`broadcastSchedules`、`staff`、`relatedPrograms`、`hosts`、`regulars`、`references`。数组未填默认为空。

- status：airing、ended、hiatus、announced、unknown。
- format：character-led、member-led、mixed，描述整个节目定位。
- defaultPresentation：描述主要出演主体的一般表现形式，不作为每集或每个人的自动默认值。保留数据，不在节目资料框中单列「主要出镜」，避免与节目形式及简介重复。
- image：节目代表海报的 R2 相对路径，供 TV Index 和详情页 Infobox 使用；未填写时不输出空图片框。
- logo：独立的节目标志 R2 相对路径，复用 resourcePath 校验；只在详情页主内容区顶部使用，不充当海报。Logo 居中、保持原始比例，语义 H1 保留节目名；加载失败显示文字标题。暗色主题仅对显示做对比适配，不修改 R2 原始 SVG。
- broadcastSchedules：可选数组，每项为 broadcasters 数组、weekday 整数 1–7（周一到周日）、startTime、可选 endTime、timeZone（默认 Asia/Tokyo）以及可选 startDate/endDate。时段支持日式 24–29 点记法；日期范围必须有序，不根据节目状态推测新的时刻表。已完结节目明确标为历史安排。
- staff：可选 `{ role, names: string[] }` 数组，按职务组织姓名，名单不能为空；页面使用紧凑字段列表，制作人员默认折叠。
- relatedPrograms：无方向的浏览关联，不表示续作、正式系列层级或播出先后。只显示该节目显式填写的目标，目标必须存在，不能指向自己。
- hosts 与 regulars：节目级信息，绝不自动复制到分集 appearances。资料框中的紧凑列表只展示姓名，Member 保留真实成员链接；不在姓名下重复身份类型、职责或出镜方式，原数据继续保留。
- references：`{ label, url }`，HTTP/HTTPS 链接；与 officialUrl 合并去重后集中放在页面参考资料区。

资料框中的播出平台只列尚未出现在播出安排中的平台；没有播出安排时仍完整显示平台列表。制作人员使用原生 details/summary，summary 采用 14px 图标与文字，复用 coss Button 的 ghost / xl 尺寸及粗指针点击区域，保留键盘与无 JavaScript 展开行为。「本页目录」提供「节目资料」入口，指向资料框顶部并留出吸顶导航空间；手机仍按正文、参考资料、资料框的既有顺序阅读。

## Season 与编号

Season 必填 `program`、`title`、`startDate`；可选 `number`、`endDate`、`summary`、`extras`、`references`。同一节目的明确季度编号不能重复，开始/结束日期必须有序并位于节目播出范围内。季度日期描述常规播出窗口，明确的 special 可在该窗口之外；普通集仍需处于窗口内。

没有官方分期就不建 Season。《検算中》的分集直接归属 Program。年份不自动变成季度；特别篇可不归属 Season，也可在有依据时填写 season。

Episode 的 `number` 是节目整体的明确编号，`seasonNumber` 是季度内部编号，二者不互相计算。`seasonNumber` 必须有 season。同一节目整体编号、同一季度内部编号分别校验唯一性。官方只有季度编号时，只填写 seasonNumber，不自行累计通算集数。

`numberLabel` 保留官方显示形式，如「第1回」「#1」「新春SP」，不作为排序键。没有官方独立标题时省略 titleJa，显示名依次取 titleJa、titleZh、numberLabel、明确集数、SP、播出日期，生成名称不写回官方标题字段。

## 无日期番外与界面名称

2026-11-11 更新：UI 统一使用「剧集」「季」「类型」「常规回」「SP」，有明确编号的季统一显示「第一季」至「第五季」。官方节目名、剧集标题与来源原文继续保留；Season.title 不因界面翻译改写。

`Season.extras` 默认为空数组，每条必填 `id`、`title`、非空 `media` 数组。media 复用 Episode 的媒体契约。id 使用稳定 slug，并与所有 Episode、其他番外 ID 一起校验唯一性；没有日期的番外不创建虚假的 Episode、播出日期或官方回数。

`programEpisodeListing` 将有日期的 Episode 与各季 extras 合并为展示条目。每季先按既有规则展示有日期剧集，再依 extras 的资料顺序展示番外；未分季剧集最后显示。番外支持同一套季、类型、搜索、刷新与浏览历史，卡片省略日期。Episode.airDate 仍为必填，数据类型 regular / special 不变，extra 仅属于合并后的展示类型。

《計算中》第一季 4 条番外、第五季 5 条幕后视频均归入「番外」，原始标题及 9 个 Bilibili 地址保持不变。合并后共 284 条：273 常规回、2 SP、9 番外；各季显示数量为 82 / 41 / 52 / 51 / 58。旧迁移统计中的 275 条有日期剧集仍然成立。

番外主锚点为 `episode-{id}`，同时保留旧 `season-{season}-content-{id}` 锚点。两者均能解除冲突筛选、选中对应季并聚焦卡片；没有新增番外详情路由。历史验收记录保留当时的数量与布局，当前行为以本节及浏览与页面章节为准。

本轮验收：90 项测试通过，Astro 检查 0 errors / 0 warnings，保留 4 条既有 hints；476 页构建及 9146 条内部链接检查通过。Ego Lite 核对全部季与类型数量、搜索与空状态、刷新、新旧番外锚点、重复节目页到季筛选跳转及前进后退；其他两档节目仍为 3 / 2 条且不显示番外选项。1512px 桌面和 390px 手机无横向溢出，元数据与字段图标均为 14px；亮暗主题可读，番外卡片同组等高。禁用 JavaScript 后仍输出全部 284 张卡片和旧锚点，调试期间无浏览器脚本错误。

## Episode

必填：`program`、`airDate`。

可选：`season`、`kind`、`number`、`seasonNumber`、`numberLabel`、`titleJa`、`titleZh`、`airTime`、`timeZone`、`duration`、`summary`、`appearanceCoverage`、`appearances`、`segments`、`media`、`relatedEntities`、`references`。

- kind：regular 或 special，默认 regular。
- airDate：采用资料所载的首播日期，日期必须用引号写成 YYYY-MM-DD，避免 Markdown YAML 将日期解析为 Date。
- airTime：可省略，支持 HH:mm 广播时刻含 24–29 时；timeZone 默认 Asia/Tokyo，页面显示「日本时间」。广播时段不等于节目内容时长，不能用半小时播出时段猜 duration。
- duration：有依据时填写 mm:ss 或 hh:mm:ss。
- summary 和 Markdown 正文可共同承载简介及长篇内容；不要重复填写同一段介绍。
- appearanceCoverage：unknown、partial、complete。默认 unknown，名单未知时留空 appearances。已知部分出演者时明确设 partial；页面显示「以下为部分出演者」。只有确实核实完整名单时才用 complete。
- segments：轻量的 `{ title, summary? }` 数组，无独立页面。
- media：`{ label, url, kind, availability? }`；kind 为 official-video 或 watch，availability 为 available、unavailable 或 unknown。unknown 保留视频页面入口而不宣称可播放。未填时无播放器；下架资源保留说明而不输出可点击入口。不会根据标题寻找或拼接视频地址。
- relatedEntities：可选的 `{ type: song | live-event, ref }`，校验真实目标存在后才生成链接。这里关联的是作品或活动，不能填写 Song Version 或据此判断录音归属。

## 身份与出镜方式

每条 appearance 为：

```yaml
subject:
  type: member
  ref: nagomi
presentation: live-action
role: guest
```

subject 与 presentation 是两条独立轴：

| subject.type | 身份字段 | 导航 |
| --- | --- | --- |
| member | 可靠 ref 指向 Member；没有可靠 ref 时可单独填写 name | 只对存在的 Member 生成 /member/{id}/ |
| character | 必填独立稳定 ref 与角色 name | 暂无 Character Detail，不生成链接 |
| person | ref 指向 tvPeople；单次嘉宾也可仅填 name | 不强制加入 Member，无通用人物详情页 |

presentation 可为 virtual、live-action、animation、voice、still-image、mixed；资料不能确定时省略，不按身份或节目类型推断。role 可为 host、regular、guest、special、participant；同样可以省略，不按列表顺序推断。

因此现实人物相田周二可以在《計算中》以 live-action 出镜，在《検算中》以 animation 出镜，二者仍引用同一个 tvPeople 记录。角色滝川みう属于 character，不会因为声优为西條和而新增 member 出演。模型不导入成员的 characterRole，不依据姓名相似度合并实体，也不从声优关系生成出演关系。

示例中的出镜方式和角色仅演示结构，不构成某一真实分集的出演声明。

## 本次真实资料范围与依据

节目级资料优先使用官方年表、BS11 节目介绍、Sony Music 与 ANIPLEX 的正式公告；具体出演只取官方分集简介中能够确认的部分。播出日期补充使用 WEBザテレビジョン 与历史节目日程档案。原 Wiki 中已核实的第三方字幕观看地址使用 watch 类型，绝不标为 official-video。

| Program | 季度样板 | Episode ID | 内容与出演依据 |
| --- | --- | --- | --- |
| keisanchu | keisanchu-season-2 | keisanchu-s2-001 | BS11：企划提案，佐藤麗華、戸田ジュン、丸山あかね、滝川みう、柊つぼみ及相田周二 |
| keisanchu | keisanchu-season-3 | keisanchu-s3-001 | BS11：偶像讲座与三四郎；未确认讲师姓名，未填写嘉宾身份 |
| kenzanchu | 无 | kenzanchu-001 | BS11：宮瀬玲奈、海乃るり、帆風千春的挑战及三四郎 |
| kenzanchu | 无 | kenzanchu-002 | BS11：天城サリー、涼花萌、白沢かなえ、西條和 |
| keisangai | keisangai-season-1 | keisangai-s1-001 | BS11：成员他己介绍，麻丘真央、月城咲舞与小宮浩信 |
| keisangai | keisangai-season-1 | keisangai-s1-002 | BS11：西條和、望月りの、涼花萌与河瀬詩 |
| keisangai | keisangai-season-2 | keisangai-s2-001 | BS11：班级报纸，相川奈央、天城サリー、西條和、麻丘真央与椎名桜月 |

来源链接也保存在相应内容文件中，主要依据：

- [22/7 官方年表](https://nanabunnonijyuuni-mobile.com/s/n110/page/official_about)：計算中、検算中及計算中第二、第三季首播日期。
- [Sony Music 首播公告](https://prtimes.jp/main/html/rd/p/000001461.000013546.html)：計算中定位、角色与主持人。
- [BS11 計算中第二季](https://www.bs11.jp/anime/227keisanchu-2/)：角色出镜与实拍主持人；[第1回](https://www.bs11.jp/lineup/2020/04/-2272-1.html)提供具体企划参与者。
- [BS11 検算中](https://www.bs11.jp/anime/227-kenzan/)及[ANIPLEX 公告](https://prtimes.jp/main/html/rd/p/000002900.000016356.html)：成员实拍、主持人动画形态及完结信息。
- [BS11 計算外第一季](https://www.bs11.jp/anime/227keisangai/)、[第二季](https://www.bs11.jp/anime/227keisangai-s2/)、[第三季](https://www.bs11.jp/anime/227keisangai-s3/)：成员本人、三四郎及正式季度划分。
- [WEBザテレビジョン 計算外历史节目单](https://thetv.jp/program/0001045719/plot/p3/)：首播及早期分集日期；[第二季首集日期](https://thetv.jp/program/0001045719/51/)。
- [WEBザテレビジョン 計算中节目单](https://thetv.jp/program/0001029625/)：最终播出日期；[検算中日程档案](https://cal.syoboi.jp/tid/5904/time)：第二集日期。

所有样板均为 partial 名单，没有声称包含所有实际出演者。样板未填写未经核实的时长、图片或官方分集观看地址；季度结束日期资料不足时省略，不能将已收录的最后一集日期当作完结日期。最初仅录入以上样板；2026-11-07 已完成旧站《計算中》五季的 275 条有日期分集与特番，以及 9 条无日期视频迁移，详见 [全量迁移记录](./migration/keisanchu-report.md)。

## 浏览与页面

- `/tv/`：节目卡片仅显示名称、首播与状态；可选代表图片，没有类别与简介。
- `/tv/{program}/`：复用 WikiArticleLayout、ContextNav、Infobox、FloatingTOC；主内容保留简介、季度或分集入口和参考资料，主持人、常驻、播出安排、制作人员与相关节目集中到 Infobox。两个及以上季度时展示全部已收录季度的 `SeasonCards` / `SeasonCard`；零或一个季度时仍从第一集开始展示前四张 `EpisodeCards` / `EpisodeCard`。两种展示均保留浏览全部分集入口。
- `/tv/{program}/episodes/`：唯一正式分集浏览入口。SSR 输出该节目的全部分集卡片，不分页、不为每集创建 React Island。客户端只切换现有节点的 hidden，不重建或重新排序卡片。
- `/tv/{program}/episodes/{episode}/`：轻量静态兼容页，meta refresh、location.replace 和可点击兜底链接均指向具体卡片。没有独立单集文章、Infobox 或 TOC。Cloudflare Pages 直接托管 HTML 即可，无运行时服务。
- `/tv/{program}/seasons/{season}/`：同样仅跳转到 `episodes/?season={season}`，不是正式季度详情页。本次旧数据只有第一页，不存在已经生成的后续分页 URL；删除旧分页生成器。
- 默认按季度顺序分组；同季依次按首播日期、显式播出时刻、本季编号、稳定 ID 升序。未分季条目放在各季之后，无季度节目直接按播出顺序。相同日期、跨季度、重复的季度内编号不会合并 Episode。

`SeasonCard` 复用 coss Card / CardPanel 的表面与分集卡片的紧凑间距，标题为 16px、20px 行高，始终预留两行；有明确季编号时显示「第一季」「第二季」等中文名称，否则显示现有季名称。字段图标与文字均为 14px，集数显示为「78 集」；数值来自当前季实际展示的剧集条目，包含常规回、SP 与番外，不推断官方总集数。日期仅使用 Season 明确填写的值，不从最后一集推断结束日期；没有结束日期时只显示开始日期。整卡使用原生链接，目标通过既有 `seasonHref` 生成 `/tv/{program}/episodes/?season={season}`，不含外部平台入口、嵌套链接或客户端 Island；分集浏览器继续处理查询参数及浏览历史。网格桌面最多两列，手机单列，同组卡片等高；未分季条目仍可从浏览全部分集进入。

2026-11-11 验收：Ego Lite 检查三档节目在 1440px、768px、390px 的亮暗主题，共 18 种状态；季度卡片实测等高 122px、标题 16px、元数据及字段图标 14px，没有横向溢出、外部平台入口或嵌套链接。逐张点击《計算中》五季与《計算外》两季，筛选后的分集数分别为 78/41/52/51/53 与 2/1，所有可见分集均属于目标季度；刷新、前进后退、键盘 Enter 与手机触摸跳转通过。

浏览器验收同时修复了 EpisodeBrowser 的 ClientRouter 生命周期问题：跨页返回时不在其他路由上重写分集 URL；元素在目标地址提交前连接时，通过 `astro:after-swap` 重新同步季度参数，避免第二次从节目页进入时仍显示全部分集。89 项现有测试、Astro 检查与 476 页构建通过，9146 条内部链接无失败；新增组件已纳入 UI 规则清单，没有新增测试或依赖。

`EpisodeCard` 使用三层纵向目录布局：顶部为统一 14px 的 Season 与正式回数，分别搭配 14px 的 Lucide Layers 与 Hash 字段图标，以短竖线分隔；中间为 16px 标题，最多两行并始终预留两行；底部日期靠左，平台图标靠右，垂直居中。季名称来自现有引用，有明确 number 时显示「第一季」「第二季」等，否则保留正式分期名称；未分季就只显示回数。每张卡片独立展示 Season，包括选定季度、搜索结果及 Program 预览。无正式标题时保留空的两行区域，不重复回数或编造标题。Coss CardPanel 撑满卡片，底部自动贴齐，同组卡片等高；日期采用 14px Lucide 图标，底部沿用 Coss 图标控件的尺寸。列表仍按季度分组，选中具体季度后隐藏分组标题，搜索产生的空组也会隐藏。

外部媒体采用独立、并排的纯图标链接，沿用 Coss icon size 与 ghost 样式。Bilibili 与 YouTube 使用现有 simple-icons 的官方路径；悬停或键盘聚焦时，图标分别使用该包提供的品牌蓝色与红色，默认保持中性色；品牌色图标和按钮背景共用一个透明度层，以 220ms 的缓入缓出同步淡入淡出；默认中性图标保留在底层，键盘焦点环即时显示，并遵守减少动态效果设置。未知平台用 Lucide ExternalLink。不新增依赖，不改 Media Schema 或 YAML。`tv-media.ts` 只通过解析后的 hostname 与显式域名白名单识别平台，不看 label 或 URL 子串；URL 与分 P 参数保持原样。available 的名称使用「观看」，unknown 使用「视频页面」，unavailable 不输出链接；无链接不渲染空按钮。同平台多个链接的原 label 以及顺序编号进入原生 Tooltip 和 aria-label，保留各自独立地址；品牌 SVG 对屏幕阅读器隐藏。所有卡片服务端渲染，不为平台图标建立 Island。

卡片只显示已有 Season、集数、标题、日期与可用的视频入口，不再渲染「本期资料」展开区。简介、出演、企划、正文和参考资料仍保留在 Episode 内容文件中；不删除已迁移的数据。季的日期、简介、正文和来源继续保存在内容文件中，但剧集页不再渲染底部「播出资料」栏目。原栏目中的无日期视频改用 Season.extras 结构化存储，并作为番外卡片并入主列表。


### Switcher、搜索与状态

剧集页侧栏以「电视节目」为导航标题，节目名作为可返回介绍页的父级链接，「剧集」在其下缩进并以 `aria-current="page"` 标记当前页；细竖线区分父子层级。手机折叠栏直接显示当前节目名与「剧集」，展开后沿用相同层级。`ContextNav.parent` 为可选参数，其他页面继续使用原有平级或分组导航。

2026-11-12 更新：节目页「浏览全部剧集」使用 coss outline 按钮外观，保留原生链接、键盘 Enter 导航及 coss 焦点环。剧集页的季与类型切换器增加滑动底块，使用本站 normal 时长 170ms 与 ease-out-subtle 曲线；快速切换从当前可见位置继续，ResizeObserver 在换行、字体或视口尺寸变化后重新定位。首次进入、URL 状态恢复和减少动态效果模式直接定位；离开页面时取消动画并清理观察器。保留原生单选、筛选逻辑与现有 ClientRouter 生命周期。

季度与类型采用项目已有 `segmented-control.ts` 的 Coss 样式与尺寸，使用原生单选输入和 fieldset/legend 表达选中状态；沿用 Song Index 的无 Island 渐进增强模式。Tab 和方向键使用浏览器原生行为，焦点环落在对应的圆角标签上。没有季度的节目不显示季度控件；仅一季则提供全部和该季；有未分季的集数则提供「其他剧集」。控件可换行，不让多季度产生手机横向溢出。

精简 JSON 索引包含 id、season、kind、搜索文本与番外的可选旧锚点 aliases；文本取明确编号、显示编号、日中标题、简介、企划名称，不包含 Markdown 全文、出演名单或声优推断。使用 Unicode NFKC、日文 locale 的大小写归一化和空白分词；多个词共同匹配，季度、搜索、类型三者为 AND。类型为 all / regular / special / extra，界面显示「全部 / 常规回 / SP / 番外」；只有包含番外内容的节目才显示「番外」选项。无结果提供清除入口；空档案提供返回节目链接。

URL 的 `season`、`q`、`type` 保存浏览状态。季度/类型/重置新增历史项，逐字输入替换当前历史项，避免每个字产生一条记录。人工筛选清掉旧分集 hash，刷新后不会被失效的旧定位强行恢复。无效参数自然回退到全部。

卡片不再生成分集链接操作；为兼容既有地址，继续保留旧路由使用的锚点。兼容地址示例：`/tv/keisanchu/episodes/#episode-keisanchu-s2-001`。初次进入、刷新、hashchange 和 popstate 均根据稳定 ID 找到卡片，选中其季度，只解除与目标冲突的搜索与类型条件，再显示、滚动、聚焦卡片。`scroll-margin-top: 6rem` 留出吸顶头部空间；使用即时滚动，无强制平滑动画。不认识的 ID 显示简洁提示和浏览全部入口。JS 禁用时不显示无效的筛选表单，全部卡片和原生折叠、观看链接仍可用，浏览器原生锚点可定位。

### 观看链接核实记录

分集浏览器初版仅迁移三个已有样板集的链接；后续《計算中》全量数据与检查记录见上方全量迁移记录。核对日期：2026-11-06，使用 ego-browser 检查实际页面、标题、单一分 P、时长和播放器加载状态，并与旧 Wiki 的节目/季度/播出日及 BS11 内容简介交叉对应。没有仅凭视频名称推断出演名单。

| Episode ID | 旧 Wiki 文件与行 | 视频 | 核实结果 |
| --- | --- | --- | --- |
| keisanchu-s2-001 | docs/keisanchu/season2.md:49 | [BV1EZ4y1x724](https://www.bilibili.com/video/BV1EZ4y1x724) | 第二季 ep01，2020.04.04，企划发表战；单 P 1441 秒，播放器 readyState 4 |
| kenzanchu-001 | docs/kensanchu/kensanchu.md:48 | [BV1yA411H7q2](https://www.bilibili.com/video/BV1yA411H7q2) | ep01，2021.1.9，成员资料介绍；单 P 1441 秒，播放器 readyState 4，页面提示登录后观看 |
| keisangai-s1-001 | docs/keisangai/season1.md:56 | [BV19J4m1J7Kj](https://www.bilibili.com/video/BV19J4m1J7Kj) | S1#01，成员他己介绍第一期；单 P 1441 秒，播放器 readyState 4 |

旧仓库位于 `/Users/astral/Desktop/Projects/227WiKi`，可访问。上传者分别为 227中文应援站、227中文应援站、椛島光单推人，均不是节目官方入口。当前资料支持这些是指定完整分集的字幕页面，非剪辑、合集首页或搜索结果；本次未从头到尾观看，也不承诺平台日后可用性、地域及登录条件。页面失效后将 availability 改为 unavailable；尚不能核实的其他样板不填写 media。未找到同一集可核实的第二个平台，正式数据不添加虚构平台。

## 后续迁移格式

先创建 Program，再按官方依据创建 Season，最后为每集单独创建 Markdown。没有官方 Season 就省略 season。

```yaml
---
program: keisanchu
season: keisanchu-season-2
seasonNumber: 1
numberLabel: 第1回
airDate: "2020-04-04"
appearanceCoverage: partial
media:
  - label: Bilibili 字幕版
    url: https://www.bilibili.com/video/BV1EZ4y1x724
    kind: watch
    availability: available
appearances:
  - subject:
      type: character
      ref: takigawa-miu
      name: 滝川みう
    presentation: virtual
references:
  - label: BS11 第1回简介
    url: https://www.bs11.jp/lineup/2020/04/-2272-1.html
---
```

文件名使用 `keisanchu-s2-001.md`，其 ID 同时决定卡片锚点和旧 URL 兼容入口。以上是已收录样板的部分字段，用于说明可验证角色信息与观看地址的写法。批量迁移时逐项核对节目、季度、集数、日期和出演身份；不能以常驻名单、声优对应关系、公开视频标题或粉丝表格直接补齐名单。日期使用带引号字符串；不重复填写从 Member 或 tvPeople 已能解析的姓名。引用错误会阻止构建。每条 media 只属于当前文件的 Episode，不按同号、同名自动复制；多个平台分别列出，标明真实平台名称。只有正式官方视频才用 official-video；有标题依据才填 titleJa/titleZh，否则保持空。不要将长正文复制进搜索字段。

## 验证与扩展边界

自动化保留身份、引用、排序与真实样板等业务契约测试，删除已失效的分页和相邻详情导航测试；用两组必要回归覆盖组合筛选、Unicode 搜索、状态往返、重复季度编号的独立身份和深链接解除冲突。没有 HTML/CSS 快照或新测试框架。全站链接检查继续执行，并核对每个 Episode 只有一个浏览器卡片锚点，以及所有旧 Episode/Season 地址的跳转目标。

实际浏览器验收使用 ego-browser：三个真实节目的分集和 Program 预览跳转；季度切换保留搜索、三条件组合、无结果/清除；真实观看入口和资料展开；深链接、刷新、hash 变化、前进后退及旧 URL；未知 ID；390px 与桌面多列、亮暗主题、键盘焦点；禁用 JS 后全部 SSR 卡片、锚点和静态旧路由跳转。

特别篇、中文/日文长标题、多平台、下架平台、单季/空季度/未分季和 400 集规模通过临时的开发专用隔离样板验收，结束后移除样板路由，不发布虚构资料。400 张卡片筛选一次实测约 1.4ms，节点身份保持不变；精简搜索 JSON 约 60KB。这只是本机验收数据，不是对所有设备的性能保证。当前季资料不再单独展开，同组卡片保持固定结构和协调高度。

最终验证：`npm run check` 0 errors / warnings / hints；`npm run test` 66 项通过；`npm run build` 201 页，含 18 个 TV 静态地址；`npm run check:links` 8664 个内部链接、0 失败；`git diff --check` 通过。浏览器专用脚本构建后内联约 3.94KB，没有 Episode React Island。今后更多分集仍按一集一份 Markdown 添加，不需要改变 Program/Season/Episode 关系；HTML 全量输出、客户端 O(n) 筛选、无卡片 Island。若将来正文很长，应评估 HTML 体积；任何懒加载或虚拟化都必须继续保证稳定分集锚点和无 JS 基础访问。

Radio 可以参考稳定 ID、父子引用、部分出演名单、来源和精简 DOM 筛选。现有元数据、布局与导航组件可复用；TV 的节目视觉形式、广播时段、视频字段与季度结构不应强制套用到电台、播客和音频节目，本次不引入通用媒体抽象层。

## Program Detail 布局与资源验收

新增 ProgramHeader 与 ProgramInfobox 供三档节目共用。AppearanceList 的 compact 为可选模式，使用语义列表只展示姓名；非紧凑模式仍保留身份、职责与出镜方式。WikiArticleLayout 的 infoboxPlacement 默认为 before-content，TV 显式选择 after-content：桌面仍在右列，手机的 DOM 与阅读顺序均为标题、导航、正文、资料。Infobox 的 scroll 默认 panel，其他模块仍用原 sticky 与内部滚动；TV 选择 page，资料随页面自然滚动，不制造长资料的嵌套滚动条。

《計算中》已有正文的播出安排与五组制作人员完整转入结构化字段；来源仍保留于 references。没有新增未经确认的常驻名单。旧 Wiki 原文是历史安排，未将其描述为目前仍在播出。

Logo 原始来源为 https://227wiki.eu.org/assets/keisanchu.svg，原始 viewBox 为 0 0 1718 837，9,178 字节，不包含脚本或外部引用。最终 canonical R2 Key 为 `programs/keisanchu/logo.svg`，SHA-256 为 `82abb33bc870a9996789cacea49eae0c7a1e8341d60f56fd66cd8b4878b47330`。此前的 `photo/tv/keisanchu/keisanchu.svg` 与 `photo/tv/keisanchu/logo.svg` 均为相同内容的旧 Key，迁移完成后已清理。

正式海报现已存放于 canonical R2 Key `programs/keisanchu/poster.jpg`，尺寸 454,085 字节，Content-Type 为 `image/jpeg`，SHA-256 为 `011bba7f27745e5aaf5615825fefccc08e33cbbc017ab78c43275d91a81be5f2`。旧 Key `photo/tv/keisanchu/poster.jpg` 与 canonical 对象内容完全相同，迁移完成后已清理。正式 Program 的 image 字段指向 canonical Poster；开发专用几何样板仍不发布。
Logo SHA-256：`82abb33bc870a9996789cacea49eae0c7a1e8341d60f56fd66cd8b4878b47330`。

本轮验收覆盖 1512px、1280px、390px 亮暗主题，H1 的无障碍名称为节目正式名，Logo 居中且保持比例；展开制作人员后 Infobox 仍为页面自然滚动。隔离样板的海报为 1200×674 几何测试图，实测上、左、右内缩均为 12px，内圆角 5px，object-fit 为 contain；常驻 Member 链接可进入真实成员页，Logo 失败可显示文字标题。该样板路由已删除。另两档节目、全部分集入口、组合搜索与旧 Deep Link 均通过实际浏览器检查。
