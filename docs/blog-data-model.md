# Blog 数据层与 Phase 2 接口

## 数据来源与运行方式

`227WiKi/blog` 的 `source/_posts/*.md` 是博客的权威数据。`blog_spider` 的 Workflow 抓取日文原文、翻译一次，把同一份 Markdown 写入博客仓库，再原样镜像到本仓库的 `src/content/blog/`。Hexo 继续从博客仓库构建独立博客。Wiki 的 Astro loader 只读这个平面镜像目录，使用现有文件名的 32 位小写十六进制 ID。重新翻译、修改标题或日期都沿用原 ID。

`src/content/blog/` 随仓库提交。构建不读取外部仓库，不联网，也不需要翻译密钥。目录由 `blog_spider` 的 Workflow 维护：每次运行把博客仓库的完整文章目录与镜像逐文件比较，补齐缺失文章，更新过期内容，再推送到配置的分支。修正文章内容请改博客仓库，下一次运行会同步过来。直接改镜像里的文件会被博客仓库的版本覆盖。流程细节、失败恢复和所需的 Secret 见 `blog_spider` 仓库的 README。

在 Wiki 仓库根目录运行下列命令。配置通过进程环境变量传入。

```sh
npm ci
npm run dev                           # 默认 full，读取 src/content/blog
BLOG_DATA_MODE=fixture npm run dev     # 本地查看少量样例的 JSON 接口
npm test                              # 博客测试显式选择离线 fixture
BLOG_DATA_MODE=fixture npm run audit:blog
npm run check
npm run build
npm run audit:blog -- --verify-dist    # 逐文件核对当前全量数据和 dist 中的 API
npm run check:links
```

读取其他目录时设置 `BLOG_POSTS_DIR`，其相对路径以 Wiki 根目录为基准。需要锁定输入内容时再设置 `BLOG_SOURCE_SHA256`，目录摘要不符即报错。

```sh
export BLOG_SOURCE_SHA256=5b089d1459ef3a6a4606b1e3dd9979852070ad96c1beb7d14fcbd0d906c34628
npm run build
npm run audit:blog -- --verify-dist
```

审计同时记录目录所在仓库的 Git HEAD 和按文件名排序计算的全目录 SHA-256，后者也能识别未提交修改及无 Git 历史的导出目录。`blog_spider` 的同步校验步骤用同一算法输出镜像摘要，两边可以直接对照。

镜像的初始内容取自博客仓库提交 `1f68403`，共 1438 个文件，目录摘要即上例中的值。此后的新增与更新都由 Workflow 的全量对账写入。

目录缺失、不可读、为空、含重复 ID、UTF-8 解码失败、无任何公开文章或指定摘要不匹配均报错。目录缺失的报错会指向镜像目录和 `BLOG_POSTS_DIR`。

单篇缺字段、YAML 无法解析或原文无效时，该文件被排除。full 模式只接受 `src/config/blog.ts` 的 `excludedPostIds` 中列出的排除，其余任何排除都会让构建和开发同步失败，报错包含文件 ID 和原因，已有的 Collection 内容保持不变。处理方式是修正源文件，或确认该文件确实无法发布后把 ID 加入 `excludedPostIds`。`audit:blog` 遇到同样情况时先写出报告，再以非零状态退出。fixture 模式的排除只输出警告。镜像同步进来的新文章同样受这条规则约束：正文为空或 frontmatter 损坏的文章会让构建失败，线上保持上一次成功的部署，直到源文件在博客仓库修正或 ID 被列入排除清单。完整逐篇记录由 `audit:blog` 写入 Git 忽略的 `.astro/blog-audit/{full,fixture}.json`。fixture 有来源标记，正式构建拒绝 fixture 模式，full reader 也拒绝 fixture 目录和带标记的文件。

## Collection 与正文

`scripts/lib/blog/source.mjs` 读取原始字节并计算目录与单文件摘要，`parser.mjs` 解析 YAML 并判定是否公开，`html.mjs` 提取、渲染和清理正文。自定义 `loader.ts` 借助 Astro Content Layer 的 `meta` 与条目 `digest` 做增量同步：整库摘要和解析版本一致时直接复用持久化缓存，变更时仅重解析受影响文件，全部通过 `parseData` 校验后再原子提交到 `src/content.config.ts` 的 `blogPosts`。

