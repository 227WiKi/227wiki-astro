# Astro Reference Update Report

状态：COMPLETE。只依据 final-object-key-mapping.csv 中 COMPLETED 的 256 条记录修改运行时引用。

- 静态/数据/绝对资源 URL 引用更新 **291 处**，覆盖全部 256 个完成对象，涉及 52 个内容 Markdown。
- 动态头像：在 src/config/member-avatars.ts 显式配置 15 个已完成 16th 头像的 pathsBySet；helper 优先使用 per-member override，再查对应 set 的已完成路径，未知未来 set 和毕业路径保持原有 fallback。没有改变 activeSet 或覆盖历史版本。
- 应用文件合计 54 个（52 内容文件 + 1 config + 1 helper）；另更新既有头像回归测试并新增 6 项执行安全测试。
- 全 src/ 运行时类型重新扫描，256 个完成 old_key 的精确匹配为 **0**；未完成/待审的旧路径仍可保留，不能全局禁止 photo/ 或 audio/。
- 修改内容与 source-before 逐项比对，除已完成 Key 的精确替换外无其他内容改动；Archive 引用及无关外部 URL 保持一致。历史迁移报告中的旧 URL 未修改。
- 291 处引用都有逐文件、行号、旧/新 Key 和 reference_type 记录，见 reference-changes.csv。原始 Phase 1 Astro 引用报告保留不变，不伪装为当前结果。

## 验证

类型检查 0 errors / 0 warnings（两条既有测试 unused 参数 hints），89 项测试通过；包含项目现有 UI/静态规则测试，没有额外 lint script。生产构建 476 页成功。全部 256 个目标 SHA-256 和 Metadata 匹配。

Ego Lite 浏览器检查 Sally、Chiharu、Member Index、9th Single、2020 Anniversary Live、Keisanchu 与首页。可见图片均加载成功，Chiharu 新音频达到 readyState=4 且无 media error；Sally 未迁移的音频/视频旧 URL 正常。仅为代表页面与可见资源检查，不宣称全站所有懒加载图片均人工看过。截图见 visual/，结构化结果见 browser-validation.json。

## 已存在但未解决的问题

原有 66 条缺失引用未擅自修复；Mina 身份候选、Ruri 扩展名、23 本地 JPEG/28 旧外部来源/9 Urara 来源仍按原审查结论。105 个主桶对象待审，新 Key 留空；没有让这些问题阻塞本次独立的 256 个 READY 对象。
