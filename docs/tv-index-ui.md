# TV Index UI 修正

本次只修改 `src/pages/tv/index.astro`、新增直接依赖 `TVProgramCard.tsx`，并将组件加入既有 UI 规则检查清单。没有修改 Program Summary、详情页、Schema、季度或分集数据。

原实现存在三点问题：单行字段使用 items-start 与 mt-1，图标中心比文字中心低约 2px；名称未预留两行高度，长标题会改变卡片结构；索引中输出整段简介，增加扫描负担及卡片高度差异。

新卡片复用 Coss Card 与 CardPanel，通过 Card 的 render 属性输出单个整卡链接，没有嵌套链接。名称最多两行且始终预留两行；节目形式、首播日期、播出状态各占一行。元数据采用 items-center、16px lucide 图标、muted-foreground 和 aria-hidden，省略重复的可见字段标签，保留屏幕阅读器可读的 dt。已移除简介，无双语副标题、Badge 或补位文案。

图片仍读取可选 image 字段并通过 resourceUrl 解析。图片区只在有真实数据时输出，采用完整包含的展示方式，支持不同原始宽高比，不裁切、不拉伸；预留显示比例避免加载跳动，使用 lazy、async 和替代文本。图片外侧上、左、右等距，圆角以 Card 外圆角减内缩与边框计算。桌面同排卡片拉伸等高；手机各行自然布局，无图卡片不因其他卡片有图而被迫留下大片空白。

## 实际资源核查

通过 Cloudflare API 只读核查公开资源桶 227wiki 的 photo/ 与 assets/，确认 res.227wiki.eu.org 已启用：

- 《計算中》：有 assets/keisanchu.svg 节目 Logo，没有找到可确认的宣传海报。旧站 keisanchu_poster.jpg 地址也在旧链接报告中记录为缺失。
- 《検算中》：有 assets/kensanchu.svg 节目 Logo，没有找到可确认的宣传海报。旧站 kensanchu_poster.jpg 地址同样记录为缺失。
- 《計算外》：旧仓库有本地 assets/keisangai.png Logo，但当前公开桶未发现可确认的宣传图。

本次未把 Logo 充作 Key Visual，也未上传图片或虚构路径，三个正式 Program 的 image 继续省略。后续上传并核实真实宣传图后，将实际 R2 相对路径填入各 Program 的 image 即可。

## 验收

使用 ego lite 检查了修改前后的正式索引。正式三张卡片均为 154px 高，标题均预留 40px，九个元数据图标与文字中心偏差均为 0；390px 下 scrollWidth 为 390。桌面多列、手机单列、亮暗主题、三档节目及不同状态均检查；三个整卡键盘导航正常，Tab 焦点有可见圆角环，无嵌套链接。

图片与长标题通过临时渲染真实组件、注入浏览器验证，没有写入 Collection 或发布测试路由。图片来源是 BS11 官方节目页使用的宣传图：

- https://www.bs11.jp/anime/img/img_tv_visual_2.jpg
- https://www.bs11.jp/anime/img/kenzanchu.jpg

图片加载成功且 object-fit 为 contain，上、左、右边距实测均为 13px，包含卡片边框。混合有图/无图卡片在桌面同排等高，在手机保持各自自然高度。临时渲染文件已删除。

`npm run check`：无错误、警告或提示。`npm run test`：65 项通过。`npm run build`：201 页。`npm run check:links`：9090 个内部链接，无失败。`git diff --check`：通过。未新增测试、依赖，未 commit、push 或 deploy。

## 索引样式后续调整

索引卡片已按用户要求移除节目形式/类别行，仅保留节目名称、首播日期与播出状态。Program 的 format 数据与详情页信息保留。名称使用 16px/20px、两行预留和链接颜色 token；元数据为 14px/20px、单行居中对齐的 16px 图标。名称与元数据间距收至 gap-1，图片区与文字间用 gap-4，文字面板使用 p-4，图片区通过 `-mx-1 -mt-1` 将朝向外框的上、左、右内缩统一为 `12px`（`var(--spacing) * 3`），图片圆角同步按 `max(0px, calc(var(--radius-2xl) - var(--spacing) * 3 - 1px))`（`5px`）同心计算。继续复用 Coss 卡片边框、轻微投影、整卡链接及键盘焦点。

后续调整验收：三张正式卡片均高 122px，六个图标与文字中心偏差为 0；390px 下无横向溢出。桌面、手机、亮暗主题及键盘焦点/导航已通过浏览器验收，65 项现有测试、201 页构建与 9090 个内部链接检查通过。没有新增测试。

## 字段图标与文字统一为 14px

2026-11-10 按用户反馈，节目索引的日期与状态图标调整为 14px，配套文字维持 14px、20px 行高。分集卡片的季度、回数与日期也统一采用 14px 图标和文字；卡片标题继续保留独立层级。当前规范以 `docs/ui-rules.md` 为准，以上 16px 图标记录保留为此前验收历史。