解析版本 `BLOG_PARSER_VERSION` 由 `html.mjs`、`parser.mjs`、`source.mjs`、`src/config/blog.ts` 和 `package-lock.json` 的内容摘要自动得出。修改解析或清理逻辑、调整博客配置、升级任何依赖后，下一次构建会清空并重建全部博客条目，无需手动改版本号或删除缓存。

- 日期保留源文件的 `YYYY-MM-DD`，验证实际日历日期。未提供时分的文章按日排序。
- 新文章可只用 `author` 字符串指定作者。未提供有效的 `author` 时，沿用历史规则，从 `categories` 的成员博客分类中取原作者，缺少该分类时可用单一 `tags` 标签补足。历史分类和标签均支持字符串和数组。只按 Member 的日文名、中文名和 `src/config/blog.ts` 中的异体名做精确匹配。字段指向不同成员、匹配有歧义或作者未知时保留署名，`memberId` 为 `null`。成员状态来自 `members` Collection。
- 爬虫直接拼接的 `12.`、`#10`、带井号的文本、数字或布尔字面量（含 `22 #7` 这类后接井号的写法）及字面标题 `[]` 按来源拼写读取。标题为字面 `null` 的特殊文件已通过爬虫输入与既有 MD5 验证，兼容范围限定到该 ID。引号、折叠标量和一般 YAML 仍按 YAML 处理。frontmatter 中的 `title` 与 `description` 经 HTML5 RCDATA 规则解码常见字符实体（如 `&#x2F;`、`&zwj;`、`&nbsp;`、`&hellip;`），始终作为纯文本渲染。
- 普通 Markdown 使用 Marked（禁用代码块、行内代码与 Setext 标题，并限制自动链接边界在 ASCII URL 字符内，避免日记缩进、颜文字反引号、波浪分隔线和紧接 URL 的日文被误解析）。原始 HTML 和双语包装使用 parse5 的 HTML 树。两种语言先分离，再处理各自的 Markdown、Hexo raw 包装及译文图片占位符。旧主题按位置使用原图，数量不同时只填有对应原图的占位，保留日文全部图片并记录数量。
- 两种语言均通过 sanitize-html 白名单。保留文字、段落、换行、基础强调、安全对齐、HTTP(S) 外链与图片。丢弃执行与嵌入标签、事件属性、隐藏样式、固定尺寸和颜色。简单的绝对图片 URL 加宽度或密度描述符可用于 `srcset`，含不安全或不明确候选项时丢弃整个属性。正文的相对资源地址无法可靠定位，记入审计。Hexo 的相对封面按历史博客 origin 解析。
- 清理后的正文直接用于页面，有两项输出约定。每个 `img` 都带 `loading="lazy"` 和 `decoding="async"`。正文中的 `h1` 输出为 `h2`，页面标题是唯一的 `h1`，正文标题层级从 `h2` 开始。
- ID、合法 `title` 字段、日期、原始署名，以及清理后可见的原文文字或图片共同决定公开资格。源文件中显式留空或仅含空白字符的标题保留为空字符串 `""` 并按空白展示（审计记为 `empty-title`）；缺失 `title` 键或未核实的 `null` 仍排除。缺少译文、封面、摘要或成员匹配仍可公开。源翻译标记只用于审计。仅有译文的条目无法代替原文。译文损坏时仍可发布有效原文。

`BlogPostMetadata` 包含 `id, title, date, author, memberId, description?, cover, translated`。无匹配和无封面分别为 `null`。详情类型 `BlogPost` 增加 `originalHtml` 和可选的 `translatedHtml`。前端只对这两个已经清理的 HTML 字段使用 `set:html`，普通元数据按文本渲染。

## Phase 2 查询

Astro frontmatter 从 `src/lib/blog-content.ts` 取服务。静态构建中，博客和成员 Collection 各读一次，同一服务复用日期、作者、成员及归档索引。开发模式取当前 Collection 内容。调用方可把同一服务交给同一页面的各区块。

```ts
import { getBlogService, getLatestBlogPostsByMember } from "@/lib/blog-content";
import { blogUrls } from "@/lib/blog-urls";

const blog = await getBlogService();
const featured = blog.featured();
const picks = blog.recommendations("homepage");
const firstPage = blog.page(1);
const memberIndex = blog.members();
const memberPage = blog.memberPage("mao", 2);
const archiveIndex = blog.archives();
const august = blog.archivePage("2026", "08", 1);
const cards = await getLatestBlogPostsByMember("mao", 4);

if (featured) {
  const detail = blog.post(featured.id)!;
  const { originalHtml, translatedHtml } = detail;
  const { older, newer } = blog.adjacent(detail.id);
  const canonical = blogUrls.canonical(detail.id);
}
```

