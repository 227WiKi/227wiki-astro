# Radio 广播档案：当前实现

## 2026-11-15 人物字段重构

依据 `../227wiki/docs/radio/*/index.md` 原表列名重新核对后，Episode 的人物统一放在 `cast` 下，角色只按原表文字填写：

| 字段 | 页面名称 | 何时使用 |
| --- | --- | --- |
| `cast.hosts` | 主持 | 原表明确写“主持”（Plus 全部 148 回） |
| `cast.substitutes` | 代班主持 | 原表写“代班”（THE CATCH 第44回） |
| `cast.guests` | 嘉宾 | 原表写“嘉宾”（Plus 前74回、くらてん、THE CATCH 常规回） |
| `cast.performers` | 出演 | 原表只写“出演成员”，未区分主持与嘉宾（原版、ナナニジRADIO、THE CATCH 特别节目） |
| `cast.note` | 出演 | “全体成员”等集合描述，不展开为名单 |

替换旧的 `hosts`/`guests`/`participants`/`participantNote` 四个平级字段。旧模型同一来源列出现两种写法：原版第1回写成 `hosts`、第39/40回写成 `participants`，现统一为 `cast.performers`；THE CATCH 第44回原写成正式 `hosts` 并重复存了“仓冈水巴代班”备注，现为 `cast.substitutes`，不再重复备注。

Program 删除未使用的 `regulars` 和临时的 `hostingLabel`，`hostingNote` 改名为 `castNote`，文字按旧站“出演形式/出演成员”重写：原版与 FC 为“每期由不同的22/7成员出演”（旧文“轮流主持”无来源）；Plus 为“第1回至第74回由一名成员主持，每期邀请一名成员作为嘉宾；第75回起每期由多位成员共同主持”。Program `hosts` 只用于有固定主持的节目（くらてん、THE CATCH）。索引卡片：有固定主持显示姓名，没有固定主持显示“22/7”。

迁移脚本与审计 JSON 已按新字段重新生成；28 期正式样板的人物数据与审计候选逐条一致。人物筛选 URL 值同步改为 `hosts|substitutes|guests|performers:{ref}`。日期只写开始日期，播出状态另起一行（节目卡片用状态字段，安排时段用 `radioPeriodStatus`），节目完结日期只在信息框中列出；不用“至/起/截至”或 `–` 区间。


更新于 2026-11-13。以下为当前规则；后附 2026-11-12 基础版历史记录，旧版“双列等高卡片、只含 hosts/guests、七期样板、滑动年份切换器”等描述已由本节替代。

## 审计与正式导入边界

完整报告见 `docs/migration/radio-legacy-audit.md`，逐行原文与转换候选见同名 JSON。工具直接解析四份 Markdown AST，排除 HTML 注释；另用去注释后的逐行 URL 计数复核。

| Program | 旧记录 | 正式样板 | 主体语义 |
| --- | ---: | ---: | --- |
| warikirenai | 65 | 4 | 原始列是一般出演；第65回只记录全体成员 |
| warikirenai-plus | 148 | 4 | 前74回主持/嘉宾分列，后74回多人共同主持 |
| kuraten | 53 | 6 | 节目固定主持、12期明确嘉宾、1期复活SP |
| fcradio | 225 | 5 | 一般出演，跨2020–2026年 |
| the-catch | 54 | 9 | 嘉宾/代班/备注分开，含2期特别节目 |

已经审计：545条分期，**545个媒体链接**。附件所列546个与当前原始文件不符：くらてん SP有2个链接，THE CATCH第14回无链接，一增一减。人物覆盖、日期范围、缺失值与多媒体明细均在审计表中。

已经转换：全部545条候选，保留 source.file/line/headers/cells/raw、原始 URL 和 SHA-256。候选不是全量正式内容。

已经写入：5个Program、28期，其中原有7期加本轮21期。fcradio-067不发布，异常原文“椎名桜月2022.6.17”存入unresolved候选与审计；不拆出一个未经核实的Member引用。简介221/表格225差异也单独记录。

