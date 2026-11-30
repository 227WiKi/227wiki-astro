# 毕业成员照片规范化、上传与引用恢复执行报告

**已完成实际上传并逐张验证：Luna 5/5、Moe 14/14、Mei 7/7，共 26/26。** 原图全部保留；没有删除或覆盖任何已有 R2 对象，没有生产部署。

## 执行统计

| 项目 | 结果 |
| --- | --- |
| Luna | 预期 5，实际成功 5 |
| Moe | 预期 14，实际成功 14 |
| Mei | 预期 7，实际成功 7 |
| 实际新增上传 | 26 |
| 已存在且一致而跳过 | 0 |
| 冲突 / 上传或验证失败 | 0 / 0 |
| 本轮新增字节 | 9,646,585 bytes（9.20 MiB） |
| Astro 引用更新 | 26，仅 luna.md / moe.md / mei.md 的公式照 path |
| Schema / TypeScript | 通过，0 errors、0 warnings、4 hints |
| npm run build | 成功，476 个页面 |
| 全桶对象数 | 13,120 → 13,146 |
| 最终全桶核查时间 | `2026-11-09T04:23:50.405Z` |

目标全部为 `members/{member_id}/official-photos/{filename}`，无 sets/singles/albums 子目录。规范副本位于 `/Users/astral/Desktop/Projects/Res/normalized/{member_id}/official-photos/`。

## 本地检查与用途确认

递归枚举 Res 后只打开、解析 Luna/Moe/Mei 的 26 张目标图片。通过逐张预览的联系表、成员目录、服装/背景及已有内容标签交叉确认用途，而非仅重命名文件名。9th-v1 与 9th-v2 为不同拍摄版本；Moe 的 `1th-album.webp` 结合一专服装及相邻时期确认对应一专。Mei 的 hikari/yui 分别为对应艺名时期肖像。EXIF 中未包含可独立证明专辑时期的拍摄标签，因此不声称 EXIF 单独完成身份/时期鉴定。没有用途无法确认的范围内图片。

所有原图读取后记录实际 magic/解码格式、分辨率、大小、元数据与 SHA-256；26 个原始 SHA-256 均不同，没有二进制重复。原始文件为 25 张 WebP、1 张 JPEG，并非所有 .jpg 目标都有 JPEG 原件。分辨率、格式与每项大小见下表和完整 CSV。

## 格式转换与元数据

为遵守指定的目标扩展名，对 18 张实际 WebP 进行了真实 JPEG 转换，使用 quality=100、subsampling=0，无缩放、裁切、锐化或压缩省体积操作。JPEG 仍是有损格式，不能声称像素无损或将转换后哈希与原图哈希相同；原始 WebP 始终保留。8 张格式本来符合目标要求的图片直接按字节复制，没有重编码。

Luna/Moe 的十一单 WebP 有真实 alpha（0–255），而 JPG 不支持透明通道。规范 JPG 使用白底合成以符合指定文件名；原 RGBA WebP 保留，可用于将来需要透明背景的场景。没有对其他照片增加背景。

ICC 色彩配置、EXIF 与 XMP 在存在时予以保留。WebP 的 TIFF EXIF 载荷转换为 JPEG 所需的 Exif 封装，验证实际 EXIF 标签及载荷未丢失；ICC 逐字节核对，原生格式副本的全部文件元数据自然保留。所有 26 张宽高均不变。源/规范哈希在 CSV 分列，远端哈希与规范副本一致。

