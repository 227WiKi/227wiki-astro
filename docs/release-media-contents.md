# Release 媒体内容列表

## 组件与数据契约

- `src/components/wiki/release/MediaContentsTable.astro` 统一表格、编号、标题、时长列、行分隔及补充信息。每张表有包含 Edition 与媒体名称的隐藏 caption，列标题使用 `scope="col"`，内容名称使用 `scope="row"`。固定显示 No. 与 Title，内容行沿用统一分隔线。优先显示明确的内容编号；未填写时显示列表行号。时长列仅在有实际数据时出现，不生成时长。
- `TrackList.astro` 保留 CD 适配接口；`BonusMediaList.astro` 负责影像适配。两者共用表格，不在数据层把影像变成 Song Track。
- `src/lib/releases.ts` 提供展示行与媒体标题 helper。CD 只有显式 `song` 才生成 Song Detail 链接；中文标题和 off-vocal 外观继续保留。Track 的 `version` 与 `variant` 不被修改，已有引用校验仍由 `assertSongReferences` 负责。
- `EditionSection.astro` 为每个 AudioDisc、BonusMedia 保留独立区域，媒体层级一致。保留原生 details/summary、默认展开规则、锚点和现有关闭动画。折叠指示改用项目已有 lucide 图标。
- `src/lib/bonus-media-schema.ts` 定义影像数据契约，由 `src/content.config.ts` 引用。

## 推荐的新格式

以下仅为字段用法示例，不是发行资料；不得将示例直接写入正式 Collection。

```yaml
bonusMedia:
  - medium: bluray
    label: Disc 2
    contents:
      - number: 1
        title: 经核实的节目标题
        subtitle: 经核实的场次
        description: 经核实的补充说明
        date: "2021-02-28"
        venue: 经核实的会场
        duration: "01:45:00"
```

媒体 `medium` 必填，只支持 `dvd`、`bluray`；`label` 可选。`contents` 至少一条，每条仅 `title` 必填，其余字段均可省略。`number` 是媒体内唯一的正整数，仅在资料明确支持编号时填写；`date` 是有效的 `YYYY-MM-DD` 字符串；`duration` 接受 `mm:ss` 或 `hh:mm:ss`，秒及小时格式中的分钟必须为 00–59。没有实际时长时直接省略。

一个已核实的完整节目是一条 contents；场次、日期和会场放在同一条内容的对应字段。只有确认属于独立节目的条目才拆成多条，不依据旧数组行数、标题相似度或标题关键词推断。

目前不接受 Song、Live 等实体引用或资源链接，不建立推测的内部链接，不渲染播放器。未来需要关联时，应另行设计明确的引用类型及目标存在性校验。

## 旧格式与迁移范围

`items` 非空字符串数组继续有效。`items` 与 `contents` 必须二选一；同时存在、同时缺失、空数组、重复的明确编号都会被 Schema 拒绝。

旧 `items` 中所有字符串保留顺序与换行，整体作为一条未结构化内容展示，No. 显示列表行号 1；该行号只用于列表展示，不写回数据，也不表示官方视频章节编号。不把其中任一行解释为标题、日期或会场，不生成任何内容链接。因此首专中节目名、昼/夜场、会场、日期四行不会变成四段录像。

根据用户对《理解者》DVD 列表的截图反馈，`3rd-single.md` 的 Type-A 将 MV 与 MV Making 明确建模为两条 contents；同一发行的 Type-B 将 Live 与 Making 明确建模为两条 contents。两者均保留原始标题及顺序，不增加时长或链接。其他 Release 保留旧格式，没有修改 Song、Live、Member Collection。这里是对具体内容的结构化整理，不是按所有旧数组的行数自动拆分。后续正式迁移应先核实官方内容边界，记录依据，再用 contents 替换该媒体的 items，不保留两套并行数据。

## 验证

自动化：

- `npm run check`：0 errors / warnings / hints。
- `npm run test`：精简后保留 2 项新增测试，仅覆盖新旧格式互斥、重复编号，以及旧字符串不拆分、不推断信息或链接的关键数据语义。移除组件 HTML/样式细节断言、重复的 Version 回归及构建已覆盖的全量内容扫描；不再为这些检查启动 Vite/Astro 测试服务器。
- `npm run build`：184 页构建成功。
- `npm run check:links`：184 页、8371 个内部链接，无失效项，包含 Song Detail、Release 卡片与既有导航回归。
- `git diff --check`：通过。

浏览器使用 ego lite 验收本地构建产物：

- `1st-single`：CD、DVD 表格及 Song Detail 实际点击导航。
- `1st-album`：多 CD、Blu-ray；旧节目名/场次/场地/日期整体一行。
- 1512px 桌面及 390px 窄屏，亮暗主题，长日文标题换行；390px 下 document scrollWidth 为 390。
- Edition summary 键盘 Enter 收起、展开。
- Discography Index 正常显示 19 个 Release 入口。
- 在浏览器中临时注入隔离的结构化 Edition，验证多段内容、有无编号/时长、日期、场地及长标题。没有写入 Collection 或生成可发布的测试页面。