`node scripts/audit-radio-legacy.mjs` 重建审计；`node --experimental-strip-types scripts/migrate-radio-samples.mjs` 默认只报告，`--write`只创建显式选中的缺失文件。已有记录绝不自动覆盖，重复执行创建0条。新数据日期必须双引号，避免 Astro frontmatter 将 YAML 日期解析为 Date。离线测试用四份原始文件的字节快照，SHA与审计一致。

## 模型兼容性

Episode新增可选 `participants`、`participantNote`、`note`，旧hosts/guests仍有效。participants仅表示本期出演，不能推断主持或嘉宾；participantNote存“全体成员”等集合性描述。note存公开录制、代班或特别内容，summary继续为内容简介，不把这些文字强行变为正式标题。

人物使用现有Member的稳定ID、nameJa/nameZh和48条明确别名精确匹配。简繁体与中文/日文变体由显式别名覆盖，不用子串或相似度。已知外部人物是person；未确认原名是unresolved，无Member链接且不进入人物筛选。未知Member引用仍在构建时拒绝，展示helper本身也可安全降级为无链接文字。

保留所有原有Program ID、七个Episode ID、日期、媒体URL/查询参数/availability、手工标题与来源。首期原有主持名单保留，因为开播公告有另行依据；第39/40回此前仅从旧“出演成员”列复制成hosts，本轮明确将同一名单更正为participants，未删除或改写姓名、日期、编号与媒体。这是有审计依据的身份语义修正，不由迁移脚本覆盖人工资料。原有くらてん SP标题继续保留；新特别节目来源只有“内容”，则仅填note，不创造新title。

Plus建立独立Program并与原版双向相关，回数从1起不冲突。Plus与FC的当前状态没有足够依据，保留unknown，不用末条记录推定完结日期。节目固定主持或hostingNote只用于节目展示，永不复制至Episode。

## 页面与交互

索引采用横向coss Card，最多两列：可选小封面、名称、发布平台、播出期间、可靠主持/出演机制。无图不保留媒体空框；整卡仅一个节目入口。标题16px两行，元数据和字段图标14px；不展示长简介或状态装饰。

节目详情保留Wiki布局和导航；主内容按节目简介、主持与出演、分期预览、全部分期按钮、参考资料排列。固定主持有真实Member链接，长历史安排可以收纳。资料框只保留封面、名称、日期、状态、平台、播出安排及相关节目，不重复主持名单。

分期页为单列自然高度档案行，用年份分组和细分隔线组织。回数及日期在顶部；有可靠标题才输出标题；主持、嘉宾、出演分行，人物可自然换行；备注单独展示。无标题不预留空白，不要求档案行等高。节目预览复用相同行，避免两套内容结构。

年份与人物使用原生select配合现有coss outline/xl样式与尺寸，避免七年或大量人物的分段按钮挤满手机。人物候选仅来自实际Episode内可验证Member引用，选项按主持/嘉宾/出演分组，值为role:ref。查询参数 `year`、`person`、`q` 组合为AND；不把未知出演条目等同于没有出演。

精简搜索JSON包括id/year/search/people角色引用，不包含Markdown正文和参考资料。原有year/q URL保持兼容；人物条件可选。深链接只解除隐藏目标的年份、人物或关键词条件，保留兼容条件；直接进入、刷新、hashchange、前进后退和Astro after-swap均同步，离开时取消监听与RAF。无JS仍有全部SSR条目、锚点和媒体入口。

单媒体维持图标按钮；不同平台并排；同平台多个链接直接展示简短原始标签，例如“正片”“歌曲片段”。URL、原label、availability、Tooltip、aria-label和noopener/noreferrer均保留，不合并分P、不把未知当可播放、不创建音频文件或播放器。

## 本轮最终验收

2026-11-13，在 dev 分支完成；未 commit、push 或 deploy。