| 成员 | 原文件 | 规范文件 | 尺寸 | 原始 bytes | 上传 bytes |
| --- | --- | --- | --- | ---: | ---: |
| luna | `10th.webp` | `10th-single.webp` | 750×1080 | 62060 | 62060 |
| luna | `11th.webp` | `11th-single.jpg` | 1000×1000 | 75114 | 325580 |
| luna | `2nd-album.webp` | `2nd-album.jpg` | 667×932 | 90662 | 517839 |
| luna | `9th-v1.webp` | `9th-single.jpg` | 1000×1325 | 215366 | 867420 |
| luna | `9th-v2.webp` | `9th-single-v2.jpg` | 750×1080 | 191364 | 737365 |
| moe | `10th.webp` | `10th-single.webp` | 750×1080 | 85592 | 85592 |
| moe | `11th.webp` | `11th-single.jpg` | 1000×1000 | 92408 | 385985 |
| moe | `1st.webp` | `1st-single.jpg` | 650×650 | 41208 | 201287 |
| moe | `1th-album.webp` | `1st-album.jpg` | 750×1080 | 59190 | 336098 |
| moe | `2nd-album.webp` | `2nd-album.jpg` | 667×1001 | 96314 | 563473 |
| moe | `2nd.webp` | `2nd-single.jpg` | 640×960 | 58490 | 287860 |
| moe | `3rd.webp` | `3rd-single.jpg` | 880×1267 | 92530 | 447771 |
| moe | `4th.webp` | `4th-single.jpg` | 750×1080 | 66792 | 382905 |
| moe | `5th.webp` | `5th-single.jpg` | 750×1080 | 137876 | 580834 |
| moe | `6th.webp` | `6th-single.jpg` | 750×1080 | 77588 | 389444 |
| moe | `7th.webp` | `7th-single.jpg` | 750×1080 | 129152 | 529117 |
| moe | `8th.webp` | `8th-single.jpg` | 750×1080 | 84176 | 421718 |
| moe | `9th-v1.webp` | `9th-single.jpg` | 750×1080 | 170708 | 614396 |
| moe | `9th-v2.webp` | `9th-single-v2.jpg` | 750×1080 | 173366 | 657065 |
| mei | `1st.webp` | `1st-single.webp` | 301×450 | 18452 | 18452 |
| mei | `2nd.webp` | `2nd-single.webp` | 640×960 | 54030 | 54030 |
| mei | `3rd.webp` | `3rd-single.webp` | 880×1267 | 85338 | 85338 |
| mei | `4th.webp` | `4th-single.webp` | 750×1080 | 62256 | 62256 |
| mei | `debut.webp` | `debut.webp` | 1000×1500 | 126940 | 126940 |
| mei | `hikari.jpg` | `hikari.jpg` | 960×1440 | 682239 | 682239 |
| mei | `yui.webp` | `yui.jpg` | 600×494 | 48676 | 223521 |

## R2 上传与完整性

上传前重新完整列举整个 227wiki Bucket，不使用历史快照充当实时状态；15 页（含空终止页），共 13,120 个对象。26 个目标均不存在。相邻公式照使用 Content-Type-only、空 custom Metadata、Standard storage class，本轮沿用，没有新增 Cache-Control 或改动缓存策略。

每项上传紧前再次精确查询目标 Key。存在且哈希相同则复用，不同则保留冲突对象；本轮没有出现已有或冲突目标。通过现有 Cloudflare 插件连接发送实际二进制 PUT，只操作本次 26 个允许的主桶 Key，没有使用其他桶或 DELETE。代码/日志/报告不保存凭据或账号标识。

每个 PUT 后立即重新 GET 完整对象并计算 SHA-256，逐张验证实际大小、Content-Type、精确 Key、custom Metadata 和 storage class。全部 26 项 VERIFIED，无抽样验收。逐次 API 响应与校验见 `migration/execution/graduated-members-photo-upload/upload-01.json` 至 `upload-26.json`。

随后重新列举三个 official-photos 目录：Luna 9（原有 4 + 新增 5）、Moe 16（原有 2 + 新增 14）、Mei 7（原有 0 + 新增 7）。Key 集合精确等于原有对象加预期新对象，没有遗漏、额外名称或多余子目录。