下表中 `Meta` 指 `BlogPostMetadata`。日期从新到旧，同日以 ID 的 ASCII 字典序从小到大排序。列表、API、相邻项与归档采用同一顺序。

| 方法与参数 | 返回值与边界 |
| --- | --- |
| `all()`、`count()` | 全部公开 `Meta[]`、公开总数 |
| `latest(limit = 12)`、`latestByMember(id, limit = 12)`、`byMember(id)` | `Meta[]`。limit 为非负整数，0 返回空数组 |
| `post(id)` | `BlogPost \| null`，含日文和可选中文正文 |
| `page(page = 1)`、`memberPage(id, page = 1)`、`archivePage(year, month?, page = 1)` | `BlogPage \| null`。年份用四位字符串，月份用两位字符串，年度分页传 `undefined` 月份 |
| `members()`、`knownMemberIds()` | 有公开文章的成员，含 `id, nameJa, nameZh?, status, count`，按 ID 排序。后者返回全部已知成员 ID，供生成静态路径 |
| `archives()` | `{year, count, months: {month, count}[]}[]`。只包含实际年份和月份，逆序排列 |
| `adjacent(id)` | `{older: Meta \| null, newer: Meta \| null}`。仅取同一已匹配成员的相邻项，同日按上述次序。无可靠关联或越过边界时相应方向为空 |
| `featured()` | 按 `src/config/blog.ts` 指定的稳定 ID 返回 `Meta \| null`。配置失效见审计的 `configurationIssues` |
| `recommendations(seed = "227", limit = 6)` | 按 seed 和 ID 排序，先取每位成员或未匹配作者的一篇，再补足剩余额度。排除精选 |
| `randomCandidates()`、`redirects()` | 全部有效 ID 的 `string[]`，以及 `{from, to}[]` 形式的独立站文章重定向数据 |
| `resolveAuthor(name)` | 精确匹配到的候选成员 ID 数组，供审计使用 |

`BlogPage` 含 `posts, currentPage, pageSize, totalPosts, totalPages`。每页 12 篇。空结果请求第 1 页得到空数组、0 页和 `currentPage: null`。末页之后返回 `null`。零、负数、小数或非有限页码抛出 `RangeError`。

`getLatestBlogPosts(limit?)`、`getLatestBlogPostsByMember(id, limit?)`、`getBlogPostsByMember(id)` 和 `getBlogPostById(id)` 为对应方法的 Promise 包装。站内页面可直接调用。外部站点读取静态 API。

## 路径与 API

`src/lib/blog-urls.ts` 导出 `blogUrls` 及 `createBlogUrls({origin, prefix, canonicalOrigin, canonicalPrefix})`。默认 Wiki 前缀为 `/blog`，站点导航的博客入口 `sectionPages.blog.path` 同为 `/blog/`。独立站使用自己的 origin 和空前缀。Canonical 独立配置，当前指向 Wiki。

| 调用 | Wiki 路径示例 |
| --- | --- |
| `home(page?)` | `/blog/`、`/blog/page/2/` |
| `post(id)`、`canonical(id)` | `/blog/posts/{id}/`、该路径的绝对 Canonical |
| `members()`、`member(id, page?)` | `/blog/members/`、`/blog/member/mao/page/2/` |
| `archives()`、`archive(year, month?, page?)` | `/blog/archives/`、`/blog/archives/2026/`、`/blog/archives/2026/08/page/2/` |
| `absolute(path)` | 当前站点 origin 加站内绝对路径 |

第 1 页使用基础路径。`historicalUrl(post)` 返回 `/YYYY/MM/DD/{id}/`。已核对 Hexo 的 `:year/:month/:day/:title/` 配置及其实际生成文件。独立站映射目标是 `/posts/{id}/`。旧标签、分类、归档页和正式重定向发布属于后续迁移。

- `GET /api/blog/latest.json` 和 `GET /api/blog/member/{memberId}/latest.json` 均返回 `{posts: [...]}`，最多 12 篇。已知成员无文章时为 `{"posts":[]}`。未知成员没有构建产物。
- `GET /api/posts.json` 返回最新四篇的 JSON 数组。绝对文章链接跟随当前部署 origin 和前缀，日期用点分隔，无封面用空字符串。已关联作者沿用文章署名，未关联使用旧接口的 `22/7` 回退值。
- 两个序列化函数为 `latestResponse(posts, urls?)`、`legacyResponse(posts, urls?)`，位于 `src/lib/blog-api.ts`。均显式选择字段。API 无动态查询参数、正文、源文件路径和审计字段。
- 真实响应可在构建后直接读取 `dist/api/blog/latest.json`、`dist/api/blog/member/emma/latest.json`、`dist/api/blog/member/mei/latest.json` 和 `dist/api/posts.json`。审计的 `--verify-dist` 同时核对全部已知成员、空成员和两种序列化契约。