| 阶段 | 实际范围 | 边界 |
| --- | --- | --- |
| 已审计 | 四份原始 Markdown，五种节目结构，545期、545个媒体链接 | 不代表媒体当前可播放 |
| 已转换 | 545条可追溯候选 | FC第67回保留未确认原名，不能直接全量发布 |
| 已写入正式数据 | 5个Program、28期，原有7期加21期新样板 | 其余517期未写入正式Collection |
| 已在浏览器验证 | 11条正式Radio路由、28期样板，以及隔离的225期FC压力数据 | 不是全部545期逐条人工核实 |

正式样板分别为原版4期、Plus4期、くらてん6期、FC5期、THE CATCH9期。覆盖无标题、多人出演、主持与嘉宾分开、多位主持、部分有嘉宾、集合出演、外部人物、混合备注、SP、多个同平台链接与无媒体。安全写入脚本重复运行创建0条，保留全部已存在文件。

自动检查最终结果：`npm run check` 检查185个文件，0 errors、0 warnings、4个原有 hints；`npm test` 98项通过；`npm run build` 486个静态页面；`npm run check:links` 9661条内部链接、0失败；`git diff --check` 通过。Radio新增文件已纳入UI Rules静态检查。临时 `/qa-radio/` 与 `/radio/qa-legacy/episodes/` 已删除，最终产物禁止包含这些验收路由。

Ego Lite 对索引、五个Program详情、五个分期页，在1512/1280/768/390px及明暗主题共88个状态检查通过：无横向溢出、单一H1、档案行保持单列、回数字段与图标14px。截图检查包括横向目录、固定主持详情、Plus长主持名单与390px暗色分期页。正式数据无已确认封面；隔离封面样板验证横向图像保持原比例、80/96px缩略图与12px内缩，未将TV排版素材录入Radio内容。

UI Rules逐项检查：无重复灰色副标题、字段分隔点、装饰Badge或内部迁移说明；使用coss表面与设计token、4px间距、16px标题、14px字段；无标题无占位，无人物或媒体资料直接省略对应行。资料框不重复主持名单。桌面ContextNav吸顶为96px，资料框自然滚动；键盘焦点可见，原生选择框支持方向键与Enter。390px筛选框实测44px高、14px字号，减少动态效果设置正常。Radio档案自然行高是本文与UI Rules中明确的广播目录规则，不要求无标题条目留白以凑等高。

交互验证：Plus主持萌筛出3期，叠加2021年后1期，再搜索75仍为1期；搜索74为空，清除恢复全部。嘉宾千春筛选刷新后保留；冲突年份/人物/搜索下跳至148回能解除冲突并聚焦目标，手动筛选清除旧hash，前进后退恢复；重复节目详情与分期页往返正常。くらてん人物候选仅来自当期嘉宾，不继承Program固定主持。同平台SP清楚显示“正片”“歌曲片段”，分别保留p=2/p=1及原始URL、aria-label、Tooltip。无JS的FC页仍有5条SSR记录、15个人物链接和225回锚点，筛选表单隐藏。

隔离压力测试使用全部225条FC候选、2020–2026年资料与27,778字符精简索引；六次查询实测最长约2.1ms，复用225个现有节点。2022年与出演Sally组合得到7期。异常67回仅Sally有Member链接，混入日期的另一原名原样显示，无错误的Satsuki链接。压力测试路由未进入最终构建。

最终静态预览在4322端口验证目录→节目→全部分期→年份/人物/搜索组合以及刷新恢复。TV计算中第一季82条正常；Song、Release、Live、Member正常渲染，Member的真实VoiceSamplePlayer完成client:visible加载。8条回归路由没有运行时异常或相关应用错误；歌曲页存在既有浏览器警告 `Allow attribute will take precedence over 'allowfullscreen'.`，属于原嵌入iframe属性，不是Radio改动引起，未修改该模块。

## 下一轮全量迁移

先处理FC第67回异常并核查姓名来源；复核Program当前状态与媒体可用性，不能根据旧简介的计数或最后一条日期推断。审计候选全部可校验但不代表全部确认。沿用一集一Markdown、显式Program、稳定ID、带引号ISO日期，保留角色列的语义和确切分P参数；原版/Plus分别导入，不自动创建Season。全量写入前对比已有记录逐字段冲突，本轮安全脚本只覆盖选定样板且只创建缺失文件，不能直接用它替代全量迁移审核。