最终再次完整列举全桶，13,146 个对象。新增 Key 集合恰好等于本轮 26 个规范 Key，减少 Key 为 0，所有原有对象完整 Metadata 与初始逐项相同，新增总 size 与上传字节合计相同。本轮未修改 Archive、其他成员或其他资源；既有对象未全量重新下载，其保持结论基于完整 Key/Metadata 对账与仅有26次新建 PUT的执行记录。

## Astro 与迁移记录

仅在上传和逐张验证完成后，替换 3 份成员内容中的 26 个公式照 path。现有 `resourceUrl` 与 Schema 继续复用；逐字节重建验证除了指定 path 外其他成员资料不变，其他成员文件未修改。生成的 3 个成员页面都含有全部新 Key，旧 photo/{member} 公式照路径为 0。

- `docs/migration/r2-resource-path-sync/unresolved-references.csv`：仅移除已确认恢复的 26 条 Astro 记录，原版本完整保存在本轮执行目录，已解决行另存 `resolved-unresolved-references.csv`。旧站与外部媒体引用不因本轮修改而伪标已解决。
- `docs/migration/r2-resource-path-sync/resolved-path-mapping.json`：补充 26 条已恢复的旧路径到 canonical 映射，原版本保留。
- `migration/reports/r2-full-bucket-cleanup-audit.md`：仅追加带日期的恢复补充，原审计文字和统计保留；原版本也有快照。
- [完整上传映射](graduated-members-photo-upload-mapping.csv)：原图、规范副本、目标 Key、三类哈希、格式/转换和执行状态。

原始 66 个 Astro 缺失照片中，前一轮已修复 6 个，本轮恢复 26 个，其他成员仍有 34 个需要独立处理。没有对那些成员做内容修改。

## 未处理图片

范围内 26 张全部处理成功；以下 9 张位于 Urara，按要求不读取其内容、不生成副本、不上传：

- `/Users/astral/Desktop/Projects/Res/Urara/1st-album.webp`：不在三位成员范围。
- `/Users/astral/Desktop/Projects/Res/Urara/1st.webp`：不在三位成员范围。
- `/Users/astral/Desktop/Projects/Res/Urara/2nd.webp`：不在三位成员范围。
- `/Users/astral/Desktop/Projects/Res/Urara/3rd.webp`：不在三位成员范围。
- `/Users/astral/Desktop/Projects/Res/Urara/4th.webp`：不在三位成员范围。
- `/Users/astral/Desktop/Projects/Res/Urara/5th.webp`：不在三位成员范围。
- `/Users/astral/Desktop/Projects/Res/Urara/6th.webp`：不在三位成员范围。
- `/Users/astral/Desktop/Projects/Res/Urara/7th.webp`：不在三位成员范围。
- `/Users/astral/Desktop/Projects/Res/Urara/8th.webp`：不在三位成员范围。

`.DS_Store` 是系统元数据而非图片，忽略；新建 normalized/ 是本轮输出，不作为额外待处理原件。没有覆盖或删除 Res 原始图片。

## 验证与边界

`npm run check` 与 `npm run build` 均成功，构建同时验证 Astro 内容 Schema；没有因错误修改无关组件。执行日志保留在 `migration/execution/graduated-members-photo-upload/`，包括联系表、原始盘点、标准化数据、完整前后 R2 清单、逐张上传日志、构建日志、旧记录快照和 validation.json。工作区摘要确认只改动三位成员内容及指定迁移记录，先前未提交改动保留。

本轮没有生产部署、Git 提交或推送；没有修改旧站源码、其他成员内容、R2 配置、域名、缓存规则或其他 Bucket。

## 后续消费方同步

用户随后授权同步旧站和suzuhana.moe。旧站三位成员26处引用、suzuhana.moe中9处其他旧资源引用已更新；上述上传阶段“没有修改旧站源码”描述的是当时状态。后续结果见graduated-members-photo-consumer-sync-report.md。消费方同步没有再次写入R2，也未部署、提交或推送。