全站响应的首项如下。

```json
{"id":"a37409d244b2e2633cf15f05e5b79a4c","title":"8月の目標は・・・！目指せ運動毎日皆勤賞計画！","date":"2026-08-07","author":"麻丘真央","memberId":"mao","cover":"https://res.227wiki.eu.org/archive/blog/mao/mobqxu1fc.jpg","href":"/blog/posts/a37409d244b2e2633cf15f05e5b79a4c/","translated":true}
```

月城咲舞成员接口首项展示可选封面的真实情况。

```json
{"id":"aadd25525b0a15dd7a831fea9d791828","title":"ライブツアー2022 ｢14｣  ありがとうございまし...","date":"2022-03-30","author":"月城咲舞","memberId":"emma","cover":null,"href":"/blog/posts/aadd25525b0a15dd7a831fea9d791828/","translated":true}
```

旧接口首项如下。

```json
{"title":"8月の目標は・・・！目指せ運動毎日皆勤賞計画！","date":"2026.08.07","link":"https://227wiki.eu.org/blog/posts/a37409d244b2e2633cf15f05e5b79a4c/","cover":"https://res.227wiki.eu.org/archive/blog/mao/mobqxu1fc.jpg","author":"麻丘真央"}
```

## 全量验收快照

上述固定版本包含 1,438 个文件。1,437 篇公开，全部具备有效译文。全库有 1,437 个已翻译标记和 1,437 篇有效译文，标记与正文一致。2 篇有译文的文章（雨夜音毕业公告与最终篇 `2c05b00fa31b93955ce9be9cec816a39`、`8e9bd09ea1380d4f89832b8bef413d31`）原标题为空或全角空格，按 `title: ""` 保留并记为 `empty-title`；另有 1 篇无正文被排除。无重复 ID、YAML 解析失败或日期错误。71 个标题和 5 个摘要使用了字面文本兼容规则。重复语言包装的 1 篇文章成功恢复了两种正文。

| 排除原因 | 文件 ID |
| --- | --- |
| 缺少原文 | `2da548017d991f0be6f55a1be1c98ca6` |

22 个原作者名全部唯一匹配现有 Member。28 位已知成员均有静态接口，其中 6 个接口返回空数组。全站 120 页，各成员合计 134 页。归档覆盖 2017–2026 年的 102 个非空月份。有 1,437 条历史文章映射，旧站精选 ID 通过公开条件。每位作者的原名、候选 ID、公开篇数、各成员页数及逐月数量见本次生成的审计 JSON。

全库 1,334 篇有封面，104 篇无封面。7 篇含旧正文图片地址，另有 2 篇使用站内占位图或旧外部封面。保留现有地址，未检测远程存活情况。公开原文共保留 4,734 个图片引用，译文有 29 篇占位数与原图数不同。另有 1 篇文章的 3 个链接缺少协议，两种语言都保留链接文字并移除目标地址。逐篇差异见 `image-placeholder-count` 和 `removed-link`。这类差异无法从文件中确定缺失图片应出现在哪一句。

离线 fixture 有 6 个文件，2 篇已译和 2 篇未译公开，另 2 篇分别因空正文、异常 YAML 排除。未知成员、仅图片原文和危险内容清理均参与测试。开发服务已实测源文件新增、修改和删除后实际 JSON 接口的更新。

本阶段构建生成现有 Wiki 页面和 30 个静态 JSON 文件。链接检查仍覆盖现有 HTML，API 的文章 href 通过路由契约和构建产物校验。Blog 详情、导航、分页 UI 及新文章路由的可访问性在 Phase 2 验收。全部详情页面的构建成本在后续阶段测量。

本机同一项目的单次构建对照为接入前 2.66 秒，接入后 5.32 秒。独立全量审计中解析及清理用时 1.80 秒，含读取、摘要与版本识别的数据准备用时 2.00 秒。116 项测试全部通过，Astro Check 为 0 错误、0 警告，4 条既有提示。10,047 个内部链接检查通过。已有成功构建缓存时，指定缺失的正式目录仍会导致构建失败。