---

# 2026-11-12 基础版历史记录

# Radio 基础框架

2026-11-12，分支 dev。UI 依据当前 ui-rules.md 和 Wiki/coss 设计系统，不建立 Season，不迁移完整历史档案。

## 页面和文件

- `/radio/`：名称、首播日期与状态组成的整卡索引，可选封面。无封面无空图片框；标题 16px，日期与状态及 Lucide 字段图标 14px，图片向卡片内缘上/左/右 12px，内圆角按外圆角减内缩与边框计算。
- `/radio/{program}/`：WikiArticleLayout、ContextNav、Breadcrumbs、可选 Logo 的 ProgramHeader、节目简介、前四期预览、浏览全部分期按钮、参考资料、节目 Infobox 和 FloatingTOC。手机资料框放在正文之后，资料框随页面自然滚动。
- `/radio/{program}/episodes/`：全部 SSR 卡片、年份和即时搜索，不生成单期详情。每期回数链接即稳定可分享地址 `#episode-{id}`。

库为 `src/lib/radio-schema.ts`、`radio.ts`、`radio-content.ts`、`radio-media.ts`。UI 为 `src/components/wiki/radio/` 下的 ProgramCard、ProgramInfobox、People、EpisodeCard、EpisodeCards、EpisodeBrowser、MediaLinks。集合在 `src/content.config.ts` 注册。

复用现有 coss Card/CardPanel、Button 变体、Input、segmented-control 样式以及 WikiArticleLayout、ContextNav.parent、Infobox、MetadataList/Row、Breadcrumbs、FloatingTOC。复用现有 ProgramHeader 的比例与失败降级，以及 TVReferences 的结构化链接展示；这两者只接受相同形状的展示属性，不将 Radio 数据转换为 TV 实体。TV 源码、Schema 与内容数据均不修改。

Radio 单独建模，因为音频/视频并存、主持历史与当期出演不同、按年份筛选且无强制官方季度；不继承 TV 的角色出镜方式、Season、番外或电视平台语义。相同的短搜索归一化与 URL 模式在 Radio 内独立实现，避免建立跨模块的大型抽象层。

## 内容模型

Program 文件名是稳定 ID。必填 titleJa、summary、startDate、status；支持可选 titleZh、endDate、image、logo、officialUrl，以及 broadcasters、broadcastSchedules、hosts、hostingNote、regulars、relatedPrograms、references。image/logo 使用本站资源相对路径，不虚构封面；references 为 label/url 数组。status 为 airing/ended/hiatus/announced/unknown。

hosts 是历史主持安排数组，每项 people 必填，可选 label、startDate/endDate。people 的成员必须是 `{type: member, ref}`，外部人物是 `{type: person, name, officialUrl?}`。没有可靠成员 ID 的历史姓名不猜 ref，也不建立多余的人物实体。较长名单或多组主持安排默认折叠；四人以内的单组直接显示。只有明确来源支持轮换方式但无法列全名单时，可用 hostingNote。节目级主持安排不会自动复制到 Episode。

broadcastSchedules 为 broadcasters、weekday 1–7、startTime、可选 endTime、timeZone、可选日期边界。支持日式 24–29 点记法，不把播出窗口当作内容时长。日期有序，并在已知节目范围内。

Episode 文件名同样是稳定 ID。必填 program、airDate，以及可靠 number、numberLabel 或日中标题至少一个；可选 airTime、timeZone、duration、titleJa/titleZh、summary、hosts、guests、media、references。hosts 与 guests 只填写当期可靠资料，不从节目常驻名单或邻近日期推断。没有标题时显示正式回数，不生成假标题。kind 为 regular/special，明确复活 SP 可以在常规节目 endDate 之后，不能早于首播。

number 是明确的数字回数；numberLabel 保留 SP 等正式显示方式。相同节目数字回数须唯一，正式编号重启时显式填写 edition 区分，不根据年份自动创建 edition。无数字的特殊显示编号按节目、edition、日期和标签区分。排序按日期、明确时刻、数字回数和稳定 ID，不由输入顺序或数组下标决定。

