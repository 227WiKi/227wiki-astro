# 《22/7 計算中》旧 Wiki 全量迁移

迁移日期：2026-11-07。范围是旧仓库 `227WiKi/docs/keisanchu/` 的 index 与 season1–5 六份文件，不等同于补齐旧站未收录的全部官方节目资料。源文件只读，未自动提交、推送或部署。

## 完整性

| 季度 | 普通分集 | 特番 | 无日期视频 | 有日期条目的首末日期 |
| --- | ---: | ---: | ---: | --- |
| 1 | 78 | 0 | 4 | 2018-07-07 至 2019-12-28 |
| 2 | 39 | 2 | 0 | 2020-03-27 至 2021-01-01 |
| 3 | 52 | 0 | 0 | 2021-04-03 至 2022-03-26 |
| 4 | 51 | 0 | 0 | 2022-04-02 至 2023-03-25 |
| 5 | 53 | 0 | 5 | 2023-04-01 至 2024-03-30 |
| 合计 | 273 | 2 | 9 | 275 个 Episode，284 个视频入口 |

[逐行审计](./keisanchu-audit.json) 保存六份源文件的 SHA-256、每个表格原行、源行号、原编号、中文条目名、日期、原始 URL 和目标文件。所有 284 个入口均保留。第五季第 8–28 集共用 BV1Rz4y1w7sq，但各自的 `?p=8` 至 `?p=28` 是独立链接，没有按 BV 号去重或删除参数。

本次新增 273 份 Episode Markdown 和第一、四、五季三份 Season Markdown，补齐第三季结束日期。已有第二、三季首集的 ID、summary、appearances、segments、references 和正文保留，仅合并缺少的中文条目名、视频及来源。其他 Program、Member、Character、Live、Song、Release 数据未迁移或重写。

节目原有简介、主持人与身份表现模型保持不变。旧首页和各季重复的播出安排、制作人员与制作公司合并在 Program 正文中；中文人员名保留原文，不擅自改写成未经核实的日文姓名。旧站的 HTML/CSS 装饰、侧栏提示和重复标题不复制进内容页。

## 字段与特别篇

- 普通集采用 `keisanchu-s{season}-{三位本季编号}`；只写 seasonNumber，不推算通算 number。旧站的中文表格标题进入 titleZh，不伪造 titleJa，也不把企划名推断成实际出演名单。无可靠名单的新条目保持 appearanceCoverage=unknown、appearances 缺省。
- 卡片在没有日文标题时显示现有中文条目名，搜索也使用该字段；不重复在展开内容中再显示同一中文标题。
- 2020-03-27 的番宣特辑是 `keisanchu-s2-promo-sp`，保留旧站的第二季分组、日期与链接，kind=special。
- 2021-01-01 的正月特番沿用旧站位置生成稳定 ID `keisanchu-s2-040`，但**不写 seasonNumber=40**。BS11 在第二季档案中称其为「お正月SP!!」，WEBザテレビジョン也记为特番；原编号 40 保留在审计中，不冒充官方第40回。
- Season 的 startDate/endDate 表示原资料列出的常规播出窗口，第二季仍为 2020-04-04 至 2020-12-26。明确的特别篇允许在已引用季度的常规窗口以外，仍必须属于有效 Program/Season 且处于 Program 日期范围内；普通集继续接受严格范围校验。
- 第一季 4 条番外和第五季 5 条幕后没有播出日期。它们保留在各季 Markdown 正文，并通过分集浏览器下方的季度资料展开，不创建假日期或假 Episode。每条有稳定正文锚点和原始视频 URL。

参考：[BS11 第二季档案](https://www.bs11.jp/anime/227keisanchu-2/)、[正月特番资料](https://thetv.jp/program/0000980187/40/)。本次没有根据官方档案另外增加旧 Wiki 未列出的新春特番或后续特别节目。

## 视频与资源状态

[观看检查记录](./keisanchu-watch-checks.json) 与逐行数据分开保存。全部 Bilibili 视频均为 `kind: watch`，不标记官方视频。

- 24 个 Episode 入口具有此前或本次的页面／分 P 元数据证据，状态 available。包括第二季首集、第一季首集、第五季末集，以及第五季合集第 8–28 P。
- 实际选中合集第 8 P 时播放器 readyState=4；目录含 28 P，各分 P 元数据为 1441 秒。第 13 P 上传者标题为 `131`，保持 URL 的 `p=13`，不据此猜测或更改映射。
- 第一季首集播放器 readyState=4、时长 1456 秒；第五季最终回为 1441 秒、readyState=4，内容标题对应旧表。
- 其余 251 个 Episode 链接状态为 unknown，保留可点击的「视频页面」入口；9 条补充视频同样只提供「视频页面」。没有将未检查等同于失效，也没有声称逐条从头到尾看过。
- 平台 API 返回 HTTP 412，未使用代理或绕过校验；未能批量确认的播放状态保持 unknown。网页加载、平台登录与地域限制不由本站控制。
- 旧海报地址 `https://nananiji.zzzhxxx.top/assets/keisanchu/keisanchu_poster.jpg!preview` 的 TLS 证书已过期；R2 候选地址返回 403，无法确认有可用文件。原地址保存在审计 sources 中，没有虚构 image 路径或上传替代图片。旧 SVG 标志属于页面装饰，不替代缺失海报。

availability 支持 available / unavailable / unknown。unknown 展示视频页面链接，unavailable 不产生播放入口；未提供状态的既有数据继续保留原默认值，保证兼容。

## 复现与验证

```bash
# 默认仅审查；--write 合并写入，碰到已有字段冲突会停止，不覆盖人工资料。
node --experimental-strip-types scripts/migrate-keisanchu.mjs --source ../227WiKi/docs/keisanchu
node --experimental-strip-types scripts/migrate-keisanchu.mjs --source ../227WiKi/docs/keisanchu --write
```

迁移器使用现有 Markdown AST 与 YAML 工具，不新增依赖。重复运行不会重复加入番外、幕后或来源；既有正文保留。源资料发生冲突时需先人工解决，不通过覆盖参数跳过校验。

最小必要回归仅新增一组完整性测试：逐条对照 284 行映射、完整分 P URL、日期与中文条目名、特别篇编号、保留的角色出演信息，以及不从标题推断出演者。原有身份、引用、排序、筛选和深链接测试继续执行。

实际浏览器检查：275 张卡片和五季选项；各季显示 78/41/52/51/53 条；中文「粉丝同人」在第五季匹配第24–26集；番宣特辑深链接自动切季并解除冲突搜索/类型，目标位于吸顶头部下方；两个特番能单独筛选；桌面及 390px 亮暗主题无水平溢出；补充视频在季资料中可展开浏览。

最终检查：`npm run check` 0 错误、0 警告、0 提示；`npm run test` 67 项通过；`npm run build` 477 页；`npm run check:links` 9491 个内部链接、0 失败；`git diff --check` 通过。再次执行迁移器后，TV 内容与逐行审计的联合 SHA-256 完全一致。禁用 JavaScript 后 275 张卡片均存在、无隐藏卡片，最终回原生锚点位于视口顶部 96px，9 个补充视频区域仍在 HTML 中。