构建校验拒绝重复 ID、未知 Program/Member、不合理日期、重复出演、重复引用、相关节目自引用及重复编号。HTTP(S) 链接禁止凭据；media 的每个不同 URL 独立保留，包含查询和分 P 参数。

media 为 `{label,url,kind: audio|video,availability: available|unavailable|unknown}` 数组，默认 unknown。available 才使用收听/观看动作；unknown 只称节目页面，unavailable 不输出点击入口。识别解析后白名单 hostname 的 Bilibili、YouTube、Spotify、Apple Podcasts、SoundCloud；未知服务用 ExternalLink。原生 Tooltip 和 aria-label 提供完整名称，平台图标沿用 coss icon 点击区域。无音视频或未核实播放状态时不输出虚假播放器。

## 浏览行为

年份从实际 airDate 派生，两个及以上年份才展示年份切换器。索引只包含 id、year、回数、日中标题、简介及明确主持/嘉宾姓名的归一化搜索文本，不包含 Markdown 全文。年份与各搜索词按 AND 组合；支持 NFKC、空白分词和日文大小写归一化。

URL 使用 year/q。年份/重置 pushState，输入 replaceState。初次载入、刷新、前进后退、hashchange 及 Astro after-swap 均同步；稳定锚点优先于冲突筛选，只清除隐藏目标的搜索，聚焦卡片并留出 96px 吸顶空间。未知 ID 给出浏览全部入口。手动搜索或筛选清除旧 hash，避免刷新恢复错误目标。

年份底块采用本站 170ms 动画曲线，ResizeObserver 处理换行和字体变化；减少动态效果时立即定位。离开页面取消动画、RAF、事件监听和观察器。无 JS 时不显示无效筛选表单，全部 SSR 卡片、回数锚点和媒体入口仍可用。没有卡片 React Island、搜索 API、数据库、新依赖或音频播放器。

## 样板与来源

旧 Wiki 源文件：`../227WiKi/docs/radio/warikirenai/index.md` 和 `../227WiKi/docs/radio/kuraten/index.md`。只选择两档节目与七期，未批量迁移。两档都按已知常规播出范围标 ended，不根据最后收录的日期推断新状态。

| 节目 | 样板 | 来源和保留内容 |
| --- | --- | --- |
| 割り切れないラジオ | 第1、39、40回 | 2017-04-09、2017-12-31、2018-01-07；保留同一 Bilibili 存档的 p=1/39/40，核对了高辻麗对应本站 urara，而非姓名相似的新成员。首期出演另有 ANIPLEX 公告支持。 |
| くらてん！ | 第1、40、52回及 2021 SP | 2019-04-07、2020-01-05、2020-03-29、2021-07-09。常规回没有当期主持证明，不继承节目级天城サリー/倉岡水巴；第52回本轮不录入媒体，保留资料来源；SP 正片 p=2 与歌曲片段 p=1 分开保存。 |

正式依据：[ANIPLEX 开播公告](https://prtimes.jp/main/html/rd/p/000000380.000016356.html)、[Sony 首期广播公告](https://www.sonymusic.co.jp/artist/nanabunnonijyuuni/info/480614)、[Sony くらてん开播公告](https://www.sonymusic.co.jp/artist/nanabunnonijyuuni/info/505471)。旧 Wiki 还引用[文化放送 SP 公告](https://www.joqr.co.jp/ag/article/15611/)，本轮网页抓取无法取得正文，SP 日期、描述与两个分 P 使用旧 Wiki 已记录资料，不声称已独立核实该官方正文。所有媒体均 unknown，保留原始 URL，未声称当前可播放。

无已确认可用于这两档节目的独立 Logo/封面，因此正式数据均不填。隔离样板在 tests/fixtures/radio.ts 验证这些能力，使用已有 TV 海报/Logo 作为明确的开发排版素材；开发路由验收后删除，不进入最终构建，不表示广播节目采用该图像。真实数据不填 fixture 的标题、人物、平台地址或播放状态。

## 下一轮录入格式

先建立 Program，再为每期新建独立 Markdown；引用固定文件名，不因标题修改 ID。没有编号重启就不填 edition，没有官方 Season 不创建 Season。日期用带引号的 ISO 字符串，媒体完整保留查询参数；无可靠当期名单留空 hosts/guests，无可靠媒体留空 media。

```yaml
---
program: warikirenai
number: 1
numberLabel: 第1回
airDate: "2017-04-09"
cast:
  performers:
    - type: member
      ref: urara
media:
  - label: Bilibili 原声版
    url: https://www.bilibili.com/video/BV1UJ411a7LJ/?p=1
    kind: video
    availability: unknown
references:
  - label: Sony Music 首期广播公告
    url: https://www.sonymusic.co.jp/artist/nanabunnonijyuuni/info/480614
---
```

示例仅示范部分字段与部分主持人，不声称完整名单；正式样板文件保留当前所知的三位首期主持。迁移备注、冲突依据和检查记录只放 docs，不进入渲染。

## 验收记录

- 最终 `npm run check`：181 个文件，0 errors、0 warnings、4 个原有 hints。`npm test`：95 项通过，新增 5 项仅覆盖 Radio 日期/引用/编号/搜索状态/平台及真实样板契约。
- `npm run build`：480 个静态页面；`npm run check:links`：9303 条内部链接、0 失败。检查包含 Radio 页面、单期稳定锚点与禁止单期详情、禁止临时 QA 路由。`git diff --check` 通过。
- Ego Lite 检查 5 条正式路由与隔离图像样板，在 1512/1280/768/390px、亮暗主题共 48 种状态，最终无横向溢出，每页单一 H1，分期卡片组内等高。索引/资料框图片实测上左/右内缩 12px，外圆角 18px、内圆角 5px；Logo 保持原始比例。正式无封面、无 Logo；隔离样板覆盖有图、无图、长名称、不同状态和日期变化主持历史。
- 分期元数据文字与字段图标均为 14px，标题 16px；平板窄主栏采用容器查询保持单列，避免 SP 多媒体使某卡片变高。长节目名的中间面包屑在窄屏可收缩省略，完整名称仍在父级导航。
- 实际操作通过：日文/中文标题、全角回数、简介和明确姓名搜索；年份 AND 搜索；清除与无结果；年份刷新；前进后退；hash 冲突恢复；同页未知 ID；键盘方向键/Enter；减少动态效果禁用底块动画；单年份隐藏年份控件；空列表返回节目。真实双 Bilibili 分 P 保持不同 URL；隔离平台样板覆盖音频、视频和未知平台。
- 无 JS 实测 `/radio/kuraten/episodes/` 仍输出 4 张卡片，筛选表单隐藏，稳定回数链接保留。没有新增 React 卡片 Island，精简 JSON 不包含正文或参考资料。
- 开发服务在新增集合后使用旧缓存，重启后正式内容生效。跨模块回归期间 Vite 曾返回 Outdated Optimize Dep 504；最终静态构建预览重新检查 Radio、TV、Song、Release、Live、Member 共 7 条路由，控制台无相关错误。Member 的真实音频组件使用 default export，按其实际 client:visible 激活状态检查。未改动既有模块修复临时开发缓存。
- 临时 `/qa-radio/`、`/radio/qa-radio/episodes/`、`/radio/qa-empty/episodes/`、`/radio/qa-single/episodes/` 已删除，最终 dist 无样板路由。只保留 tests/fixtures/radio.ts 离线排版样板，不由正式页面导入。

UI 规则逐项结果：标题/正文层级和自然文案通过；没有灰色副标题、重复标题、装饰 Badge 或字段分隔点；标准 coss 表面、token 颜色、4px 间距和 14px 字段图标通过；图片内缩/圆角通过；空数据不留媒体按钮；亮暗主题/390px/等高/键盘/减少动态效果通过。长历史主持名单由折叠区收纳，信息框自然页面滚动；复用 ContextNav 的桌面 sticky，不新增嵌套滚动。
